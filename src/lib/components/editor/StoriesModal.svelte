<script lang="ts">
	interface Story {
		slug: string;
		title: string;
		date: string;
		category: string;
		published: boolean;
	}

	let {
		isOpen,
		stories = [],
		currentSlug,
		onClose
	}: {
		isOpen: boolean;
		stories: Story[];
		currentSlug: string | null;
		onClose: () => void;
	} = $props();

	let activeTab = $state<'drafts' | 'published'>('drafts');

	const drafts = $derived(stories.filter((s) => !s.published));
	const published = $derived(stories.filter((s) => s.published));

	// If there are no drafts, default to published tab
	$effect(() => {
		if (isOpen && drafts.length === 0 && published.length > 0) {
			activeTab = 'published';
		}
	});

	function handleBackdrop(e: MouseEvent) {
		if (e.target === e.currentTarget) onClose();
	}
</script>

{#if isOpen}
	<div class="stories-backdrop" onclick={handleBackdrop} role="dialog" aria-modal="true" aria-label="My Stories and Drafts">
		<div class="stories-card">
			<!-- Header -->
			<div class="stories-header">
				<div class="title-row">
					<span class="material-symbols-rounded icon-book">library_books</span>
					<h3 class="modal-title">My Stories & Drafts</h3>
				</div>
				<div class="header-actions">
					<a href="/write" class="new-story-btn" onclick={onClose}>
						<span class="material-symbols-rounded">add</span>
						<span>New Post</span>
					</a>
					<button type="button" class="close-btn" onclick={onClose} aria-label="Close dialog">
						<span class="material-symbols-rounded">close</span>
					</button>
				</div>
			</div>

			<!-- Tabs -->
			<div class="tabs-row" role="tablist">
				<button
					type="button"
					class="tab-btn"
					class:active={activeTab === 'drafts'}
					onclick={() => (activeTab = 'drafts')}
					role="tab"
					aria-selected={activeTab === 'drafts'}
				>
					<span class="tab-label">Drafts</span>
					<span class="tab-count-pill amber">{drafts.length}</span>
				</button>
				<button
					type="button"
					class="tab-btn"
					class:active={activeTab === 'published'}
					onclick={() => (activeTab = 'published')}
					role="tab"
					aria-selected={activeTab === 'published'}
				>
					<span class="tab-label">Published</span>
					<span class="tab-count-pill green">{published.length}</span>
				</button>
			</div>

			<!-- Stories List -->
			<div class="stories-body">
				{#if activeTab === 'drafts'}
					{#if drafts.length === 0}
						<div class="empty-tab">
							<span class="material-symbols-rounded empty-icon">drafts</span>
							<p class="empty-title">No drafts saved yet</p>
							<p class="empty-desc">When you write a post and choose "Save Draft", it will appear here safely for you to publish later.</p>
						</div>
					{:else}
						<div class="stories-list">
							{#each drafts as draft}
								<div class="story-item" class:current={currentSlug === draft.slug}>
									<div class="story-meta">
										<div class="title-badge-row">
											<span class="draft-badge">Draft</span>
											<h4 class="story-title">{draft.title}</h4>
										</div>
										<div class="story-sub">
											<span>{draft.category}</span>
											{#if draft.date}
												<span class="sub-bullet">•</span>
												<span>{draft.date}</span>
											{/if}
										</div>
									</div>
									<div class="story-actions">
										{#if currentSlug === draft.slug}
											<span class="current-label">Editing Now</span>
										{:else}
											<a href="/write?edit={draft.slug}" class="edit-link-btn" onclick={onClose}>
												<span class="material-symbols-rounded">edit</span>
												<span>Edit Draft</span>
											</a>
										{/if}
									</div>
								</div>
							{/each}
						</div>
					{/if}
				{:else}
					{#if published.length === 0}
						<div class="empty-tab">
							<span class="material-symbols-rounded empty-icon">public</span>
							<p class="empty-title">No published posts yet</p>
							<p class="empty-desc">Publish your first blog post to share it with readers worldwide.</p>
						</div>
					{:else}
						<div class="stories-list">
							{#each published as post}
								<div class="story-item" class:current={currentSlug === post.slug}>
									<div class="story-meta">
										<div class="title-badge-row">
											<span class="published-badge">Published</span>
											<h4 class="story-title">{post.title}</h4>
										</div>
										<div class="story-sub">
											<span>{post.category}</span>
											{#if post.date}
												<span class="sub-bullet">•</span>
												<span>{post.date}</span>
											{/if}
										</div>
									</div>
									<div class="story-actions">
										<a href="/articles/{post.slug}" target="_blank" class="view-link-btn" title="View live article">
											<span class="material-symbols-rounded">visibility</span>
										</a>
										{#if currentSlug === post.slug}
											<span class="current-label">Editing</span>
										{:else}
											<a href="/write?edit={post.slug}" class="edit-link-btn" onclick={onClose}>
												<span class="material-symbols-rounded">edit</span>
												<span>Edit</span>
											</a>
										{/if}
									</div>
								</div>
							{/each}
						</div>
					{/if}
				{/if}
			</div>
		</div>
	</div>
{/if}

<style>
	.stories-backdrop {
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

	.stories-card {
		width: 100%;
		max-width: 620px;
		max-height: 80vh;
		background: var(--md-sys-color-surface-container-high);
		border: 1px solid var(--md-sys-color-outline-variant);
		border-radius: var(--md-sys-shape-corner-extra-large);
		box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
		display: flex;
		flex-direction: column;
		overflow: hidden;
		animation: scale-up 0.22s cubic-bezier(0.16, 1, 0.3, 1);
	}

	@keyframes scale-up {
		from { opacity: 0; transform: scale(0.95); }
		to { opacity: 1; transform: scale(1); }
	}

	.stories-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 16px 20px;
		border-bottom: 1px solid var(--md-sys-color-outline-variant);
		background: var(--md-sys-color-surface-container);
	}
	.title-row {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.icon-book {
		font-size: 22px;
		color: #a29bfe;
	}
	.modal-title {
		font-size: 1.05rem;
		font-weight: 700;
		color: var(--md-sys-color-on-surface);
		margin: 0;
	}
	.header-actions {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.new-story-btn {
		display: flex;
		align-items: center;
		gap: 4px;
		padding: 5px 12px;
		border-radius: 9999px;
		background: rgba(108, 92, 231, 0.15);
		border: 1px solid rgba(108, 92, 231, 0.3);
		color: #a29bfe;
		text-decoration: none;
		font-size: 0.8rem;
		font-weight: 600;
		transition: background 0.15s ease, color 0.15s ease;
	}
	.new-story-btn:hover {
		background: #6c5ce7;
		color: #ffffff;
	}
	.new-story-btn .material-symbols-rounded { font-size: 16px; }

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

	/* Tabs */
	.tabs-row {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 10px 20px;
		border-bottom: 1px solid var(--md-sys-color-outline-variant);
		background: var(--md-sys-color-surface-container-low);
	}
	.tab-btn {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 6px 14px;
		border-radius: 9999px;
		background: transparent;
		border: 1px solid transparent;
		color: var(--md-sys-color-on-surface-variant);
		cursor: pointer;
		font-family: inherit;
		font-size: 0.85rem;
		font-weight: 600;
		transition: background 0.15s ease, color 0.15s ease;
	}
	.tab-btn:hover {
		background: var(--md-sys-color-surface-container);
		color: var(--md-sys-color-on-surface);
	}
	.tab-btn.active {
		background: var(--md-sys-color-surface-container);
		color: var(--md-sys-color-on-surface);
		border-color: var(--md-sys-color-outline-variant);
	}
	.tab-count-pill {
		font-size: 0.72rem;
		font-weight: 700;
		padding: 1px 7px;
		border-radius: 9999px;
	}
	.tab-count-pill.amber {
		background: rgba(255, 179, 0, 0.18);
		color: #ffd54f;
	}
	.tab-count-pill.green {
		background: rgba(46, 204, 113, 0.18);
		color: #2ecc71;
	}

	/* Body & List */
	.stories-body {
		padding: 12px 16px;
		overflow-y: auto;
		flex: 1;
	}
	.stories-list {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.story-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 12px 14px;
		border-radius: var(--md-sys-shape-corner-medium);
		background: var(--md-sys-color-surface-container);
		border: 1px solid var(--md-sys-color-outline-variant);
		transition: background 0.15s ease, border-color 0.15s ease;
	}
	.story-item:hover {
		background: var(--md-sys-color-surface-container-high);
		border-color: rgba(108, 92, 231, 0.35);
	}
	.story-item.current {
		border-color: #6c5ce7;
		background: rgba(108, 92, 231, 0.08);
	}

	.story-meta {
		display: flex;
		flex-direction: column;
		gap: 4px;
		overflow: hidden;
	}
	.title-badge-row {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.draft-badge {
		font-size: 0.68rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		background: rgba(255, 179, 0, 0.16);
		color: #ffd54f;
		padding: 1px 6px;
		border-radius: 4px;
		flex-shrink: 0;
	}
	.published-badge {
		font-size: 0.68rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		background: rgba(46, 204, 113, 0.16);
		color: #2ecc71;
		padding: 1px 6px;
		border-radius: 4px;
		flex-shrink: 0;
	}
	.story-title {
		font-size: 0.92rem;
		font-weight: 600;
		color: var(--md-sys-color-on-surface);
		margin: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.story-sub {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 0.75rem;
		color: var(--md-sys-color-on-surface-variant);
	}
	.sub-bullet { opacity: 0.5; }

	.story-actions {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-shrink: 0;
	}
	.current-label {
		font-size: 0.75rem;
		font-weight: 600;
		color: #a29bfe;
		padding: 4px 8px;
	}
	.edit-link-btn {
		display: flex;
		align-items: center;
		gap: 4px;
		padding: 5px 12px;
		border-radius: 9999px;
		background: var(--md-sys-color-surface-container-high);
		border: 1px solid var(--md-sys-color-outline-variant);
		color: var(--md-sys-color-on-surface);
		text-decoration: none;
		font-size: 0.78rem;
		font-weight: 600;
		transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
	}
	.edit-link-btn:hover {
		background: #6c5ce7;
		border-color: #6c5ce7;
		color: #ffffff;
	}
	.edit-link-btn .material-symbols-rounded { font-size: 15px; }

	.view-link-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		background: var(--md-sys-color-surface-container-high);
		border: 1px solid var(--md-sys-color-outline-variant);
		color: var(--md-sys-color-on-surface-variant);
		text-decoration: none;
		transition: background 0.15s ease, color 0.15s ease;
	}
	.view-link-btn:hover {
		background: var(--md-sys-color-surface-variant);
		color: #a29bfe;
	}
	.view-link-btn .material-symbols-rounded { font-size: 16px; }

	/* Empty state */
	.empty-tab {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 40px 20px;
		text-align: center;
	}
	.empty-icon {
		font-size: 40px;
		color: #a29bfe;
		margin-bottom: 10px;
		opacity: 0.7;
	}
	.empty-title {
		font-size: 0.95rem;
		font-weight: 700;
		color: var(--md-sys-color-on-surface);
		margin: 0 0 6px 0;
	}
	.empty-desc {
		font-size: 0.8rem;
		color: var(--md-sys-color-on-surface-variant);
		max-width: 380px;
		margin: 0;
		line-height: 1.5;
	}
</style>
