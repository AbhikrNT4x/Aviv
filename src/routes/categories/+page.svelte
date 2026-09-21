<script lang="ts">
	import { categories, type Category } from '$lib/data/categories';
	import { getPublishedPosts, type Post } from '$lib/data/posts';
	import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
	import SFIcon from '$lib/components/SFIcon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import { SITE_NAME } from '$lib/config';

	const allPosts = getPublishedPosts();

	let searchQuery = $state('');

	interface CategoryWithStats extends Category {
		postsCount: number;
		recentPosts: Post[];
	}

	const categoriesWithStats: CategoryWithStats[] = $derived(
		categories.map((cat) => {
			const catPosts = allPosts.filter(
				(p) => p.category.toLowerCase() === cat.slug.toLowerCase()
			);
			return {
				...cat,
				postsCount: catPosts.length,
				recentPosts: catPosts.slice(0, 3)
			};
		})
	);

	const filteredCategories = $derived(
		searchQuery.trim() === ''
			? categoriesWithStats
			: categoriesWithStats.filter(
					(c) =>
						c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
						c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
						c.slug.toLowerCase().includes(searchQuery.toLowerCase())
				)
	);
</script>

<svelte:head>
	<title>{languageStore.t.categoriesPage.title} | {SITE_NAME}</title>
	<meta name="description" content={languageStore.t.categoriesPage.description} />
</svelte:head>

