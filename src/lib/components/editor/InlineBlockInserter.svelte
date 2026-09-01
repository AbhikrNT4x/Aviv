<script lang="ts">
	import type { BlockType } from '$lib/utils/editor-types.js';

	let { onInsert }: {
		onInsert: (type: BlockType) => void;
	} = $props();

	let open = $state(false);

	function toggle() {
		open = !open;
	}

	function handleSelect(type: BlockType) {
		onInsert(type);
		open = false;
	}
</script>

<div class="inline-inserter" class:open>
	<!-- Toggle '+' button -->
	<button
		type="button"
		class="plus-trigger"
		onclick={toggle}
		aria-label={open ? 'Close menu' : 'Add media or block'}
		title={open ? 'Close' : 'Add block'}
	>
		<span class="material-symbols-rounded icon-plus">add</span>
	</button>

	<!-- Horizontal options tray -->
	{#if open}
		<div class="options-tray" role="menu" aria-label="Block options">
			<button
				type="button"
				class="tray-btn"
				onclick={() => handleSelect('image')}
				title="Add Image"
				aria-label="Image"
			>
				<span class="material-symbols-rounded">image</span>
			</button>

			<button
				type="button"
				class="tray-btn"
				onclick={() => handleSelect('video')}
				title="Embed YouTube Video"
				aria-label="Video"
			>
				<span class="material-symbols-rounded">smart_display</span>
			</button>

			<button
				type="button"
				class="tray-btn"
				onclick={() => handleSelect('code')}
				title="Code Block"
				aria-label="Code"
			>
				<span class="material-symbols-rounded">code_blocks</span>
			</button>

			<button
				type="button"
				class="tray-btn"
				onclick={() => handleSelect('quote')}
				title="Pull Quote"
				aria-label="Quote"
			>
				<span class="material-symbols-rounded">format_quote</span>
			</button>

			<button
				type="button"
				class="tray-btn"
				onclick={() => handleSelect('list')}
				title="List"
				aria-label="List"
			>
				<span class="material-symbols-rounded">format_list_bulleted</span>
			</button>

			<button
				type="button"
				class="tray-btn"
				onclick={() => handleSelect('divider')}
				title="Divider Line"
				aria-label="Divider"
			>
				<span class="material-symbols-rounded">horizontal_rule</span>
			</button>
		</div>
	{/if}
</div>

<style>
	.inline-inserter {
		position: absolute;
		left: -44px;
		top: 50%;
		transform: translateY(-50%);
		display: flex;
		align-items: center;
		gap: 8px;
		z-index: 20;
		opacity: 0.35;
		transition: opacity 0.2s ease;
	}

	:global(.block-wrapper:hover) .inline-inserter,
	:global(.block-wrapper:focus-within) .inline-inserter,
	.inline-inserter.open {
		opacity: 1;
	}

	.plus-trigger {
		width: 30px;
		height: 30px;
		border-radius: 50%;
		border: 1px solid var(--md-sys-color-outline);
		background: var(--md-sys-color-surface-container);
		color: var(--md-sys-color-on-surface-variant);
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1),
			background 0.15s ease,
			border-color 0.15s ease,
			color 0.15s ease;
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
	}
	.plus-trigger:hover {
		background: #6c5ce7;
		color: #ffffff;
		border-color: #6c5ce7;
		transform: scale(1.08);
	}

	.inline-inserter.open .plus-trigger {
		transform: rotate(45deg);
		background: var(--md-sys-color-surface-container-high);
		color: var(--md-sys-color-on-surface);
		border-color: var(--md-sys-color-outline-variant);
	}

	.icon-plus {
		font-size: 20px;
		line-height: 1;
	}

	/* Horizontal options tray */
	.options-tray {
		display: flex;
		align-items: center;
		gap: 6px;
		background: var(--md-sys-color-surface-container-high);
		border: 1px solid var(--md-sys-color-outline-variant);
		border-radius: 9999px;
		padding: 3px 8px;
		box-shadow:
			0 8px 24px rgba(0, 0, 0, 0.25),
			inset 0 1px 0 rgba(255, 255, 255, 0.1);
		animation: tray-slide 0.22s cubic-bezier(0.16, 1, 0.3, 1) both;
	}

	@keyframes tray-slide {
		from {
			opacity: 0;
			transform: translateX(-10px) scale(0.95);
		}
		to {
			opacity: 1;
			transform: translateX(0) scale(1);
		}
	}

	.tray-btn {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		background: transparent;
		border: 1px solid transparent;
		color: var(--md-sys-color-on-surface-variant);
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: background 0.15s ease, color 0.15s ease, transform 0.1s ease;
	}
	.tray-btn:hover {
		background: rgba(108, 92, 231, 0.15);
		color: #a29bfe;
		border-color: rgba(108, 92, 231, 0.3);
		transform: scale(1.1);
	}
	.tray-btn .material-symbols-rounded {
		font-size: 19px;
	}
</style>
