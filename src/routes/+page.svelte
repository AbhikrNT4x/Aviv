<script lang="ts">
	import Hero from '$lib/components/Hero.svelte';
	import ArticleCard from '$lib/components/ArticleCard.svelte';
	import ProjectCard from '$lib/components/ProjectCard.svelte';
	import SFIcon from '$lib/components/SFIcon.svelte';
	import { getPublishedPosts } from '$lib/data/posts';
	import { getFeaturedProjects, contributions } from '$lib/data/projects';
	import { friends } from '$lib/data/friends';
	import { goto } from '$app/navigation';
	import { SITE_NAME } from '$lib/config';

	const posts = getPublishedPosts();
	const latestPosts = posts.slice(0, 6);
	const featuredProjects = getFeaturedProjects();

	function handleCategoryClick(slug: string) {
		goto(`/articles?category=${slug}`);
	}
</script>

<svelte:head>
	<title>{SITE_NAME} | Cybersecurity & Security Research</title>
	<meta
		name="description"
		content="Technical notes on cybersecurity, security research, Windows internals, Android security, Linux systems, and AI models by {SITE_NAME}."
	/>
	<meta property="og:title" content="{SITE_NAME} | Cybersecurity & Security Research" />
	<meta
		property="og:description"
		content="Technical notes on cybersecurity, security research, Windows internals, Android security, Linux systems, and AI models by {SITE_NAME}."
	/>
	<meta property="og:type" content="website" />
</svelte:head>

<!-- Hero -->
<Hero />

