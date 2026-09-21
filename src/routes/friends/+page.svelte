<script lang="ts">
	import { friends } from '$lib/data/friends';
	import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
	import SFIcon from '$lib/components/SFIcon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import { SITE_NAME } from '$lib/config';

	let searchQuery = $state('');

	const filteredFriends = $derived(
		searchQuery.trim() === ''
			? friends
			: friends.filter(
					(f) =>
						f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
						f.website.toLowerCase().includes(searchQuery.toLowerCase()) ||
						(f.description && f.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
						(f.tags && f.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())))
				)
	);
</script>

<svelte:head>
	<title>Friends & Webring | {SITE_NAME}</title>
	<meta
		name="description"
		content="A curated list of friends, fellow developers, and recommended technical blogs."
	/>
</svelte:head>

<main class="friends-page" id="main-content">
	<div class="container">
		<Breadcrumbs
			crumbs={[
				{ label: languageStore.t.nav.overview, href: '/' },
				{ label: languageStore.t.nav.friends ?? 'Friends' }
			]}
		/>

		<header class="page-header">
			<div class="header-badge liquid-glass">
				<SFIcon name="friends" size={18} />
				<span>Webring & Links</span>
			</div>
			<h1 class="display-small">Friends & Websites</h1>
			<p class="body-large page-subtitle">
				A line-by-line list of blogs, portfolios, and projects by friends and fellow software
				engineers.
			</p>
		</header>

		<!-- Search / Filter bar -->
		<div class="search-bar liquid-glass">
			<SFIcon name="search" size={18} class="search-icon" />
			<input
				type="text"
				placeholder="Search friends by name, domain, or tech..."
				bind:value={searchQuery}
				aria-label="Search friends list"
			/>
			{#if searchQuery}
				<button class="clear-btn" onclick={() => (searchQuery = '')} aria-label="Clear search">
					<SFIcon name="close" size={16} />
				</button>
			{/if}
		</div>

		<!-- Friends Line-by-Line List -->
		<div class="friends-container liquid-glass">
			<div class="list-header">
				<span class="col-friend">Friend / Creator</span>
				<span class="col-desc">Description & Topics</span>
				<span class="col-website">Website Link</span>
			</div>

			{#if filteredFriends.length === 0}
				<div class="empty-state">
					<SFIcon name="search" size={32} />
					<p class="body-medium">No friends match "{searchQuery}"</p>
				</div>
			{:else}
				<div class="friends-rows">
					{#each filteredFriends as friend, i}
						<div class="friend-item" style="--delay: {i * 45}ms;">
							<div class="col-friend friend-info">
								<div class="avatar-box">
									<SFIcon name="globe" size={20} />
								</div>
								<div class="name-block">
									<span class="friend-name title-medium">{friend.name}</span>
									<span class="mobile-desc body-small">{friend.description}</span>
								</div>
							</div>

							<div class="col-desc desc-block">
								{#if friend.description}
									<p class="body-medium friend-description">{friend.description}</p>
								{/if}
								{#if friend.tags}
									<div class="tags-row">
										{#each friend.tags as tag}
											<span class="tag-pill">{tag}</span>
										{/each}
									</div>
								{/if}
							</div>

							<div class="col-website website-block">
								<a
									href={friend.website}
									target="_blank"
									rel="noopener noreferrer"
									class="visit-btn"
									aria-label="Visit {friend.name}'s website at {friend.website}"
								>
									<span class="domain-text">{friend.website.replace(/^https?:\/\//, '')}</span>
									<SFIcon name="externalLink" size={14} />
								</a>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</main>

<style>
	.friends-page {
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

	.header-badge {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		padding: 6px 14px;
		border-radius: var(--md-sys-shape-corner-full);
		font-size: 13px;
		font-weight: 500;
		width: fit-content;
		color: var(--md-sys-color-primary);
	}

	.page-subtitle {
		color: var(--md-sys-color-on-surface-variant);
		max-width: 680px;
	}

	/* Search bar */
	.search-bar {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-5);
		border-radius: 18px;
		margin-bottom: var(--space-8);
		background: var(--liquid-glass-bg);
		backdrop-filter: var(--liquid-blur);
		border: 1px solid var(--glass-border);
	}

	.search-bar input {
		flex: 1;
		background: transparent;
		border: none;
		outline: none;
		font-family: var(--font-body);
		font-size: 15px;
		color: var(--md-sys-color-on-surface);
	}

	.clear-btn {
		background: transparent;
		border: none;
		cursor: pointer;
		color: var(--md-sys-color-on-surface-variant);
		display: flex;
		align-items: center;
		padding: 4px;
	}

	/* Friends container & table layout */
	.friends-container {
		border-radius: 24px;
		border: 1px solid var(--glass-border);
		background: var(--liquid-glass-bg);
		backdrop-filter: var(--liquid-blur);
		-webkit-backdrop-filter: var(--liquid-blur);
		box-shadow: var(--liquid-glass-shadow);
		overflow: hidden;
	}

	.list-header {
		display: grid;
		grid-template-columns: 240px 1fr 220px;
		gap: var(--space-4);
		padding: var(--space-4) var(--space-6);
		background: rgba(140, 140, 145, 0.08);
		border-bottom: 1px solid var(--glass-border);
		font-size: 12px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--md-sys-color-on-surface-variant);
	}

	.friends-rows {
		display: flex;
		flex-direction: column;
	}

	.friend-item {
		display: grid;
		grid-template-columns: 240px 1fr 220px;
		gap: var(--space-4);
		align-items: center;
		padding: var(--space-5) var(--space-6);
		border-bottom: 1px solid var(--glass-border);
		transition: background 0.2s ease;
	}

	.friend-item:last-child {
		border-bottom: none;
	}

	.friend-item:hover {
		background: rgba(140, 140, 145, 0.12);
	}

	.friend-info {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	.avatar-box {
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

	.name-block {
		display: flex;
		flex-direction: column;
	}

	.friend-name {
		font-weight: 600;
		font-size: 16px;
		color: var(--md-sys-color-on-surface);
	}

	.mobile-desc {
		display: none;
		color: var(--md-sys-color-on-surface-variant);
		margin-top: 2px;
	}

	.desc-block {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.friend-description {
		color: var(--md-sys-color-on-surface-variant);
		line-height: 1.4;
	}

	.tags-row {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.tag-pill {
		font-size: 11px;
		padding: 2px 8px;
		border-radius: 10px;
		background: rgba(140, 140, 145, 0.14);
		color: var(--md-sys-color-on-surface-variant);
	}

	.website-block {
		display: flex;
		justify-content: flex-end;
	}

	.visit-btn {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 8px 16px;
		border-radius: var(--md-sys-shape-corner-full);
		background: rgba(140, 140, 145, 0.14);
		border: 1px solid var(--glass-border);
		color: var(--md-sys-color-on-surface);
		font-size: 13px;
		font-weight: 500;
		text-decoration: none;
		transition: all 0.2s ease;
	}

	.visit-btn:hover {
		background: var(--md-sys-color-on-surface);
		color: var(--md-sys-color-background);
		transform: translateY(-1px);
		box-shadow: 0 4px 14px rgba(0, 0, 0, 0.15);
	}

	.domain-text {
		font-family: var(--font-mono);
		font-size: 12px;
	}

	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: var(--space-16);
		gap: var(--space-3);
		color: var(--md-sys-color-on-surface-variant);
	}

	@media (max-width: 860px) {
		.list-header {
			display: none;
		}

		.friend-item {
			grid-template-columns: 1fr;
			gap: var(--space-3);
			align-items: flex-start;
		}

		.mobile-desc {
			display: block;
		}

		.desc-block {
			display: none;
		}

		.website-block {
			justify-content: flex-start;
			width: 100%;
			margin-top: 4px;
		}

		.visit-btn {
			width: 100%;
			justify-content: center;
		}
	}
</style>
