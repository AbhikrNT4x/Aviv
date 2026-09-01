<script lang="ts">
	import { onMount } from 'svelte';
	import type { Block, BlockType } from '$lib/utils/editor-types.js';

	let {
		block,
		onUpdate,
		onDelete,
		onAddAfter,
		onConvertBlock,
		onOpenSlashMenu,
		onSelectionChange
	}: {
		block: Block;
		onUpdate: (id: string, content: string) => void;
		onDelete: (id: string) => void;
		onAddAfter: (id: string) => void;
		onConvertBlock?: (id: string, type: BlockType, content?: string, meta?: any) => void;
		onOpenSlashMenu?: (rect: DOMRect, blockId: string) => void;
		onSelectionChange?: (el: HTMLTextAreaElement, blockId: string) => void;
		onMoveUp?: (id: string) => void;
		onMoveDown?: (id: string) => void;
	} = $props();

	let textareaEl: HTMLTextAreaElement;
	let content = $state(block.content);

	// Auto-resize textarea height to content
	function autoResize() {
		if (!textareaEl) return;
		textareaEl.style.height = 'auto';
		textareaEl.style.height = `${Math.max(30, textareaEl.scrollHeight)}px`;
	}

	onMount(() => {
		autoResize();
	});

	// If block content changes externally, sync it
	$effect(() => {
		if (block.content !== content && document.activeElement !== textareaEl) {
			content = block.content;
			autoResize();
		}
	});

	function handleInput() {
		autoResize();

		// ── Instant Markdown Auto-Transforms (Medium / Notion standard) ──
		if (onConvertBlock) {
			if (content.startsWith('### ')) {
				onConvertBlock(block.id, 'heading', content.slice(4), { level: 3 });
				return;
			}
			if (content.startsWith('## ')) {
				onConvertBlock(block.id, 'heading', content.slice(3), { level: 2 });
				return;
			}
			if (content.startsWith('# ')) {
				onConvertBlock(block.id, 'heading', content.slice(2), { level: 1 });
				return;
			}
			if (content.startsWith('> ')) {
				onConvertBlock(block.id, 'quote', content.slice(2));
				return;
			}
			if (content.startsWith('- ') || content.startsWith('* ')) {
				const item = content.slice(2);
				onConvertBlock(block.id, 'list', item, { ordered: false, items: [item] });
				return;
			}
			if (content.startsWith('1. ')) {
				const item = content.slice(3);
				onConvertBlock(block.id, 'list', item, { ordered: true, items: [item] });
				return;
			}
			if (content === '---') {
				onConvertBlock(block.id, 'divider', '');
				return;
			}
			if (content.startsWith('```')) {
				const lang = content.slice(3).trim();
				onConvertBlock(block.id, 'code', '', { language: lang || 'text' });
				return;
			}
		}

		// ── Slash Command Palette Trigger ──
		if (content.startsWith('/') && onOpenSlashMenu && textareaEl) {
			onOpenSlashMenu(textareaEl.getBoundingClientRect(), block.id);
		}

		onUpdate(block.id, content);
	}

	function handleSelection() {
		if (onSelectionChange && textareaEl) {
			onSelectionChange(textareaEl, block.id);
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		// Enter without Shift -> create new block below
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			onAddAfter(block.id);
			return;
		}

		// Backspace on empty text -> delete block
		if (e.key === 'Backspace' && content === '') {
			e.preventDefault();
			onDelete(block.id);
			return;
		}

		// Markdown shortcuts: Ctrl/Cmd + B (bold), Ctrl/Cmd + I (italic), ` (code)
		if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
			e.preventDefault();
			wrapSelection('**', '**');
		} else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
			e.preventDefault();
			wrapSelection('_', '_');
		} else if (e.key === '`') {
			const start = textareaEl.selectionStart;
			const end = textareaEl.selectionEnd;
			if (start !== end) {
				e.preventDefault();
				wrapSelection('`', '`');
			}
		}
	}

	export function applyFormatting(format: 'bold' | 'italic' | 'strike' | 'code' | 'link', val?: string) {
		if (format === 'bold') wrapSelection('**', '**');
		else if (format === 'italic') wrapSelection('_', '_');
		else if (format === 'strike') wrapSelection('~~', '~~');
		else if (format === 'code') wrapSelection('`', '`');
		else if (format === 'link' && val) wrapSelection('[', `](${val})`);
	}

	function wrapSelection(before: string, after: string) {
		if (!textareaEl) return;
		const start = textareaEl.selectionStart;
		const end = textareaEl.selectionEnd;
		const selected = content.substring(start, end);
		content = content.substring(0, start) + before + selected + after + content.substring(end);
		onUpdate(block.id, content);
		autoResize();
		setTimeout(() => {
			textareaEl.focus();
			textareaEl.setSelectionRange(start + before.length, end + before.length);
			handleSelection();
		}, 0);
	}
</script>

<textarea
	bind:this={textareaEl}
	class="text-block"
	placeholder="Tell your story, or type '/' for commands…"
	rows="1"
	bind:value={content}
	oninput={handleInput}
	onkeydown={handleKeydown}
	onselect={handleSelection}
	onmouseup={handleSelection}
	onkeyup={handleSelection}
	aria-label="Paragraph content"
></textarea>

<style>
	.text-block {
		width: 100%;
		min-height: 1.8em;
		background: transparent;
		border: none;
		outline: none;
		resize: none;
		overflow: hidden;
		font-family: inherit;
		font-size: 1.125rem;
		line-height: 1.85;
		color: var(--md-sys-color-on-surface);
		caret-color: #6c5ce7;
		padding: 0;
		margin: 0;
		display: block;
		box-sizing: border-box;
		letter-spacing: -0.008em;
		font-weight: 400;
	}
	.text-block::placeholder {
		color: var(--md-sys-color-on-surface-variant);
		opacity: 0.36;
		font-weight: 300;
	}
</style>
