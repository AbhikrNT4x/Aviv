<script lang="ts">
	import { onMount } from 'svelte';
	import type { Block } from '$lib/utils/editor-types.js';

	let { block, onUpdate, onDelete, onAddAfter }: {
		block: Block;
		onUpdate: (id: string, content: string) => void;
		onDelete: (id: string) => void;
		onAddAfter: (id: string) => void;
	} = $props();

	let textareaEl: HTMLTextAreaElement;
	let content = $state(block.content);

	function autoResize() {
		if (!textareaEl) return;
		textareaEl.style.height = 'auto';
		textareaEl.style.height = `${Math.max(28, textareaEl.scrollHeight)}px`;
	}

	onMount(() => {
		autoResize();
	});

	$effect(() => {
		if (block.content !== content && document.activeElement !== textareaEl) {
			content = block.content;
			autoResize();
		}
	});

	function handleInput() {
		autoResize();
		onUpdate(block.id, content);
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			onAddAfter(block.id);
			return;
		}
		if (e.key === 'Backspace' && content === '') {
			e.preventDefault();
			onDelete(block.id);
			return;
		}
	}
</script>

<div class="quote-block">
	<div class="quote-bar" aria-hidden="true"></div>
	<textarea
		bind:this={textareaEl}
		class="quote-text"
		placeholder="Type a quote…"
		rows="1"
		bind:value={content}
		oninput={handleInput}
		onkeydown={handleKeydown}
		aria-label="Quote content"
	></textarea>
</div>

<style>
	.quote-block {
		display: flex;
		gap: var(--space-4);
		align-items: stretch;
		width: 100%;
		padding: var(--space-2) 0;
	}
	.quote-bar {
		width: 4px;
		border-radius: 9999px;
		background: linear-gradient(180deg, #6c5ce7, #a29bfe);
		flex-shrink: 0;
	}
	.quote-text {
		flex: 1;
		background: transparent;
		border: none;
		outline: none;
		resize: none;
		overflow: hidden;
		font-size: 1.05rem;
		font-style: italic;
		line-height: 1.65;
		color: var(--md-sys-color-on-surface-variant);
		caret-color: #6c5ce7;
		font-family: inherit;
		padding: 0;
		margin: 0;
		display: block;
		box-sizing: border-box;
	}
	.quote-text::placeholder {
		color: var(--md-sys-color-on-surface-variant);
		opacity: 0.45;
		font-style: italic;
	}
</style>
