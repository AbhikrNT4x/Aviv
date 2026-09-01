<script lang="ts">
	let {
		isOpen,
		onClose
	}: {
		isOpen: boolean;
		onClose: () => void;
	} = $props();

	function handleBackdrop(e: MouseEvent) {
		if (e.target === e.currentTarget) onClose();
	}
</script>

{#if isOpen}
	<div class="shortcuts-backdrop" onclick={handleBackdrop} role="dialog" aria-modal="true" aria-label="Editor Shortcuts">
		<div class="shortcuts-card">
			<div class="shortcuts-header">
				<div class="title-wrap">
					<span class="material-symbols-rounded modal-icon">keyboard</span>
					<h3 class="modal-title">Editor Keyboard Shortcuts</h3>
				</div>
				<button type="button" class="close-btn" onclick={onClose} aria-label="Close shortcuts dialog">
					<span class="material-symbols-rounded">close</span>
				</button>
			</div>

			<div class="shortcuts-body">
				<!-- Section: Markdown Auto-Transforms -->
				<div class="section">
					<h4 class="section-title">Instant Markdown Auto-Transforms</h4>
					<p class="section-desc">Type these at the start of any line to instantly transform it:</p>
					<div class="shortcut-grid">
						<div class="shortcut-row">
							<span class="cmd-badge">#&nbsp;</span>
							<span class="cmd-desc">Heading 1</span>
						</div>
						<div class="shortcut-row">
							<span class="cmd-badge">##&nbsp;</span>
							<span class="cmd-desc">Heading 2</span>
						</div>
						<div class="shortcut-row">
							<span class="cmd-badge">&gt;&nbsp;</span>
							<span class="cmd-desc">Blockquote</span>
						</div>
						<div class="shortcut-row">
							<span class="cmd-badge">-&nbsp; or *&nbsp;</span>
							<span class="cmd-desc">Bullet List</span>
						</div>
						<div class="shortcut-row">
							<span class="cmd-badge">1.&nbsp;</span>
							<span class="cmd-desc">Numbered List</span>
						</div>
						<div class="shortcut-row">
							<span class="cmd-badge">```</span>
							<span class="cmd-desc">Code Block</span>
						</div>
						<div class="shortcut-row">
							<span class="cmd-badge">---</span>
							<span class="cmd-desc">Divider Line</span>
						</div>
						<div class="shortcut-row">
							<span class="cmd-badge">/</span>
							<span class="cmd-desc">Slash Command Palette</span>
						</div>
					</div>
				</div>

				<!-- Section: Formatting -->
				<div class="section">
					<h4 class="section-title">Formatting Shortcuts</h4>
					<div class="shortcut-grid">
						<div class="shortcut-row">
							<span class="cmd-badge">Ctrl / Cmd + B</span>
							<span class="cmd-desc">Bold selected text</span>
						</div>
						<div class="shortcut-row">
							<span class="cmd-badge">Ctrl / Cmd + I</span>
							<span class="cmd-desc">Italicize selected text</span>
						</div>
						<div class="shortcut-row">
							<span class="cmd-badge">Ctrl / Cmd + S</span>
							<span class="cmd-desc">Save post instantly</span>
						</div>
						<div class="shortcut-row">
							<span class="cmd-badge">Enter</span>
							<span class="cmd-desc">New block below</span>
						</div>
						<div class="shortcut-row">
							<span class="cmd-badge">Shift + Enter</span>
							<span class="cmd-desc">New line in same block</span>
						</div>
						<div class="shortcut-row">
							<span class="cmd-badge">Backspace</span>
							<span class="cmd-desc">Delete empty block</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	.shortcuts-backdrop {
		position: fixed;
		inset: 0;
		z-index: 11000;
		background: rgba(0, 0, 0, 0.65);
		backdrop-filter: blur(8px);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 20px;
		animation: fade-in 0.2s ease;
	}

	@keyframes fade-in {
		from { opacity: 0; }
		to { opacity: 1; }
	}

	.shortcuts-card {
		width: 100%;
		max-width: 520px;
		background: var(--md-sys-color-surface-container-high);
		border: 1px solid var(--md-sys-color-outline-variant);
		border-radius: var(--md-sys-shape-corner-extra-large);
		box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
		overflow: hidden;
		animation: scale-up 0.22s cubic-bezier(0.16, 1, 0.3, 1);
	}

	@keyframes scale-up {
		from { opacity: 0; transform: scale(0.95); }
		to { opacity: 1; transform: scale(1); }
	}

	.shortcuts-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 18px 24px;
		border-bottom: 1px solid var(--md-sys-color-outline-variant);
		background: var(--md-sys-color-surface-container);
	}
	.title-wrap {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.modal-icon {
		font-size: 22px;
		color: #a29bfe;
	}
	.modal-title {
		font-size: 1.05rem;
		font-weight: 700;
		color: var(--md-sys-color-on-surface);
		margin: 0;
	}
	.close-btn {
		background: transparent;
		border: none;
		cursor: pointer;
		color: var(--md-sys-color-on-surface-variant);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 6px;
		border-radius: 50%;
		transition: background 0.15s ease, color 0.15s ease;
	}
	.close-btn:hover {
		background: var(--md-sys-color-surface-variant);
		color: var(--md-sys-color-on-surface);
	}

	.shortcuts-body {
		padding: 20px 24px 24px;
		display: flex;
		flex-direction: column;
		gap: 20px;
		max-height: 70vh;
		overflow-y: auto;
	}

	.section-title {
		font-size: 0.82rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #a29bfe;
		margin: 0 0 4px 0;
	}
	.section-desc {
		font-size: 0.8rem;
		color: var(--md-sys-color-on-surface-variant);
		margin: 0 0 12px 0;
	}

	.shortcut-grid {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.shortcut-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 6px 10px;
		border-radius: 8px;
		background: var(--md-sys-color-surface-container);
	}
	.cmd-badge {
		font-family: 'Roboto Mono', monospace;
		font-size: 0.8rem;
		font-weight: 600;
		background: rgba(108, 92, 231, 0.15);
		color: #a29bfe;
		padding: 2px 8px;
		border-radius: 6px;
		border: 1px solid rgba(108, 92, 231, 0.25);
	}
	.cmd-desc {
		font-size: 0.82rem;
		color: var(--md-sys-color-on-surface);
	}
</style>
