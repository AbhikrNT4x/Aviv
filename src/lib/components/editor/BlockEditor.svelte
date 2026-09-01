<script lang="ts">
	import { type Block, type BlockType, createBlock } from '$lib/utils/editor-types.js';
	import TextBlock from './blocks/TextBlock.svelte';
	import HeadingBlock from './blocks/HeadingBlock.svelte';
	import CodeBlock from './blocks/CodeBlock.svelte';
	import ImageBlock from './blocks/ImageBlock.svelte';
	import VideoBlock from './blocks/VideoBlock.svelte';
	import QuoteBlock from './blocks/QuoteBlock.svelte';
	import ListBlock from './blocks/ListBlock.svelte';
	import SelectionBubbleToolbar from './SelectionBubbleToolbar.svelte';
	import InlineBlockInserter from './InlineBlockInserter.svelte';
	import SlashCommandMenu from './SlashCommandMenu.svelte';

	let { blocks = $bindable(), onBlocksChange }: {
		blocks: Block[];
		onBlocksChange: (blocks: Block[]) => void;
	} = $props();

	let draggedId = $state<string | null>(null);
	let dragOverId = $state<string | null>(null);
	let blockRefs: Record<string, HTMLElement> = {};
	let textBlockInstances: Record<string, any> = {};

	let activeBlockId = $state<string | null>(null);
	let activeTextBlockRef = $state<any>(null);

	let bubbleToolbarRef: SelectionBubbleToolbar;
	let slashMenuRef: SlashCommandMenu;
	let slashTriggerBlockId = $state<string | null>(null);

	function updateBlock(id: string, content: string, meta?: Block['meta']) {
		blocks = blocks.map((b) => b.id === id ? { ...b, content, meta: { ...b.meta, ...meta } } : b);
		onBlocksChange(blocks);
	}

	export function convertBlock(id: string, newType: BlockType, content?: string, meta?: any) {
		blocks = blocks.map((b) => {
			if (b.id !== id) return b;
			return {
				...b,
				type: newType,
				content: content !== undefined ? content : b.content,
				meta: { ...b.meta, ...meta }
			};
		});
		onBlocksChange(blocks);
		setTimeout(() => focusBlock(id), 30);
	}

	function focusBlock(id: string) {
		const el = blockRefs[id];
		if (!el) return;
		const focusable = el.querySelector<HTMLElement>('textarea, input, [contenteditable="true"]');
		if (focusable) {
			focusable.focus();
			if (focusable instanceof HTMLTextAreaElement || focusable instanceof HTMLInputElement) {
				const len = focusable.value.length;
				focusable.setSelectionRange(len, len);
			}
		} else {
			el.focus();
		}
	}

	function deleteBlock(id: string) {
		const idx = blocks.findIndex((b) => b.id === id);
		blocks = blocks.filter((b) => b.id !== id);
		onBlocksChange(blocks);
		// Focus previous block's input after deletion
		if (idx > 0) {
			setTimeout(() => {
				const prev = blocks[idx - 1];
				if (prev) focusBlock(prev.id);
			}, 10);
		}
	}

	function addAfter(id: string, type: BlockType = 'paragraph') {
		const idx = blocks.findIndex((b) => b.id === id);
		const newBlock = createBlock(type);
		blocks = [...blocks.slice(0, idx + 1), newBlock, ...blocks.slice(idx + 1)];
		onBlocksChange(blocks);
		setTimeout(() => focusBlock(newBlock.id), 25);
	}

	export function addBlock(type: BlockType) {
		const newBlock = createBlock(type);
		blocks = [...blocks, newBlock];
		onBlocksChange(blocks);
		setTimeout(() => focusBlock(newBlock.id), 25);
	}

	function moveUp(id: string) {
		const idx = blocks.findIndex((b) => b.id === id);
		if (idx <= 0) return;
		blocks = [...blocks];
		[blocks[idx - 1], blocks[idx]] = [blocks[idx], blocks[idx - 1]];
		onBlocksChange(blocks);
	}

	function moveDown(id: string) {
		const idx = blocks.findIndex((b) => b.id === id);
		if (idx >= blocks.length - 1) return;
		blocks = [...blocks];
		[blocks[idx], blocks[idx + 1]] = [blocks[idx + 1], blocks[idx]];
		onBlocksChange(blocks);
	}

	// ── Drag to reorder ──
	function onDragStart(id: string) { draggedId = id; }
	function onDragOver(e: DragEvent, id: string) { e.preventDefault(); dragOverId = id; }
	function onDrop(e: DragEvent, targetId: string) {
		e.preventDefault();
		if (!draggedId || draggedId === targetId) { draggedId = null; dragOverId = null; return; }
		const from = blocks.findIndex((b) => b.id === draggedId);
		const to = blocks.findIndex((b) => b.id === targetId);
		if (from === -1 || to === -1) return;
		const reordered = [...blocks];
		const [moved] = reordered.splice(from, 1);
		reordered.splice(to, 0, moved);
		blocks = reordered;
		onBlocksChange(blocks);
		draggedId = null;
		dragOverId = null;
	}

	// ── Text Selection & Formatting ──
	function handleSelectionChange(textareaEl: HTMLTextAreaElement, blockId: string) {
		activeBlockId = blockId;
		activeTextBlockRef = textBlockInstances[blockId];
		bubbleToolbarRef?.checkSelection(textareaEl, blockId);
	}

	function handleFormatText(format: 'bold' | 'italic' | 'strike' | 'code' | 'link', val?: string) {
		if (activeTextBlockRef?.applyFormatting) {
			activeTextBlockRef.applyFormatting(format, val);
		}
	}

	// ── Slash Commands ──
	function handleOpenSlashMenu(rect: DOMRect, blockId: string) {
		slashTriggerBlockId = blockId;
		slashMenuRef?.open(rect, '');
	}

	function handleSlashSelect(type: BlockType, meta?: any) {
		if (slashTriggerBlockId) {
			convertBlock(slashTriggerBlockId, type, '', meta);
			slashTriggerBlockId = null;
		}
	}

	// ── Inline Medium '+' Inserter ──
	function handleInlineInsert(sourceBlockId: string, type: BlockType) {
		const sourceBlock = blocks.find((b) => b.id === sourceBlockId);
		// If current paragraph is empty, convert in-place!
		if (sourceBlock?.type === 'paragraph' && !sourceBlock.content.trim()) {
			convertBlock(sourceBlockId, type, '');
		} else {
			addAfter(sourceBlockId, type);
		}
	}

	function handleWindowKeyDown(e: KeyboardEvent) {
		if (slashMenuRef?.handleKeyDown(e)) {
			// Event handled by slash command menu
			return;
		}
	}
