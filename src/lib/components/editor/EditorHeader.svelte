<script lang="ts">
	let {
		editSlug,
		saving,
		isPublished,
		draftCount = 0,
		showPreview,
		zenMode,
		wordCount,
		readTimeMin,
		onSaveDraft,
		onPublish,
		onRevertToDraft,
		onOpenStories,
		onTogglePreview,
		onToggleZen,
		onOpenShortcuts,
		onSignOut
	}: {
		editSlug: string | null;
		saving: boolean;
		isPublished: boolean;
		draftCount: number;
		showPreview: boolean;
		zenMode: boolean;
		wordCount: number;
		readTimeMin: number;
		onSaveDraft: () => void;
		onPublish: () => void;
		onRevertToDraft?: () => void;
		onOpenStories: () => void;
		onTogglePreview: () => void;
		onToggleZen: () => void;
		onOpenShortcuts: () => void;
		onSignOut: () => void;
	} = $props();
</script>

<header class="editor-header glass">
	<!-- Left section: Brand + Status Pill + Stories Button -->
	<div class="brand-group">
		<a href="/" class="brand" aria-label="Go to site homepage">
			<div class="brand-icon" aria-hidden="true">
				<span class="material-symbols-rounded">edit_note</span>
			</div>
			<div class="brand-text">
				<span class="brand-name">Iris Writer</span>
			</div>
		</a>

		<!-- Status indicator: Draft vs Published -->
		{#if isPublished}
			<span class="status-pill published" title="This post is live on your blog">
				<span class="status-dot green"></span>
				<span>Published</span>
			</span>
		{:else}
			<span class="status-pill draft" title="This post is a private draft (publish later)">
				<span class="status-dot amber"></span>
				<span>Draft</span>
			</span>
		{/if}

		<!-- Stories / Drafts drawer button -->
		<button
			type="button"
			class="stories-nav-btn"
			onclick={onOpenStories}
			title="View all your stories and saved drafts"
			aria-label="View stories and drafts"
		>
			<span class="material-symbols-rounded">library_books</span>
			<span class="stories-label">Stories</span>
			{#if draftCount > 0}
				<span class="draft-counter-badge" title="{draftCount} saved draft{draftCount === 1 ? '' : 's'}">
					{draftCount}
				</span>
			{/if}
		</button>
	</div>

	<!-- Center: Live Editorial Stats -->
	<div class="editorial-stats" aria-label="Writing statistics">
		<span class="stat-item">
			<span class="stat-number">{wordCount}</span>
			<span class="stat-label">{wordCount === 1 ? 'word' : 'words'}</span>
		</span>
		<span class="stat-divider" aria-hidden="true">/</span>
		<span class="stat-item">
			<span class="stat-number">{readTimeMin}</span>
			<span class="stat-label">min read</span>
		</span>
	</div>

	<!-- Right: Actions (Save Draft, Publish / Update, Zen, Preview, Signout) -->
	<div class="actions">
		<!-- View live post (if published) -->
		{#if editSlug && isPublished}
			<a
				href="/articles/{editSlug}"
				target="_blank"
				rel="noopener noreferrer"
				class="action-btn outline icon-btn-text"
				aria-label="View live post"
			>
				<span class="material-symbols-rounded" aria-hidden="true">open_in_new</span>
				<span class="btn-text">View Live</span>
			</a>
		{/if}

		<!-- Preview toggle -->
		<button
			id="toggle-preview-btn"
			type="button"
			class="action-btn outline icon-btn-text"
			class:active={showPreview}
			onclick={onTogglePreview}
			aria-pressed={showPreview}
			aria-label={showPreview ? 'Hide preview' : 'Show preview'}
		>
			<span class="material-symbols-rounded" aria-hidden="true">
				{showPreview ? 'visibility_off' : 'preview'}
			</span>
			<span class="btn-text">{showPreview ? 'Hide' : 'Preview'}</span>
		</button>

		<!-- Zen / Focus Mode Toggle -->
		<button
			id="toggle-zen-btn"
			type="button"
			class="action-btn icon-only outline"
			class:active={zenMode}
			onclick={onToggleZen}
			title={zenMode ? 'Exit Zen Mode' : 'Zen Focus Mode (Distraction-free)'}
			aria-label={zenMode ? 'Exit Zen Mode' : 'Focus Mode'}
		>
			<span class="material-symbols-rounded">
				{zenMode ? 'fullscreen_exit' : 'fullscreen'}
			</span>
		</button>

		<!-- Shortcuts Dialog Button -->
		<button
			id="shortcuts-btn"
			type="button"
			class="action-btn icon-only outline"
			onclick={onOpenShortcuts}
			title="Keyboard Shortcuts & Markdown Guide (?)"
			aria-label="Shortcuts Guide"
		>
			<span class="material-symbols-rounded">help</span>
		</button>

		<div class="action-divider" aria-hidden="true"></div>

		<!-- Draft / Publish Buttons -->
		{#if !isPublished}
			<!-- Save Draft Button -->
			<button
				id="save-draft-btn"
				type="button"
				class="action-btn outline draft-btn"
				onclick={onSaveDraft}
				disabled={saving}
				title="Save as draft to publish later"
				aria-label={saving ? 'Saving draft…' : 'Save draft'}
			>
				<span class="material-symbols-rounded" aria-hidden="true">bookmark_border</span>
				<span>Save Draft</span>
			</button>

			<!-- Publish Button -->
			<button
				id="publish-btn"
				type="button"
				class="action-btn primary publish-btn"
				onclick={onPublish}
				disabled={saving}
				title="Publish live to your blog"
				aria-label={saving ? 'Publishing…' : 'Publish post'}
			>
				{#if saving}
					<span class="spinner" aria-hidden="true"></span>
					<span>Saving…</span>
				{:else}
					<span class="material-symbols-rounded" aria-hidden="true">rocket_launch</span>
					<span>Publish</span>
				{/if}
			</button>
		{:else}
			<!-- If already published: Revert to Draft option -->
			{#if onRevertToDraft}
				<button
					id="revert-draft-btn"
					type="button"
					class="action-btn outline revert-btn"
					onclick={onRevertToDraft}
					disabled={saving}
					title="Unpublish and revert back to private draft"
					aria-label="Revert to draft"
				>
					<span class="material-symbols-rounded" aria-hidden="true">unpublished</span>
					<span>Revert to Draft</span>
				</button>
			{/if}

			<!-- Update Post Button -->
			<button
				id="save-post-btn"
				type="button"
				class="action-btn primary update-btn"
				onclick={onPublish}
				disabled={saving}
				title="Update published post"
				aria-label={saving ? 'Updating…' : 'Update post'}
			>
				{#if saving}
					<span class="spinner" aria-hidden="true"></span>
					<span>Updating…</span>
				{:else}
					<span class="material-symbols-rounded" aria-hidden="true">save</span>
					<span>Update Post</span>
				{/if}
			</button>
		{/if}

		<!-- Sign out -->
		<form method="POST" action="/write/logout">
			<button
				id="signout-btn"
				type="submit"
				class="action-btn icon-only outline"
				title="Sign out"
				aria-label="Sign out of Iris Writer"
			>
				<span class="material-symbols-rounded" aria-hidden="true">logout</span>
			</button>
		</form>
	</div>
</header>

<style>
	.editor-header {
		height: 60px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 var(--space-4);
		border-bottom: 1px solid var(--md-sys-color-outline-variant);
		position: sticky;
		top: 0;
		z-index: 100;
		flex-shrink: 0;
		gap: var(--space-3);
	}

	/* Brand Group */
	.brand-group {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		text-decoration: none;
		color: var(--md-sys-color-on-surface);
	}
	.brand-icon {
		width: 32px;
		height: 32px;
		border-radius: var(--md-sys-shape-corner-small);
		background: linear-gradient(135deg, #6c5ce7, #a29bfe);
		display: flex;
		align-items: center;
		justify-content: center;
		color: #fff;
		flex-shrink: 0;
	}
	.brand-icon .material-symbols-rounded { font-size: 18px; }
	.brand-text { display: flex; align-items: center; gap: var(--space-2); }
	.brand-name {
		font-weight: 700;
		font-size: 0.95rem;
		letter-spacing: -0.01em;
	}

	/* Status Pill (Draft vs Published) */
	.status-pill {
		display: flex;
		align-items: center;
		gap: 5px;
		padding: 2px 8px;
		border-radius: 9999px;
		font-size: 0.72rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		user-select: none;
	}
	.status-pill.published {
		background: rgba(46, 204, 113, 0.15);
		color: #2ecc71;
		border: 1px solid rgba(46, 204, 113, 0.3);
	}
	.status-pill.draft {
		background: rgba(255, 179, 0, 0.15);
		color: #ffd54f;
		border: 1px solid rgba(255, 179, 0, 0.3);
	}
	.status-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
	}
	.status-dot.green { background: #2ecc71; box-shadow: 0 0 6px rgba(46, 204, 113, 0.6); }
	.status-dot.amber { background: #ffd54f; box-shadow: 0 0 6px rgba(255, 179, 0, 0.6); }

	/* Stories / Drafts button */
	.stories-nav-btn {
		display: flex;
		align-items: center;
		gap: 5px;
		padding: 4px 10px;
		border-radius: 9999px;
		background: var(--md-sys-color-surface-container);
		border: 1px solid var(--md-sys-color-outline-variant);
		color: var(--md-sys-color-on-surface);
		cursor: pointer;
		font-family: inherit;
		font-size: 0.8rem;
		font-weight: 600;
		transition: background 0.15s ease, border-color 0.15s ease;
	}
	.stories-nav-btn:hover {
		background: var(--md-sys-color-surface-variant);
		border-color: rgba(108, 92, 231, 0.4);
	}
	.stories-nav-btn .material-symbols-rounded { font-size: 16px; color: #a29bfe; }
	.draft-counter-badge {
		font-size: 0.68rem;
		font-weight: 700;
		background: #ffd54f;
		color: #1a1a24;
		padding: 0 5px;
		border-radius: 9999px;
		line-height: 1.3;
	}

	/* Live Editorial Stats (Medium Standard) */
	.editorial-stats {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 4px 14px;
		border-radius: 9999px;
		background: var(--md-sys-color-surface-container);
		border: 1px solid var(--md-sys-color-outline-variant);
		font-size: 0.78rem;
		color: var(--md-sys-color-on-surface-variant);
		user-select: none;
	}
	.stat-item {
		display: flex;
		align-items: baseline;
		gap: 3px;
	}
	.stat-number {
		font-weight: 700;
		color: var(--md-sys-color-on-surface);
		font-family: 'Roboto Mono', monospace;
	}
	.stat-label {
		font-size: 0.74rem;
	}
	.stat-divider {
		opacity: 0.35;
	}

	/* Actions */
	.actions {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.action-divider {
		width: 1px;
		height: 20px;
		background: var(--md-sys-color-outline-variant);
		margin: 0 2px;
	}

	.action-btn {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 6px 12px;
		border-radius: var(--shape-button);
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
		font-family: inherit;
		text-decoration: none;
		border: none;
		transition: transform 0.15s ease, background 0.15s ease, opacity 0.15s ease, box-shadow 0.15s ease;
	}
	.action-btn:active { transform: scale(0.97); }
	.action-btn .material-symbols-rounded { font-size: 17px; }

	.action-btn.icon-only {
		padding: 6px;
		width: 32px;
		height: 32px;
		justify-content: center;
		border-radius: 50%;
	}

	.action-btn.outline {
		background: var(--md-sys-color-surface-container);
		color: var(--md-sys-color-on-surface-variant);
		border: 1px solid var(--md-sys-color-outline-variant);
	}
	.action-btn.outline:hover {
		background: var(--md-sys-color-surface-variant);
		color: var(--md-sys-color-on-surface);
	}
	.action-btn.outline.active {
		background: rgba(108, 92, 231, 0.18);
		color: #a29bfe;
		border-color: rgba(108, 92, 231, 0.4);
	}

	/* Draft Button */
	.draft-btn {
		border-color: rgba(255, 179, 0, 0.35);
		color: #ffd54f;
		background: rgba(255, 179, 0, 0.08);
	}
	.draft-btn:hover {
		background: rgba(255, 179, 0, 0.18);
		color: #ffe082;
	}

	.revert-btn {
		color: var(--md-sys-color-on-surface-variant);
	}
	.revert-btn:hover {
		background: rgba(255, 179, 0, 0.12);
		color: #ffd54f;
	}

	/* Publish & Update Buttons */
	.action-btn.primary {
		background: linear-gradient(135deg, #6c5ce7 0%, #5b4ae3 100%);
		color: #ffffff;
		box-shadow: 0 2px 10px rgba(108, 92, 231, 0.4);
	}
	.action-btn.primary:hover:not(:disabled) {
		opacity: 0.94;
		box-shadow: 0 4px 16px rgba(108, 92, 231, 0.55);
	}
	.action-btn.primary:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	/* Spinner */
	.spinner {
		width: 14px;
		height: 14px;
		border: 2px solid rgba(255, 255, 255, 0.35);
		border-top-color: #fff;
		border-radius: 50%;
		animation: spin 0.7s linear infinite;
	}
	@keyframes spin {
		to { transform: rotate(360deg); }
	}

	@media (max-width: 820px) {
		.editorial-stats { display: none; }
		.btn-text { display: none; }
	}
	@media (max-width: 600px) {
		.brand-name { display: none; }
		.stories-label { display: none; }
	}
</style>
