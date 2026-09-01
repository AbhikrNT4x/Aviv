<script lang="ts">
	import { onMount } from 'svelte';

	let {
		onFormatText,
		onConvertBlock,
		activeBlockId
	}: {
		onFormatText: (format: 'bold' | 'italic' | 'strike' | 'code' | 'link', value?: string) => void;
		onConvertBlock: (id: string, type: 'heading' | 'quote' | 'paragraph', meta?: any) => void;
		activeBlockId: string | null;
	} = $props();

	let visible = $state(false);
	let x = $state(0);
	let y = $state(0);
	let showLinkInput = $state(false);
	let linkUrl = $state('');
	let linkInputEl: HTMLInputElement;

	// Listen for text selections inside textareas / content
	export function checkSelection(target: HTMLTextAreaElement | HTMLElement, blockId: string) {
		if (target instanceof HTMLTextAreaElement) {
			const start = target.selectionStart;
			const end = target.selectionEnd;
			if (start !== end && end - start > 0) {
				const rect = target.getBoundingClientRect();
				// Approximate position of selection relative to viewport
				x = Math.max(16, Math.min(window.innerWidth - 320, rect.left + 40));
				y = Math.max(60, rect.top - 48);
				visible = true;
				showLinkInput = false;
				return;
			}
		}
		if (!showLinkInput) {
			visible = false;
		}
	}

	export function hide() {
		visible = false;
		showLinkInput = false;
	}

	function handleFormat(type: 'bold' | 'italic' | 'strike' | 'code') {
		onFormatText(type);
	}

	function handleHeading(level: 1 | 2) {
		if (activeBlockId) {
			onConvertBlock(activeBlockId, 'heading', { level });
			hide();
		}
	}

	function handleQuote() {
		if (activeBlockId) {
			onConvertBlock(activeBlockId, 'quote');
			hide();
		}
	}

	function toggleLink() {
		showLinkInput = !showLinkInput;
		if (showLinkInput) {
			setTimeout(() => linkInputEl?.focus(), 50);
		}
	}

	function applyLink() {
		const trimmed = linkUrl.trim();
		if (trimmed) {
			const finalUrl = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
			onFormatText('link', finalUrl);
		}
		linkUrl = '';
		showLinkInput = false;
		hide();
	}
</script>

