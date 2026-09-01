<script lang="ts">
	import type { Block } from '$lib/utils/editor-types.js';

	let { block, onUpdate }: {
		block: Block;
		onUpdate: (id: string, content: string, meta?: Block['meta']) => void;
	} = $props();

	let items = $state<string[]>(block.meta?.items?.length ? [...block.meta.items] : ['']);
	let ordered = $state(block.meta?.ordered ?? false);
	let itemRefs: HTMLInputElement[] = [];

	function updateBlock() {
		onUpdate(block.id, items[0] ?? '', { ordered, items: [...items] });
	}

	function handleKeydown(index: number, e: KeyboardEvent) {
		if (e.key === 'Enter') {
			e.preventDefault();
			items.splice(index + 1, 0, '');
			items = [...items];
			updateBlock();
			setTimeout(() => itemRefs[index + 1]?.focus(), 10);
		}
		if (e.key === 'Backspace' && items[index] === '' && items.length > 1) {
			e.preventDefault();
			items.splice(index, 1);
			items = [...items];
			updateBlock();
			setTimeout(() => itemRefs[Math.max(0, index - 1)]?.focus(), 10);
		}
	}

	function toggleOrdered() {
		ordered = !ordered;
		updateBlock();
	}
</script>

<div class="list-block">
	<!-- Type toggle -->
	<div class="list-type-toggle">
		<button
			type="button"
			class="toggle-btn"
			class:active={!ordered}
			onclick={toggleOrdered}
			aria-pressed={!ordered}
			title="Unordered list"
		>
			<span class="material-symbols-rounded" aria-hidden="true">format_list_bulleted</span>
		</button>
		<button
			type="button"
			class="toggle-btn"
			class:active={ordered}
			onclick={toggleOrdered}
			aria-pressed={ordered}
			title="Ordered list"
		>
			<span class="material-symbols-rounded" aria-hidden="true">format_list_numbered</span>
		</button>
	</div>

	<!-- Items -->
	<div class="list-items">
		{#each items as item, i}
			<div class="list-item">
				<span class="item-marker" aria-hidden="true">
					{ordered ? `${i + 1}.` : '•'}
				</span>
				<input
					bind:this={itemRefs[i]}
					type="text"
					class="item-input"
					placeholder="List item…"
					bind:value={items[i]}
					oninput={updateBlock}
					onkeydown={(e) => handleKeydown(i, e)}
					aria-label="List item {i + 1}"
				/>
			</div>
		{/each}
	</div>
</div>

<style>
	.list-block {
		width: 100%;
		border-radius: var(--md-sys-shape-corner-large);
		border: 1.5px solid var(--md-sys-color-outline-variant);
		overflow: hidden;
		background: var(--md-sys-color-surface-container-low);
	}

	.list-type-toggle {
		display: flex;
		border-bottom: 1px solid var(--md-sys-color-outline-variant);
		background: var(--md-sys-color-surface-container);
		padding: var(--space-1);
		gap: var(--space-1);
	}
	.toggle-btn {
		background: none;
		border: none;
		cursor: pointer;
		padding: 4px 8px;
		border-radius: var(--md-sys-shape-corner-small);
		color: var(--md-sys-color-on-surface-variant);
		display: flex;
		align-items: center;
		transition: background var(--motion-duration-short2) ease, color var(--motion-duration-short2) ease;
	}
	.toggle-btn:hover { background: var(--md-sys-color-surface-variant); }
	.toggle-btn.active {
		background: #6c5ce7;
		color: #fff;
	}
	.toggle-btn .material-symbols-rounded { font-size: 16px; }

	.list-items {
		padding: var(--space-2) var(--space-3);
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
	}
	.list-item {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}
	.item-marker {
		font-size: 0.9rem;
		font-weight: 700;
		color: #a29bfe;
		min-width: 18px;
		user-select: none;
		text-align: right;
	}
	.item-input {
		flex: 1;
		background: transparent;
		border: none;
		outline: none;
		font-size: 0.95rem;
		color: var(--md-sys-color-on-surface);
		caret-color: #6c5ce7;
		font-family: inherit;
		padding: 3px 0;
	}
	.item-input::placeholder {
		color: var(--md-sys-color-on-surface-variant);
		opacity: 0.45;
	}
</style>
