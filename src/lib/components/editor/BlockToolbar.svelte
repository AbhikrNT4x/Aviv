<script lang="ts">
	import type { BlockType } from '$lib/utils/editor-types.js';

	let { onAdd }: { onAdd: (type: BlockType) => void } = $props();

	let open = $state(false);

	const blocks: { type: BlockType; icon: string; label: string; desc: string }[] = [
		{ type: 'paragraph', icon: 'subject', label: 'Text', desc: 'Plain paragraph' },
		{ type: 'heading', icon: 'title', label: 'Heading', desc: 'H1, H2, or H3' },
		{ type: 'code', icon: 'code', label: 'Code', desc: 'Syntax highlighted' },
		{ type: 'image', icon: 'image', label: 'Image', desc: 'Upload or URL' },
		{ type: 'video', icon: 'play_circle', label: 'YouTube', desc: 'Embedded video' },
		{ type: 'quote', icon: 'format_quote', label: 'Quote', desc: 'Blockquote' },
		{ type: 'list', icon: 'format_list_bulleted', label: 'List', desc: 'Ordered or unordered' },
		{ type: 'divider', icon: 'horizontal_rule', label: 'Divider', desc: 'Horizontal rule' }
	];

	function select(type: BlockType) {
		onAdd(type);
		open = false;
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') open = false;
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="toolbar-root">
	<button
		id="add-block-btn"
		type="button"
		class="add-btn"
		class:active={open}
		onclick={() => (open = !open)}
		aria-label="Add block"
		aria-expanded={open}
		aria-haspopup="true"
	>
		<span class="material-symbols-rounded" aria-hidden="true">add</span>
		<span>Add block</span>
	</button>

	{#if open}
		<!-- Backdrop -->
		<div
			class="backdrop"
			role="presentation"
			onclick={() => (open = false)}
		></div>

		<!-- Palette -->
		<div class="palette" role="menu" aria-label="Block types">
			{#each blocks as b}
				<button
					type="button"
					class="palette-item"
					role="menuitem"
					onclick={() => select(b.type)}
				>
					<span class="palette-icon material-symbols-rounded" aria-hidden="true">{b.icon}</span>
					<div class="palette-text">
						<span class="palette-label">{b.label}</span>
						<span class="palette-desc">{b.desc}</span>
					</div>
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.toolbar-root {
		position: relative;
		display: flex;
		justify-content: center;
		margin-top: var(--space-4);
	}

	.add-btn {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-2) var(--space-5);
		border-radius: var(--shape-button);
		border: 1.5px dashed var(--md-sys-color-outline-variant);
		background: none;
		cursor: pointer;
		color: var(--md-sys-color-on-surface-variant);
		font-size: 0.88rem;
		font-weight: 600;
		font-family: inherit;
		transition:
			background var(--motion-duration-short2) ease,
			border-color var(--motion-duration-short2) ease,
			color var(--motion-duration-short2) ease;
	}
	.add-btn:hover, .add-btn.active {
		background: rgba(108, 92, 231, 0.08);
		border-color: #6c5ce7;
		color: #6c5ce7;
	}
	.add-btn .material-symbols-rounded {
		font-size: 20px;
		transition: transform var(--motion-duration-short3) var(--motion-easing-emphasized);
	}
	.add-btn.active .material-symbols-rounded { transform: rotate(45deg); }

	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 10;
	}

	.palette {
		position: absolute;
		bottom: calc(100% + 8px);
		left: 50%;
		transform: translateX(-50%);
		z-index: 20;
		background: var(--md-sys-color-surface);
		border: 1px solid var(--md-sys-color-outline-variant);
		border-radius: var(--md-sys-shape-corner-large);
		box-shadow: var(--md-sys-elevation-4);
		padding: var(--space-2);
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-1);
		min-width: 320px;
		animation: pop-in 0.18s var(--motion-easing-emphasized-decelerate) both;
	}
	@keyframes pop-in {
		from { opacity: 0; transform: translateX(-50%) scale(0.92) translateY(8px); }
		to   { opacity: 1; transform: translateX(-50%) scale(1) translateY(0); }
	}

	.palette-item {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-3);
		border: none;
		background: none;
		border-radius: var(--md-sys-shape-corner-medium);
		cursor: pointer;
		text-align: left;
		transition: background var(--motion-duration-short2) ease;
		color: var(--md-sys-color-on-surface);
	}
	.palette-item:hover { background: var(--md-sys-color-surface-container); }

	.palette-icon {
		width: 36px;
		height: 36px;
		border-radius: var(--md-sys-shape-corner-small);
		background: rgba(108, 92, 231, 0.1);
		color: #a29bfe;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		flex-shrink: 0;
	}
	.palette-text { display: flex; flex-direction: column; }
	.palette-label { font-size: 0.88rem; font-weight: 600; }
	.palette-desc { font-size: 0.75rem; color: var(--md-sys-color-on-surface-variant); opacity: 0.75; }
</style>