<!-- Latest Articles -->
<section class="section" id="articles" aria-labelledby="articles-heading">
	<div class="container">
		<div class="section-header">
			<div class="section-label">
				<SFIcon name="articles" size={14} />
				<span class="label-medium">Latest Posts</span>
			</div>
			<h2 class="headline-medium" id="articles-heading">Recent Writeups</h2>
			<p class="body-large section-desc">
				Notes from my terminal: kernel internals, security bugs, Linux setups, and code.
			</p>
		</div>

		<div class="articles-grid">
			{#each latestPosts as post, i}
				<ArticleCard {post} index={i} />
			{/each}
		</div>

		<div class="section-cta">
			<a href="/articles" class="btn-outlined-primary">
				<span>View All Articles</span>
				<SFIcon name="arrowRight" size={15} />
			</a>
		</div>
	</div>
</section>

<!-- Featured Projects -->
<section class="section" id="projects" aria-labelledby="projects-heading">
	<div class="container">
		<div class="section-header">
			<div class="section-label">
				<SFIcon name="code" size={14} />
				<span class="label-medium">Open Source</span>
			</div>
			<h2 class="headline-medium" id="projects-heading">Featured Projects</h2>
			<p class="body-large section-desc">
				Security tools, Linux setups, and open-source code I have built or maintain.
			</p>
		</div>

		<div class="projects-grid">
			{#each featuredProjects as project, i (project.name)}
				<ProjectCard {project} index={i} />
			{/each}
		</div>

		<div class="oss-strip">
			<div class="oss-strip-header">
				<span class="oss-strip-label">Upstream Security PRs</span>
				<a href="/projects" class="oss-strip-link">All {contributions.length} contributions →</a>
			</div>
			<div class="oss-mini-grid">
				{#each contributions as pr (pr.id)}
					<a href={pr.url} target="_blank" rel="noopener noreferrer" class="oss-mini-card liquid-glass">
						<div class="oss-mini-top">
							<span class="oss-repo">{pr.repo}{pr.prNumber}</span>
							<span class="oss-date">{pr.date}</span>
						</div>
						<p class="oss-title">{pr.title}</p>
					</a>
				{/each}
			</div>
		</div>

		<div class="section-cta">
			<a href="/projects" class="btn-outlined-primary">
				<span>View All Projects &amp; Contributions</span>
				<SFIcon name="arrowRight" size={15} />
			</a>
		</div>
	</div>
</section>

<!-- Friends (hidden from UI for now — uncomment to re-enable)
<section class="section friends-section" id="friends" aria-labelledby="friends-heading">
	<div class="container">
		<div class="section-header">
			<div class="section-label">
				<SFIcon name="friends" size={14} />
				<span class="label-medium">Webring</span>
			</div>
			<h2 class="headline-medium" id="friends-heading">Friends &amp; Cool Sites</h2>
			<p class="body-large section-desc">
				Blogs and projects from other devs and security folks I follow.
			</p>
		</div>

		<div class="friends-list liquid-glass">
			{#each friends as friend, i}
				<div class="friend-row" style="--delay: {i * 50}ms;">
					<div class="friend-main">
						<div class="friend-avatar">
							<SFIcon name="globe" size={18} />
						</div>
						<div class="friend-details">
							<h3 class="friend-name title-medium">{friend.name}</h3>
							{#if friend.description}
								<p class="friend-desc body-small">{friend.description}</p>
							{/if}
						</div>
					</div>
					<div class="friend-actions">
						{#if friend.tags}
							<div class="friend-tags">
								{#each friend.tags as tag}
									<span class="friend-tag">{tag}</span>
								{/each}
							</div>
						{/if}
						<a
							href={friend.website}
							target="_blank"
							rel="noopener noreferrer"
							class="friend-link-btn"
							aria-label="Visit {friend.name}'s website"
						>
							<span>{friend.website.replace('https://', '')}</span>
							<SFIcon name="externalLink" size={14} />
						</a>
					</div>
				</div>
			{/each}
		</div>

		<div class="section-cta">
			<a href="/friends" class="btn-outlined-primary">
				<span>View All Friends & Webring</span>
				<SFIcon name="arrowRight" size={15} />
			</a>
		</div>
	</div>
</section>
-->


<style>
	/* Section header pattern */
	.section-header {
		margin-bottom: var(--space-10);
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.section-label {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		color: var(--md-sys-color-on-surface-variant);
		font-weight: 600;
		font-size: 11px;
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}

	.section-desc {
		color: var(--md-sys-color-on-surface-variant);
		max-width: 56ch;
		font-size: 16px;
	}

	.section-cta {
		margin-top: var(--space-10);
		display: flex;
		justify-content: center;
	}

	.btn-outlined-primary {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 11px 22px;
		border-radius: var(--md-sys-shape-corner-full);
		border: 1px solid var(--glass-border);
		background: rgba(140, 140, 145, 0.08);
		color: var(--md-sys-color-on-surface);
		font-size: 14px;
		font-weight: 500;
		letter-spacing: -0.01em;
		text-decoration: none;
		transition:
			background var(--motion-duration-short4) var(--motion-easing-standard),
			transform var(--motion-duration-short4) var(--motion-easing-standard),
			border-color var(--motion-duration-short4) var(--motion-easing-standard);
	}

	.btn-outlined-primary:hover {
		background: rgba(140, 140, 145, 0.16);
		color: var(--md-sys-color-on-surface);
		border-color: rgba(0, 113, 227, 0.3);
		transform: translateY(-1px);
	}

	/* Articles grid */
	.articles-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
		gap: var(--space-6);
	}

	@media (max-width: 480px) {
		.articles-grid {
			grid-template-columns: 1fr;
		}
	}

	/* Friends section styles */
	.friends-list {
		display: flex;
		flex-direction: column;
		border-radius: 24px;
		overflow: hidden;
		border: 1px solid var(--glass-border);
		background: var(--liquid-glass-bg);
		backdrop-filter: var(--liquid-blur);
		-webkit-backdrop-filter: var(--liquid-blur);
		box-shadow: var(--liquid-glass-shadow);
	}

	.friend-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--space-5) var(--space-6);
		border-bottom: 1px solid var(--glass-border);
		transition: background 0.2s ease;
		gap: var(--space-4);
	}

	.friend-row:last-child {
		border-bottom: none;
	}

	.friend-row:hover {
		background: rgba(140, 140, 145, 0.12);
	}

	.friend-main {
		display: flex;
		align-items: center;
		gap: var(--space-4);
	}

	.friend-avatar {
		width: 44px;
		height: 44px;
		border-radius: 12px;
		background: rgba(140, 140, 145, 0.15);
		border: 1px solid var(--glass-border);
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--md-sys-color-primary);
		flex-shrink: 0;
	}

	.friend-details {
		display: flex;
		flex-direction: column;
	}

	.friend-name {
		font-weight: 600;
		font-size: 16px;
		color: var(--md-sys-color-on-surface);
	}

	.friend-desc {
		color: var(--md-sys-color-on-surface-variant);
		margin-top: 2px;
	}

	.friend-actions {
		display: flex;
		align-items: center;
		gap: var(--space-4);
	}

	.friend-tags {
		display: flex;
		gap: 6px;
	}

	.friend-tag {
		font-size: 11px;
		padding: 2px 8px;
		border-radius: 12px;
		background: rgba(140, 140, 145, 0.15);
		color: var(--md-sys-color-on-surface-variant);
	}

	.friend-link-btn {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 8px 16px;
		border-radius: var(--md-sys-shape-corner-full);
		background: rgba(140, 140, 145, 0.15);
		border: 1px solid var(--glass-border);
		color: var(--md-sys-color-on-surface);
		font-size: 13px;
		font-weight: 500;
		text-decoration: none;
		transition: all 0.2s ease;
	}

	.friend-link-btn:hover {
		background: var(--md-sys-color-on-surface);
		color: var(--md-sys-color-background);
		transform: translateY(-1px);
	}

	@media (max-width: 640px) {
		.friend-row {
			flex-direction: column;
			align-items: flex-start;
		}
		.friend-actions {
			width: 100%;
			justify-content: space-between;
		}
		.friend-tags {
			display: none;
		}
	}

	.projects-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
		gap: var(--space-6);
	}

	.oss-strip {
		margin-top: var(--space-8);
	}

	.oss-strip-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: var(--space-4);
	}

	.oss-strip-label {
		font-family: var(--font-mono);
		font-size: 12px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--md-sys-color-on-surface-variant);
	}

	.oss-strip-link {
		font-size: 13px;
		font-weight: 500;
		color: var(--tactical-amber);
	}

	.oss-mini-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(260px, 100%), 1fr));
		gap: var(--space-4);
	}

	.oss-mini-card {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 14px 16px;
		text-decoration: none;
		color: inherit;
	}

	.oss-mini-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}

	.oss-repo {
		font-family: var(--font-mono);
		font-size: 11.5px;
		font-weight: 600;
		color: var(--tactical-emerald);
	}

	.oss-date {
		font-family: var(--font-mono);
		font-size: 11px;
		color: var(--md-sys-color-on-surface-variant);
	}

	.oss-title {
		font-size: 14px;
		font-weight: 500;
		color: var(--md-sys-color-on-surface);
		line-height: 1.35;
	}
</style>
