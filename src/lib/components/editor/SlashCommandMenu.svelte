<script lang="ts">
	import type { BlockType } from '$lib/utils/editor-types.js';

	interface CommandItem {
		type: BlockType;
		meta?: any;
		title: string;
		desc: string;
		icon: string;
	}

	let {
		onSelect,
		onClose
	}: {
		onSelect: (type: BlockType, meta?: any) => void;
		onClose: () => void;
	} = $props();

	let query = $state('');
	let selectedIndex = $state(0);
	let visible = $state(false);
	let x = $state(0);
	let y = $state(0);

	const items: CommandItem[] = [
		{ type: 'heading', meta: { level: 1 }, title: 'Heading 1', desc: 'Large title header', icon: 'title' },
		{ type: 'heading', meta: { level: 2 }, title: 'Heading 2', desc: 'Section subheader', icon: 'format_size' },
		{ type: 'heading', meta: { level: 3 }, title: 'Heading 3', desc: 'Small subsection header', icon: 'match_case' },
		{ type: 'paragraph', title: 'Text Paragraph', desc: 'Normal body text', icon: 'short_text' },
		{ type: 'image', title: 'Image', desc: 'Upload image or paste link', icon: 'image' },
		{ type: 'code', title: 'Code Block', desc: 'Syntax highlighted code', icon: 'code_blocks' },
		{ type: 'quote', title: 'Quote', desc: 'Blockquote or citation', icon: 'format_quote' },
		{ type: 'list', meta: { ordered: false }, title: 'Bullet List', desc: 'Unordered bulleted points', icon: 'format_list_bulleted' },
		{ type: 'list', meta: { ordered: true }, title: 'Numbered List', desc: 'Sequential numbered steps', icon: 'format_list_numbered' },
		{ type: 'video', title: 'YouTube Video', desc: 'Embed video player', icon: 'smart_display' },
		{ type: 'divider', title: 'Divider', desc: 'Horizontal separation line', icon: 'horizontal_rule' }
	];

	const filtered = $derived(
		items.filter((item) =>
			item.title.toLowerCase().includes(query.toLowerCase()) ||
			item.desc.toLowerCase().includes(query.toLowerCase())
		)
	);

	export function open(anchorRect: DOMRect, initialQuery: string = '') {
		x = Math.max(16, Math.min(window.innerWidth - 300, anchorRect.left));
		y = Math.min(window.innerHeight - 340, anchorRect.bottom + 8);
		query = initialQuery;
		selectedIndex = 0;
		visible = true;
	}

	export function updateQuery(q: string) {
		query = q;
		selectedIndex = 0;
	}

	export function close() {
		visible = false;
		onClose();
	}

	export function handleKeyDown(e: KeyboardEvent): boolean {
		if (!visible) return false;

		if (e.key === 'ArrowDown') {
			e.preventDefault();
			selectedIndex = (selectedIndex + 1) % Math.max(1, filtered.length);
			return true;
		}
		if (e.key === 'ArrowUp') {
			e.preventDefault();
			selectedIndex = (selectedIndex - 1 + filtered.length) % Math.max(1, filtered.length);
			return true;
		}
		if (e.key === 'Enter') {
			e.preventDefault();
			const selected = filtered[selectedIndex];
			if (selected) {
				onSelect(selected.type, selected.meta);
				close();
			}
			return true;
		}
		if (e.key === 'Escape') {
			e.preventDefault();
			close();
			return true;
		}
		return false;
	}
</script>

{#if visible}
	<div
		class="slash-menu"
		style="top: {y}px; left: {x}px;"
		role="listbox"
		aria-label="Slash commands"
	>
		<div class="slash-header">
			<span class="material-symbols-rounded search-icon">search</span>
			<span class="slash-hint">{query ? `/${query}` : 'Type to filter commands...'}</span>
		</div>

		<div class="slash-list">
			{#if filtered.length === 0}
				<div class="no-results">No matching blocks found</div>
			{:else}
				{#each filtered as item, i}
					<button
						type="button"
						class="slash-item"
						class:selected={i === selectedIndex}
						onclick={() => { onSelect(item.type, item.meta); close(); }}
						onmouseenter={() => (selectedIndex = i)}
						role="option"
						aria-selected={i === selectedIndex}
					>
						<div class="item-icon-box">
							<span class="material-symbols-rounded">{item.icon}</span>
						</div>
						<div class="item-meta">
							<span class="item-title">{item.title}</span>
							<span class="item-desc">{item.desc}</span>
						</div>
					</button>
				{/each}
			{/if}
		</div>
	</div>
{/if}

<style>
	.slash-menu {
		position: fixed;
		z-index: 10000;
		width: 290px;
		max-height: 320px;
		background: var(--md-sys-color-surface-container-high);
		border: 1px solid var(--md-sys-color-outline-variant);
		border-radius: var(--md-sys-shape-corner-medium);
		box-shadow:
			0 16px 40px rgba(0, 0, 0, 0.4),
			0 4px 12px rgba(0, 0, 0, 0.2);
		overflow: hidden;
		display: flex;
		flex-direction: column;
		animation: menu-appear 0.16s cubic-bezier(0.16, 1, 0.3, 1) both;
	}

	@keyframes menu-appear {
		from {
			opacity: 0;
			transform: translateY(-6px) scale(0.96);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	.slash-header {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 8px 12px;
		background: var(--md-sys-color-surface-container);
		border-bottom: 1px solid var(--md-sys-color-outline-variant);
		color: var(--md-sys-color-on-surface-variant);
		font-size: 0.78rem;
		font-family: inherit;
	}
	.search-icon {
		font-size: 16px;
		color: #a29bfe;
	}
	.slash-hint {
		font-family: 'Roboto Mono', monospace;
	}

	.slash-list {
		padding: 6px;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.slash-item {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 7px 10px;
		border-radius: var(--md-sys-shape-corner-small);
		background: transparent;
		border: none;
		cursor: pointer;
		text-align: left;
		font-family: inherit;
		color: var(--md-sys-color-on-surface);
		transition: background 0.1s ease;
	}
	.slash-item.selected,
	.slash-item:hover {
		background: rgba(108, 92, 231, 0.14);
	}

	.item-icon-box {
		width: 32px;
		height: 32px;
		border-radius: 8px;
		background: var(--md-sys-color-surface-container);
		display: flex;
		align-items: center;
		justify-content: center;
		color: #a29bfe;
		flex-shrink: 0;
	}
	.item-icon-box .material-symbols-rounded {
		font-size: 18px;
	}

	.item-meta {
		display: flex;
		flex-direction: column;
		gap: 1px;
		overflow: hidden;
	}
	.item-title {
		font-size: 0.85rem;
		font-weight: 600;
		color: var(--md-sys-color-on-surface);
	}
	.item-desc {
		font-size: 0.72rem;
		color: var(--md-sys-color-on-surface-variant);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.no-results {
		padding: 16px;
		text-align: center;
		font-size: 0.8rem;
		color: var(--md-sys-color-on-surface-variant);
	}
</style>