{#if visible}
	<div
		class="selection-bubble-toolbar"
		style="top: {y}px; left: {x}px;"
		role="toolbar"
		aria-label="Text formatting toolbar"
		onmousedown={(e) => e.preventDefault()}
	>
		{#if !showLinkInput}
			<div class="bubble-actions">
				<button
					type="button"
					class="bubble-btn"
					onclick={() => handleFormat('bold')}
					title="Bold (Ctrl+B)"
					aria-label="Bold"
				>
					<strong>B</strong>
				</button>

				<button
					type="button"
					class="bubble-btn"
					onclick={() => handleFormat('italic')}
					title="Italic (Ctrl+I)"
					aria-label="Italic"
				>
					<em>i</em>
				</button>

				<button
					type="button"
					class="bubble-btn"
					onclick={() => handleFormat('strike')}
					title="Strikethrough"
					aria-label="Strikethrough"
				>
					<s>S</s>
				</button>

				<button
					type="button"
					class="bubble-btn"
					onclick={() => handleFormat('code')}
					title="Inline Code"
					aria-label="Inline Code"
				>
					<code>&lt;&gt;</code>
				</button>

				<div class="bubble-sep" aria-hidden="true"></div>

				<button
					type="button"
					class="bubble-btn"
					onclick={toggleLink}
					title="Add Link"
					aria-label="Add Link"
				>
					<span class="material-symbols-rounded">link</span>
				</button>

				<div class="bubble-sep" aria-hidden="true"></div>

				<button
					type="button"
					class="bubble-btn"
					onclick={() => handleHeading(1)}
					title="Heading 1"
					aria-label="Heading 1"
				>
					H1
				</button>

				<button
					type="button"
					class="bubble-btn"
					onclick={() => handleHeading(2)}
					title="Heading 2"
					aria-label="Heading 2"
				>
					H2
				</button>

				<button
					type="button"
					class="bubble-btn"
					onclick={handleQuote}
					title="Quote"
					aria-label="Quote"
				>
					<span class="material-symbols-rounded">format_quote</span>
				</button>
			</div>
		{:else}
			<form class="link-input-row" onsubmit={(e) => { e.preventDefault(); applyLink(); }}>
				<span class="material-symbols-rounded link-prefix-icon">link</span>
				<input
					bind:this={linkInputEl}
					type="text"
					class="link-text-input"
					placeholder="Paste link (https://...)"
					bind:value={linkUrl}
					onkeydown={(e) => { if (e.key === 'Escape') toggleLink(); }}
				/>
				<button type="submit" class="link-submit-btn" aria-label="Confirm link">
					<span class="material-symbols-rounded">check</span>
				</button>
				<button type="button" class="link-close-btn" onclick={toggleLink} aria-label="Cancel link">
					<span class="material-symbols-rounded">close</span>
				</button>
			</form>
		{/if}
	</div>
{/if}

<style>
	.selection-bubble-toolbar {
		position: fixed;
		z-index: 9999;
		display: flex;
		align-items: center;
		background: rgba(26, 26, 36, 0.95);
		backdrop-filter: blur(20px) saturate(180%);
		-webkit-backdrop-filter: blur(20px) saturate(180%);
		border: 1px solid rgba(255, 255, 255, 0.15);
		box-shadow:
			0 12px 36px rgba(0, 0, 0, 0.5),
			0 2px 8px rgba(0, 0, 0, 0.3),
			inset 0 1px 0 rgba(255, 255, 255, 0.2);
		border-radius: 9999px;
		padding: 4px 6px;
		color: #ffffff;
		transform: translateY(-8px);
		animation: bubble-pop 0.18s cubic-bezier(0.16, 1, 0.3, 1) both;
		user-select: none;
	}

	@keyframes bubble-pop {
		from {
			opacity: 0;
			transform: translateY(0) scale(0.94);
		}
		to {
			opacity: 1;
			transform: translateY(-8px) scale(1);
		}
	}

	.bubble-actions {
		display: flex;
		align-items: center;
		gap: 2px;
	}

	.bubble-btn {
		background: transparent;
		border: none;
		color: rgba(255, 255, 255, 0.82);
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		border-radius: 50%;
		font-family: inherit;
		font-size: 13.5px;
		font-weight: 600;
		transition: background 0.15s ease, color 0.15s ease, transform 0.1s ease;
	}
	.bubble-btn:hover {
		background: rgba(255, 255, 255, 0.14);
		color: #ffffff;
		transform: scale(1.06);
	}
	.bubble-btn:active {
		transform: scale(0.96);
	}
	.bubble-btn .material-symbols-rounded {
		font-size: 18px;
	}

	.bubble-sep {
		width: 1px;
		height: 18px;
		background: rgba(255, 255, 255, 0.16);
		margin: 0 4px;
	}

	/* Link popover inside bubble */
	.link-input-row {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 0 4px;
		min-width: 280px;
	}
	.link-prefix-icon {
		font-size: 18px;
		color: #a29bfe;
	}
	.link-text-input {
		flex: 1;
		background: transparent;
		border: none;
		outline: none;
		color: #ffffff;
		font-size: 13.5px;
		font-family: inherit;
	}
	.link-text-input::placeholder {
		color: rgba(255, 255, 255, 0.38);
	}
	.link-submit-btn,
	.link-close-btn {
		background: transparent;
		border: none;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 26px;
		height: 26px;
		border-radius: 50%;
		color: rgba(255, 255, 255, 0.7);
		transition: background 0.15s ease, color 0.15s ease;
	}
	.link-submit-btn:hover {
		background: rgba(108, 92, 231, 0.4);
		color: #ffffff;
	}
	.link-close-btn:hover {
		background: rgba(255, 255, 255, 0.1);
		color: #ffffff;
	}
	.link-submit-btn .material-symbols-rounded,
	.link-close-btn .material-symbols-rounded {
		font-size: 16px;
	}
</style>