</script>

<svelte:window onkeydown={handleWindowKeyDown} />

<!-- Medium-Inspired Selection Bubble Toolbar -->
<SelectionBubbleToolbar
	bind:this={bubbleToolbarRef}
	{activeBlockId}
	onFormatText={handleFormatText}
	onConvertBlock={(id, type, meta) => convertBlock(id, type, undefined, meta)}
/>

<!-- Slash Command Palette -->
<SlashCommandMenu
	bind:this={slashMenuRef}
	onSelect={handleSlashSelect}
	onClose={() => (slashTriggerBlockId = null)}
/>

<div class="block-editor" role="list">
	{#each blocks as block, i (block.id)}
		<div
			class="block-row"
			class:dragged={draggedId === block.id}
			class:drag-over={dragOverId === block.id}
			role="listitem"
			aria-label="Block {i + 1}"
		>
			<!-- Medium '+' Inserter (Left Margin) -->
			<InlineBlockInserter onInsert={(type) => handleInlineInsert(block.id, type)} />

			<!-- Reorder handle (left) -->
			<div
				class="drag-handle"
				draggable="true"
				ondragstart={() => onDragStart(block.id)}
				ondragover={(e) => onDragOver(e, block.id)}
				ondrop={(e) => onDrop(e, block.id)}
				title="Drag to reorder"
				aria-label="Drag block to reorder"
				role="button"
				tabindex="0"
			>
				<span class="material-symbols-rounded" aria-hidden="true">drag_indicator</span>
			</div>

			<!-- Quick controls on hover (desktop) -->
			<div class="block-controls" aria-label="Block controls">
				<button
					type="button"
					class="control-btn"
					onclick={() => moveUp(block.id)}
					disabled={i === 0}
					title="Move up"
					aria-label="Move block up"
				>
					<span class="material-symbols-rounded" aria-hidden="true">keyboard_arrow_up</span>
				</button>
				<button
					type="button"
					class="control-btn"
					onclick={() => moveDown(block.id)}
					disabled={i === blocks.length - 1}
					title="Move down"
					aria-label="Move block down"
				>
					<span class="material-symbols-rounded" aria-hidden="true">keyboard_arrow_down</span>
				</button>
				<button
					type="button"
					class="control-btn delete-btn"
					onclick={() => deleteBlock(block.id)}
					title="Delete block"
					aria-label="Delete block"
				>
					<span class="material-symbols-rounded" aria-hidden="true">delete</span>
				</button>
			</div>

			<!-- Block content -->
			<div class="block-content" bind:this={blockRefs[block.id]}>
				{#if block.type === 'paragraph'}
					<TextBlock
						bind:this={textBlockInstances[block.id]}
						{block}
						onUpdate={updateBlock}
						onDelete={deleteBlock}
						onAddAfter={addAfter}
						onConvertBlock={convertBlock}
						onOpenSlashMenu={handleOpenSlashMenu}
						onSelectionChange={handleSelectionChange}
						onMoveUp={moveUp}
						onMoveDown={moveDown}
					/>
				{:else if block.type === 'heading'}
					<HeadingBlock
						{block}
						onUpdate={updateBlock}
						onDelete={deleteBlock}
						onAddAfter={addAfter}
						onConvertBlock={convertBlock}
					/>
				{:else if block.type === 'code'}
					<CodeBlock {block} onUpdate={updateBlock} />
				{:else if block.type === 'image'}
					<ImageBlock {block} onUpdate={updateBlock} />
				{:else if block.type === 'video'}
					<VideoBlock {block} onUpdate={updateBlock} />
				{:else if block.type === 'quote'}
					<QuoteBlock
						{block}
						onUpdate={updateBlock}
						onDelete={deleteBlock}
						onAddAfter={addAfter}
					/>
				{:else if block.type === 'list'}
					<ListBlock {block} onUpdate={updateBlock} />
				{:else if block.type === 'divider'}
					<hr class="divider-block" aria-label="Divider" />
				{/if}
			</div>
		</div>
	{/each}

	{#if blocks.length === 0}
		<div class="empty-state" aria-label="Empty editor">
			<span class="material-symbols-rounded empty-icon" aria-hidden="true">edit_note</span>
			<p>Start writing your story…</p>
			<p class="empty-hint">Use the <strong>+</strong> button on the left or type <strong>/</strong> to insert blocks.</p>
		</div>
	{/if}
</div>

<style>
	.block-editor {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		min-height: 200px;
		position: relative;
	}

	.block-row {
		display: flex;
		align-items: flex-start;
		gap: var(--space-2);
		padding: var(--space-1) 0;
		border-radius: var(--md-sys-shape-corner-medium);
		transition: background var(--motion-duration-short2) ease, opacity var(--motion-duration-short2) ease;
		position: relative;
	}
	.block-row:hover { background: rgba(255, 255, 255, 0.02); }
	.block-row.dragged { opacity: 0.35; }
	.block-row.drag-over {
		box-shadow: 0 -2px 0 0 #6c5ce7;
	}

	/* Drag handle */
	.drag-handle {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 22px;
		height: 28px;
		cursor: grab;
		color: var(--md-sys-color-outline);
		opacity: 0;
		transition: opacity var(--motion-duration-short2) ease, color var(--motion-duration-short2) ease;
		flex-shrink: 0;
		margin-top: 4px;
		border-radius: 4px;
	}
	.drag-handle:active { cursor: grabbing; }
	.drag-handle .material-symbols-rounded { font-size: 17px; }
	.block-row:hover .drag-handle { opacity: 0.7; }
	.drag-handle:hover { opacity: 1 !important; color: #a29bfe; }

	/* Block controls */
	.block-controls {
		display: flex;
		align-items: center;
		gap: 2px;
		opacity: 0;
		transition: opacity var(--motion-duration-short2) ease;
		flex-shrink: 0;
		margin-top: 4px;
	}
	.block-row:hover .block-controls { opacity: 1; }
	.control-btn {
		background: none;
		border: none;
		cursor: pointer;
		color: var(--md-sys-color-on-surface-variant);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2px;
		border-radius: 4px;
		transition: background var(--motion-duration-short2) ease, color var(--motion-duration-short2) ease;
	}
	.control-btn:hover:not(:disabled) {
		background: var(--md-sys-color-surface-variant);
		color: var(--md-sys-color-on-surface);
	}
	.control-btn:disabled { opacity: 0.25; cursor: not-allowed; }
	.control-btn .material-symbols-rounded { font-size: 15px; }
	.delete-btn:hover:not(:disabled) {
		background: var(--md-sys-color-error-container);
		color: var(--md-sys-color-error);
	}

	/* Block content */
	.block-content {
		flex: 1;
		min-width: 0;
		position: relative;
	}

	/* Divider */
	.divider-block {
		border: none;
		border-top: 2px dashed var(--md-sys-color-outline-variant);
		margin: var(--space-4) 0;
		opacity: 0.6;
	}

	/* Empty state */
	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: var(--space-12) var(--space-4);
		color: var(--md-sys-color-on-surface-variant);
		text-align: center;
	}
	.empty-icon { font-size: 44px; color: #a29bfe; margin-bottom: var(--space-2); opacity: 0.7; }
	.empty-hint { font-size: 0.8rem; opacity: 0.7; margin-top: 4px; }
</style>
