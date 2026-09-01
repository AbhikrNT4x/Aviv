<script lang="ts">
	import { onMount } from 'svelte';
	import type { Block, BlockType } from '$lib/utils/editor-types.js';

	let {
		block,
		onUpdate,
		onDelete,
		onAddAfter,
		onConvertBlock
	}: {
		block: Block;
		onUpdate: (id: string, content: string, meta?: Block['meta']) => void;
		onDelete: (id: string) => void;
		onAddAfter: (id: string) => void;
		onConvertBlock?: (id: string, type: BlockType, content?: string, meta?: any) => void;
	} = $props();

	let textareaEl: HTMLTextAreaElement;
	let content = $state(block.content);
	let level = $state<1 | 2 | 3>(block.meta?.level ?? 2);

	function autoResize() {
		if (!textareaEl) return;
		textareaEl.style.height = 'auto';
		textareaEl.style.height = `${Math.max(36, textareaEl.scrollHeight)}px`;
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
		onUpdate(block.id, content, { level });
	}

	function setLevel(l: 1 | 2 | 3) {
		level = l;
		onUpdate(block.id, content, { level: l });
		setTimeout(autoResize, 0);
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter') {
			e.preventDefault();
			onAddAfter(block.id);
			return;
		}
		if (e.key === 'Backspace' && content === '') {
			e.preventDefault();
			// Convert back to paragraph on backspace if empty
			if (onConvertBlock) {
				onConvertBlock(block.id, 'paragraph', '');
			} else {
				onDelete(block.id);
			}
			return;
		}
	}

	const sizes: Record<1 | 2 | 3, string> = {
		1: '2.1rem',
		2: '1.65rem',
		3: '1.3rem'
	};
</script>

<div class="heading-block">
	<!-- Level switcher -->
	<div class="level-pills" role="group" aria-label="Heading level">
		{#each ([1, 2, 3] as const) as l}
			<button
				type="button"
				class="level-pill"
				class:active={level === l}
				onclick={() => setLevel(l)}
				aria-pressed={level === l}
				aria-label="Heading {l}"
			>H{l}</button>
		{/each}
	</div>

	<!-- Editable heading -->
	<textarea
		bind:this={textareaEl}
		class="heading-text"
		placeholder="Heading…"
		rows="1"
		style="font-size: {sizes[level]};"
		bind:value={content}
		oninput={handleInput}
		onkeydown={handleKeydown}
		aria-label="Heading content"
	></textarea>
</div>

<style>
	.heading-block {
		display: flex;
		align-items: flex-start;
		gap: var(--space-3);
		width: 100%;
		margin: var(--space-2) 0;
	}

	.level-pills {
		display: flex;
		flex-direction: column;
		gap: 3px;
		padding-top: 6px;
		flex-shrink: 0;
		opacity: 0.5;
		transition: opacity 0.15s ease;
	}
	.heading-block:hover .level-pills,
	.heading-block:focus-within .level-pills {
		opacity: 1;
	}

	.level-pill {
		padding: 2px 6px;
		border-radius: 4px;
		font-size: 0.72rem;
		font-weight: 700;
		border: 1px solid var(--md-sys-color-outline-variant);
		background: transparent;
		color: var(--md-sys-color-on-surface-variant);
		cursor: pointer;
		font-family: inherit;
		transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
		line-height: 1.2;
	}
	.level-pill:hover {
		background: var(--md-sys-color-surface-variant);
		color: var(--md-sys-color-on-surface);
	}
	.level-pill.active {
		background: #6c5ce7;
		color: #fff;
		border-color: #6c5ce7;
	}

	.heading-text {
		flex: 1;
		background: transparent;
		border: none;
		outline: none;
		resize: none;
		overflow: hidden;
		font-weight: 800;
		line-height: 1.3;
		color: var(--md-sys-color-on-surface);
		caret-color: #6c5ce7;
		letter-spacing: -0.025em;
		font-family: inherit;
		padding: 0;
		margin: 0;
		display: block;
		box-sizing: border-box;
	}
	.heading-text::placeholder {
		color: var(--md-sys-color-on-surface-variant);
		opacity: 0.32;
	}
</style>
