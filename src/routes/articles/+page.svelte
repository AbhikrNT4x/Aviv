<script lang="ts">
	import ArticleCard from '$lib/components/ArticleCard.svelte';
	import CategoryChip from '$lib/components/CategoryChip.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
	import SFIcon from '$lib/components/SFIcon.svelte';
	import { getPublishedPosts } from '$lib/data/posts';
	import { categories } from '$lib/data/categories';
	import { languageStore } from '$lib/stores/language.svelte';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { SITE_NAME } from '$lib/config';

	const allPosts = getPublishedPosts();

	let selectedCategory = $state('');
	let selectedTag = $state('');
	let currentPage = $state(1);
	const POSTS_PER_PAGE = 6;

	// Sync from URL search params
	$effect(() => {
		const cat = $page.url.searchParams.get('category') ?? '';
		const tag = $page.url.searchParams.get('tag') ?? '';
		const p = parseInt($page.url.searchParams.get('page') ?? '1') || 1;
		selectedCategory = cat;
		selectedTag = tag;
		currentPage = p;
	});

	const filteredPosts = $derived.by(() => {
		let list = allPosts;
		if (selectedCategory) {
			list = list.filter((p) => p.category.toLowerCase() === selectedCategory.toLowerCase());
		}
		if (selectedTag) {
			list = list.filter((p) => p.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase()));
		}
		return list;
	});

	const totalPages = $derived(Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE)));
	const paginatedPosts = $derived(
		filteredPosts.slice((currentPage - 1) * POSTS_PER_PAGE, currentPage * POSTS_PER_PAGE)
	);

	function selectCategory(slug: string) {
		const next = selectedCategory.toLowerCase() === slug.toLowerCase() ? '' : slug;
		const params = new URLSearchParams($page.url.searchParams);
		if (next) params.set('category', next);
		else params.delete('category');
		params.delete('page');
		const qs = params.toString();
		goto(qs ? `/articles?${qs}` : '/articles', { replaceState: true });
	}

	function clearTag() {
		const params = new URLSearchParams($page.url.searchParams);
		params.delete('tag');
		params.delete('page');
		const qs = params.toString();
		goto(qs ? `/articles?${qs}` : '/articles', { replaceState: true });
	}

	function clearAllFilters() {
		goto('/articles', { replaceState: true });
	}

	function handlePageChange(p: number) {
		const params = new URLSearchParams($page.url.searchParams);
		params.set('page', String(p));
		goto(`/articles?${params}`, { replaceState: true });
	}
</script>

<svelte:head>
	<title>{languageStore.t.articlesPage.title} | {SITE_NAME}</title>
	<meta name="description" content={languageStore.t.articlesPage.description} />
</svelte:head>

