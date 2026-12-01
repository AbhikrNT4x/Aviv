<script lang="ts">
	import { projects, contributions } from '$lib/data/projects';
	import ProjectCard from '$lib/components/ProjectCard.svelte';
	import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
	import SFIcon from '$lib/components/SFIcon.svelte';
	import { SITE_NAME } from '$lib/config';

	let selectedLang = $state('All');
	let searchQuery = $state('');

	const languages = $derived([
		'All',
		...Array.from(new Set(projects.map((p) => p.language).filter(Boolean)))
	]);

	const filteredProjects = $derived(
		projects.filter((project) => {
			const matchesLang = selectedLang === 'All' || project.language === selectedLang;
			const q = searchQuery.trim().toLowerCase();
			const matchesSearch =
				q === '' ||
				project.name.toLowerCase().includes(q) ||
				project.description.toLowerCase().includes(q) ||
				project.topics.some((t) => t.toLowerCase().includes(q));
			return matchesLang && matchesSearch;
		})
	);

	const filteredContributions = $derived(
		contributions.filter((item) => {
			const q = searchQuery.trim().toLowerCase();
			if (q === '') return true;
			return (
				item.title.toLowerCase().includes(q) ||
				item.repo.toLowerCase().includes(q) ||
				item.description.toLowerCase().includes(q) ||
				item.tags.some((t) => t.toLowerCase().includes(q))
			);
		})
	);
</script>

<svelte:head>
	<title>Projects &amp; Contributions | {SITE_NAME}</title>
	<meta
		name="description"
		content="Open-source security contributions, Linux tools, and reverse engineering projects by {SITE_NAME}."
	/>
</svelte:head>