<main class="categories-page" id="main-content">
	<div class="container">
		<Breadcrumbs
			crumbs={[
				{ label: languageStore.t.nav.overview, href: '/' },
				{ label: languageStore.t.nav.categories ?? 'Categories' }
			]}
		/>

		<header class="page-header">
			<div class="header-badge liquid-glass">
				<SFIcon name="categories" size={18} />
				<span>Topic Directory</span>
			</div>
			<h1 class="display-small">{languageStore.t.categoriesPage.title}</h1>
			<p class="body-large page-subtitle">
				{languageStore.t.categoriesPage.description}
			</p>
		</header>

		<!-- Stats summary -->
		<div class="stats-bar liquid-glass">
			<div class="stat-item">
				<SFIcon name="folder" size={18} />
				<span class="label-large">{categories.length} Knowledge Domains</span>
			</div>
			<div class="stat-divider" aria-hidden="true">·</div>
			<div class="stat-item">
				<SFIcon name="articles" size={18} />
				<span class="label-large">{allPosts.length} Technical Notes & Articles</span>
			</div>
		</div>

		<!-- Search / Filter bar -->
		<div class="search-bar liquid-glass">
			<SFIcon name="search" size={18} class="search-icon" />
			<input
				type="text"
				placeholder="Filter categories by topic, keyword, or architecture..."
				bind:value={searchQuery}
				aria-label="Filter categories"
			/>
			{#if searchQuery}
				<button class="clear-btn" onclick={() => (searchQuery = '')} aria-label="Clear search">
					<SFIcon name="close" size={16} />
				</button>
			{/if}
		</div>

		<!-- Categories Grid -->
		{#if filteredCategories.length === 0}
			<div class="empty-state liquid-glass">
				<SFIcon name="search" size={40} />
				<h2 class="headline-small">No categories found</h2>
				<p class="body-medium">No topics matched "{searchQuery}".</p>
				<button onclick={() => (searchQuery = '')} class="btn-outlined">Clear search</button>
			</div>
		{:else}
			<div class="categories-grid">
				{#each filteredCategories as cat, i}
					{@const transCat = languageStore.translateCategory(cat.slug, cat.name, cat.description)}
					<article
						class="category-card liquid-glass"
						style="--cat-color: {cat.color}; --cat-container: {cat.colorContainer}; --delay: {i * 40}ms;"
					>
						<div class="card-header">
							<div class="icon-avatar" style="background: {cat.colorContainer}; color: {cat.color};">
								<SFIcon name={cat.sfIcon ?? 'folder'} size={22} />
							</div>
							<div class="count-pill">
								<span>{cat.postsCount} {cat.postsCount === 1 ? 'article' : 'articles'}</span>
							</div>
						</div>

						<div class="card-body">
							<h2 class="category-name title-large">
								<a href="/articles?category={encodeURIComponent(cat.slug)}">
									{transCat.name}
								</a>
							</h2>
							<p class="category-description body-medium">
								{transCat.description}
							</p>
						</div>

						{#if cat.recentPosts.length > 0}
							<div class="recent-posts-block">
								<span class="recent-label label-small">Recent in this topic:</span>
								<ul class="recent-posts-list">
									{#each cat.recentPosts as post}
										{@const transPost = languageStore.translatePost(post.slug, post.title, post.description)}
										<li class="recent-post-item">
											<a href="/articles/{post.slug}" class="recent-post-link">
												<span class="post-bullet" style="background: {cat.color};"></span>
												<span class="recent-title">{transPost.title}</span>
											</a>
										</li>
									{/each}
								</ul>
							</div>
						{/if}

						<div class="card-footer">
							<a
								href="/articles?category={encodeURIComponent(cat.slug)}"
								class="explore-btn"
								aria-label="View all {transCat.name} articles"
							>
								<span>Explore Articles</span>
								<SFIcon name="arrowRight" size={14} />
							</a>
						</div>
					</article>
				{/each}
			</div>
		{/if}
	</div>
</main>

<style>
	.categories-page {
		padding-top: calc(var(--nav-height) + var(--space-8));
		padding-bottom: var(--space-20);
		min-height: 100vh;
	}

	.page-header {
		margin-block: var(--space-6) var(--space-6);
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.header-badge {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		padding: 6px 14px;
		border-radius: var(--md-sys-shape-corner-full);
		font-size: 13px;
		font-weight: 500;
		color: var(--md-sys-color-primary);
		width: fit-content;
		border: 1px solid var(--glass-border);
		background: var(--liquid-glass-bg);
		backdrop-filter: var(--liquid-blur);
	}

	.page-subtitle {
		color: var(--md-sys-color-on-surface-variant);
		max-width: 60ch;
	}

	/* Stats bar */
	.stats-bar {
		display: inline-flex;
		align-items: center;
		gap: var(--space-4);
		padding: 10px 20px;
		border-radius: var(--md-sys-shape-corner-full);
		border: 1px solid var(--glass-border);
		margin-bottom: var(--space-6);
		color: var(--md-sys-color-on-surface-variant);
	}

	.stat-item {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.stat-divider {
		color: var(--glass-border);
	}

	/* Search bar */
	.search-bar {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: 12px 18px;
		border-radius: 16px;
		border: 1px solid var(--glass-border);
		margin-bottom: var(--space-8);
		background: var(--liquid-glass-bg);
		backdrop-filter: var(--liquid-blur);
		transition: border-color 0.2s ease, box-shadow 0.2s ease;
	}

	.search-bar:focus-within {
		border-color: var(--apple-blue);
		box-shadow: 0 0 0 3px rgba(0, 113, 227, 0.15);
	}

	.search-bar input {
		flex: 1;
		background: transparent;
		border: none;
		outline: none;
		font-size: 15px;
		color: var(--md-sys-color-on-surface);
	}

	.search-bar input::placeholder {
		color: var(--md-sys-color-on-surface-variant);
		opacity: 0.7;
	}

	.clear-btn {
		background: transparent;
		border: none;
		color: var(--md-sys-color-on-surface-variant);
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 4px;
		border-radius: 50%;
		transition: background 0.15s ease;
	}

	.clear-btn:hover {
		background: rgba(140, 140, 145, 0.15);
	}

	/* Categories Grid */
	.categories-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
		gap: var(--space-6);
	}

	.category-card {
		display: flex;
		flex-direction: column;
		border-radius: 24px;
		border: 1px solid var(--glass-border);
		padding: var(--space-6);
		background: var(--liquid-glass-bg);
		backdrop-filter: var(--liquid-blur);
		box-shadow: var(--liquid-glass-shadow);
		transition: transform 0.22s var(--motion-easing-standard), border-color 0.22s ease, box-shadow 0.22s ease;
		animation: fadeInUp 0.4s ease forwards;
		animation-delay: var(--delay, 0ms);
	}

	.category-card:hover {
		transform: translateY(-3px);
		border-color: rgba(255, 255, 255, 0.28);
		box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);
	}

	.card-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: var(--space-4);
	}

	.icon-avatar {
		width: 48px;
		height: 48px;
		border-radius: 14px;
		display: flex;
		align-items: center;
		justify-content: center;
		border: 1px solid var(--glass-border);
		transition: transform 0.2s ease;
	}

	.category-card:hover .icon-avatar {
		transform: scale(1.05);
	}

	.count-pill {
		font-size: 12px;
		font-weight: 600;
		padding: 4px 10px;
		border-radius: var(--md-sys-shape-corner-full);
		background: rgba(140, 140, 145, 0.12);
		color: var(--md-sys-color-on-surface-variant);
		border: 1px solid var(--glass-border);
	}

	.card-body {
		flex: 1;
		margin-bottom: var(--space-4);
	}

	.category-name {
		font-size: 20px;
		font-weight: 700;
		letter-spacing: -0.015em;
		margin-bottom: var(--space-2);
	}

	.category-name a {
		color: var(--md-sys-color-on-surface);
		text-decoration: none;
		transition: color 0.15s ease;
	}

	.category-name a:hover {
		color: var(--cat-color, var(--apple-blue));
	}

	.category-description {
		color: var(--md-sys-color-on-surface-variant);
		font-size: 14px;
		line-height: 1.55;
	}

	/* Recent posts preview */
	.recent-posts-block {
		margin-top: var(--space-3);
		margin-bottom: var(--space-5);
		padding-top: var(--space-4);
		border-top: 1px solid var(--glass-border);
	}

	.recent-label {
		display: block;
		text-transform: uppercase;
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.05em;
		color: var(--md-sys-color-on-surface-variant);
		margin-bottom: 8px;
	}

	.recent-posts-list {
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.recent-post-link {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 13px;
		color: var(--md-sys-color-on-surface);
		text-decoration: none;
		transition: color 0.15s ease, transform 0.15s ease;
		overflow: hidden;
	}

	.recent-post-link:hover {
		color: var(--cat-color, var(--apple-blue));
		transform: translateX(2px);
	}

	.post-bullet {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		flex-shrink: 0;
	}

	.recent-title {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* Footer CTA */
	.card-footer {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		margin-top: auto;
	}

	.explore-btn {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 8px 14px;
		border-radius: var(--md-sys-shape-corner-full);
		font-size: 13px;
		font-weight: 600;
		color: var(--md-sys-color-on-surface);
		background: rgba(140, 140, 145, 0.1);
		border: 1px solid var(--glass-border);
		text-decoration: none;
		transition: background 0.15s ease, transform 0.15s ease, color 0.15s ease;
	}

	.explore-btn:hover {
		background: var(--md-sys-color-on-surface);
		color: var(--md-sys-color-background);
		transform: translateY(-1px);
	}

	.empty-state {
		text-align: center;
		padding: var(--space-12) var(--space-6);
		border-radius: 24px;
		border: 1px solid var(--glass-border);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-3);
		color: var(--md-sys-color-on-surface-variant);
	}

	.btn-outlined {
		margin-top: var(--space-2);
		padding: 8px 18px;
		border-radius: var(--md-sys-shape-corner-full);
		border: 1px solid var(--glass-border);
		background: rgba(140, 140, 145, 0.1);
		color: var(--md-sys-color-on-surface);
		cursor: pointer;
		font-size: 13px;
		font-weight: 500;
	}

	@keyframes fadeInUp {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@media (max-width: 640px) {
		.categories-grid {
			grid-template-columns: 1fr;
		}
		.stats-bar {
			width: 100%;
			flex-direction: column;
			align-items: flex-start;
			gap: 6px;
			border-radius: 16px;
		}
		.stat-divider {
			display: none;
		}
	}
</style>