<main class="articles-page" id="main-content">
	<div class="container">
		<Breadcrumbs
			crumbs={[
				{ label: languageStore.t.nav.overview, href: '/' },
				{ label: languageStore.t.nav.articles }
			]}
		/>

		<header class="page-header">
			<h1 class="display-small">{languageStore.t.articlesPage.title}</h1>
			<p class="body-large page-subtitle">
				{filteredPosts.length} of {allPosts.length}
				{languageStore.t.articlesPage.description}
			</p>
		</header>

		<!-- Category filter chips -->
		<div class="filter-bar" role="group" aria-label="Filter by category">
			<button
				class="filter-all"
				class:active={!selectedCategory}
				onclick={() => selectCategory('')}
				aria-pressed={!selectedCategory}
			>
				{languageStore.t.articlesPage.allCategories}
			</button>
			{#each categories as category}
				<CategoryChip
					{category}
					active={selectedCategory.toLowerCase() === category.slug.toLowerCase()}
					onclick={selectCategory}
				/>
			{/each}
		</div>

		<!-- Active filter indicator -->
		{#if selectedCategory || selectedTag}
			<div class="active-filters liquid-glass">
				<span class="active-label">Active filters:</span>
				{#if selectedCategory}
					<span class="filter-badge">
						<SFIcon name="folder" size={13} />
						<span>{selectedCategory}</span>
						<button
							type="button"
							class="badge-close-btn"
							onclick={() => selectCategory('')}
							aria-label="Remove category filter"
						>
							<SFIcon name="close" size={11} />
						</button>
					</span>
				{/if}
				{#if selectedTag}
					<span class="filter-badge tag-badge">
						<SFIcon name="articles" size={13} />
						<span>#{selectedTag}</span>
						<button
							type="button"
							class="badge-close-btn"
							onclick={clearTag}
							aria-label="Remove tag filter"
						>
							<SFIcon name="close" size={11} />
						</button>
					</span>
				{/if}
				<button type="button" class="reset-filters-btn" onclick={clearAllFilters}>
					Clear all
				</button>
			</div>
		{/if}

		<!-- Posts grid -->
		{#if paginatedPosts.length > 0}
			<div class="posts-grid">
				{#each paginatedPosts as post, i}
					<ArticleCard {post} index={(currentPage - 1) * POSTS_PER_PAGE + i} />
				{/each}
			</div>
		{:else}
			<div class="empty-state liquid-glass">
				<SFIcon name="search" size={48} />
				<h2 class="headline-small">No posts found</h2>
				<p class="body-large">
					No articles match {selectedTag ? `tag #${selectedTag}` : ''}
					{selectedCategory && selectedTag ? ' and ' : ''}
					{selectedCategory ? `category "${selectedCategory}"` : ''}.
				</p>
				<button class="btn-outlined-primary" onclick={clearAllFilters}>
					Clear all filters
				</button>
			</div>
		{/if}

		{#if totalPages > 1}
			<Pagination {currentPage} {totalPages} onPageChange={handlePageChange} />
		{/if}
	</div>
</main>

<style>
	.articles-page {
		padding-top: calc(var(--nav-height) + var(--space-8));
		padding-bottom: var(--space-20);
		min-height: 100vh;
	}

	.page-header {
		margin-block: var(--space-6) var(--space-8);
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.page-subtitle {
		color: var(--md-sys-color-on-surface-variant);
		max-width: 56ch;
	}

	.filter-bar {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-bottom: var(--space-8);
		align-items: center;
	}

	.filter-all {
		display: inline-flex;
		align-items: center;
		padding: 8px 18px;
		border-radius: var(--md-sys-shape-corner-full);
		border: 1px solid var(--liquid-glass-border);
		background: var(--liquid-glass-bg);
		backdrop-filter: var(--liquid-blur);
		-webkit-backdrop-filter: var(--liquid-blur);
		box-shadow: var(--liquid-glass-shadow);
		color: var(--md-sys-color-on-surface-variant);
		font-family: var(--font-body);
		font-size: 13px;
		font-weight: 500;
		letter-spacing: -0.01em;
		cursor: pointer;
		transition:
			background var(--motion-duration-short4) var(--motion-easing-standard),
			color var(--motion-duration-short4) var(--motion-easing-standard),
			border-color var(--motion-duration-short4) var(--motion-easing-standard);
	}

	.filter-all:hover {
		background: rgba(140, 140, 145, 0.16);
		color: var(--md-sys-color-on-surface);
	}

	.filter-all.active {
		background: rgba(140, 140, 145, 0.22);
		border-color: rgba(140, 140, 145, 0.35);
		color: var(--md-sys-color-on-surface);
		font-weight: 600;
	}

	.posts-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
		gap: var(--space-6);
	}

	@media (max-width: 480px) {
		.posts-grid {
			grid-template-columns: 1fr;
		}
	}

	/* Active filter pill bar */
	.active-filters {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
		padding: 10px 16px;
		border-radius: var(--md-sys-shape-corner-full);
		border: 1px solid var(--glass-border);
		margin-bottom: var(--space-6);
		width: fit-content;
	}

	.active-label {
		font-size: 12px;
		font-weight: 500;
		color: var(--md-sys-color-on-surface-variant);
	}

	.filter-badge {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 4px 10px;
		border-radius: var(--md-sys-shape-corner-full);
		background: rgba(0, 113, 227, 0.12);
		color: var(--apple-blue);
		font-size: 12px;
		font-weight: 600;
		border: 1px solid rgba(0, 113, 227, 0.25);
	}

	.tag-badge {
		background: rgba(140, 140, 145, 0.15);
		color: var(--md-sys-color-on-surface);
		border-color: var(--glass-border);
	}

	.badge-close-btn {
		background: transparent;
		border: none;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2px;
		border-radius: 50%;
		color: inherit;
		opacity: 0.7;
		transition: opacity 0.15s ease;
	}

	.badge-close-btn:hover {
		opacity: 1;
	}

	.reset-filters-btn {
		background: transparent;
		border: none;
		font-size: 12px;
		font-weight: 500;
		color: var(--md-sys-color-on-surface-variant);
		text-decoration: underline;
		cursor: pointer;
		margin-left: 4px;
	}

	.reset-filters-btn:hover {
		color: var(--md-sys-color-on-surface);
	}

	.empty-state {
		text-align: center;
		padding: var(--space-16) var(--space-6);
		border-radius: 24px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-4);
		color: var(--md-sys-color-on-surface-variant);
	}

	.btn-outlined-primary {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		padding: 12px 24px;
		border-radius: var(--shape-button);
		border: 1.5px solid var(--md-sys-color-primary);
		color: var(--md-sys-color-primary);
		font-size: 14px;
		font-weight: 600;
		cursor: pointer;
		background: transparent;
		font-family: var(--font-body);
		text-decoration: none;
		transition: background var(--motion-duration-short4) var(--motion-easing-standard);
	}

	.btn-outlined-primary:hover {
		background: var(--md-sys-color-primary-container);
		color: var(--md-sys-color-on-primary-container);
	}
</style>