<main class="projects-page" id="main-content">
	<div class="container">
		<Breadcrumbs
			crumbs={[
				{ label: 'Overview', href: '/' },
				{ label: 'Projects' }
			]}
		/>

		<header class="page-header">
			<h1 class="display-small">Projects &amp; Open Source</h1>
			<p class="body-large page-subtitle">
				{contributions.length} upstream security PRs and {projects.length} security &amp; Linux engineering projects.
			</p>
		</header>

		<!-- Controls -->
		<div class="controls-row">
			<div class="filter-bar" role="group" aria-label="Filter by language">
				{#each languages as lang}
					<button
						type="button"
						class="filter-chip"
						class:active={selectedLang === lang}
						onclick={() => (selectedLang = lang)}
						aria-pressed={selectedLang === lang}
					>
						{lang}
					</button>
				{/each}
			</div>

			<div class="search-box liquid-glass">
				<SFIcon name="search" size={16} />
				<input
					type="text"
					placeholder="Filter projects or PRs..."
					bind:value={searchQuery}
					aria-label="Filter projects and contributions"
				/>
				{#if searchQuery}
					<button
						type="button"
						class="clear-btn"
						onclick={() => (searchQuery = '')}
						aria-label="Clear search"
					>
						<SFIcon name="close" size={14} />
					</button>
				{/if}
			</div>
		</div>

		<!-- Open Source Security Contributions -->
		{#if filteredContributions.length > 0}
			<section class="section-block" aria-labelledby="oss-heading">
				<div class="block-header">
					<h2 class="title-large" id="oss-heading">Open Source Security Contributions</h2>
					<span class="block-count">{filteredContributions.length} PRs</span>
				</div>

				<div class="contributions-grid">
					{#each filteredContributions as pr (pr.id)}
						<a
							href={pr.url}
							target="_blank"
							rel="noopener noreferrer"
							class="contrib-card liquid-glass"
						>
							<div class="contrib-top">
								<span class="repo-pill">
									<SFIcon name="github" size={13} />
									<span>{pr.repo}{pr.prNumber}</span>
								</span>
								<span class="contrib-date">{pr.date}</span>
							</div>

							<h3 class="contrib-title">{pr.title}</h3>
							<p class="contrib-desc">{pr.description}</p>

							<div class="contrib-bottom">
								<div class="contrib-tags">
									{#each pr.tags as tag}
										<span class="contrib-tag">{tag}</span>
									{/each}
								</div>
								<span class="pr-link">
									<span>View PR</span>
									<SFIcon name="externalLink" size={13} />
								</span>
							</div>
						</a>
					{/each}
				</div>
			</section>
		{/if}

		<!-- Security Projects -->
		<section class="section-block" aria-labelledby="sec-projects-heading">
			<div class="block-header">
				<h2 class="title-large" id="sec-projects-heading">Security &amp; Systems Projects</h2>
				<span class="block-count">{filteredProjects.length} repos</span>
			</div>

			{#if filteredProjects.length === 0}
				<div class="empty-state liquid-glass">
					<SFIcon name="code" size={40} />
					<h3 class="headline-small">No matching projects</h3>
					<p class="body-medium">Try clearing your search or selecting another language.</p>
					<button
						type="button"
						class="reset-btn"
						onclick={() => {
							selectedLang = 'All';
							searchQuery = '';
						}}
					>
						Reset filters
					</button>
				</div>
			{:else}
				<div class="projects-grid">
					{#each filteredProjects as project, i (project.name)}
						<ProjectCard {project} index={i} />
					{/each}
				</div>
			{/if}
		</section>
	</div>
</main>

<style>
	.projects-page {
		padding-top: calc(var(--nav-height) + var(--space-8));
		padding-bottom: var(--space-20);
		min-height: 80vh;
	}

	.page-header {
		margin-top: var(--space-4);
		margin-bottom: var(--space-8);
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.page-subtitle {
		color: var(--md-sys-color-on-surface-variant);
		max-width: 58ch;
	}

	.controls-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		flex-wrap: wrap;
		margin-bottom: var(--space-8);
	}

	.filter-bar {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}

	.filter-chip {
		padding: 6px 14px;
		border-radius: var(--shape-chip);
		border: 1px solid var(--glass-border);
		background: var(--md-sys-color-surface-container);
		color: var(--md-sys-color-on-surface-variant);
		font-family: var(--font-mono);
		font-size: 12px;
		font-weight: 500;
		cursor: pointer;
		transition:
			background var(--motion-duration-short3) var(--motion-easing-standard),
			color var(--motion-duration-short3) var(--motion-easing-standard),
			border-color var(--motion-duration-short3) var(--motion-easing-standard);
	}

	.filter-chip:hover {
		color: var(--md-sys-color-on-surface);
		border-color: rgba(255, 255, 255, 0.22);
	}

	.filter-chip.active {
		background: var(--md-sys-color-on-surface);
		color: var(--md-sys-color-surface);
		border-color: var(--md-sys-color-on-surface);
	}

	.search-box {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 7px 14px;
		border-radius: var(--shape-search);
		min-width: 240px;
		color: var(--md-sys-color-on-surface-variant);
	}

	.search-box input {
		border: none;
		background: transparent;
		color: var(--md-sys-color-on-surface);
		font-size: 13.5px;
		font-family: inherit;
		outline: none;
		width: 100%;
	}

	.search-box input::placeholder {
		color: var(--md-sys-color-on-surface-variant);
	}

	.clear-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		background: transparent;
		border: none;
		color: var(--md-sys-color-on-surface-variant);
		cursor: pointer;
		padding: 2px;
	}

	.section-block {
		margin-bottom: var(--space-12);
	}

	.block-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		margin-bottom: var(--space-5);
	}

	.block-count {
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--md-sys-color-on-surface-variant);
		padding: 3px 10px;
		border-radius: var(--shape-chip);
		border: 1px solid var(--glass-border);
		background: var(--md-sys-color-surface-container);
	}

	/* Contributions Grid */
	.contributions-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(440px, 100%), 1fr));
		gap: var(--space-5);
	}

	.contrib-card {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding: var(--space-5);
		text-decoration: none;
		color: inherit;
	}

	.contrib-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}

	.repo-pill {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-family: var(--font-mono);
		font-size: 12px;
		font-weight: 600;
		color: var(--tactical-emerald);
		background: rgba(34, 197, 94, 0.1);
		border: 1px solid rgba(34, 197, 94, 0.25);
		padding: 3px 10px;
		border-radius: var(--shape-chip);
	}

	.contrib-date {
		font-family: var(--font-mono);
		font-size: 11.5px;
		color: var(--md-sys-color-on-surface-variant);
	}

	.contrib-title {
		font-size: 17px;
		font-weight: 600;
		color: var(--md-sys-color-on-surface);
		line-height: 1.3;
	}

	.contrib-desc {
		font-size: 13.5px;
		line-height: 1.55;
		color: var(--md-sys-color-on-surface-variant);
	}

	.contrib-bottom {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		margin-top: auto;
		padding-top: 6px;
	}

	.contrib-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.contrib-tag {
		font-family: var(--font-mono);
		font-size: 11px;
		padding: 2px 8px;
		border-radius: 6px;
		background: var(--md-sys-color-surface-container);
		border: 1px solid var(--glass-border);
		color: var(--md-sys-color-on-surface-variant);
	}

	.pr-link {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-family: var(--font-mono);
		font-size: 11.5px;
		font-weight: 500;
		color: var(--md-sys-color-on-surface);
		flex-shrink: 0;
	}

	.projects-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
		gap: var(--space-6);
	}

	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: var(--space-3);
		padding: var(--space-16) var(--space-6);
		color: var(--md-sys-color-on-surface-variant);
	}

	.reset-btn {
		margin-top: var(--space-2);
		padding: 8px 18px;
		border-radius: var(--shape-button);
		border: 1px solid var(--glass-border);
		background: var(--md-sys-color-surface-container-high);
		color: var(--md-sys-color-on-surface);
		font-size: 13px;
		font-weight: 500;
		cursor: pointer;
	}

	@media (max-width: 640px) {
		.search-box {
			width: 100%;
		}
	}
</style>
