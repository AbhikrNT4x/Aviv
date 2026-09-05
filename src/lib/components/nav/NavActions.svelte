<script lang="ts">
	import { searchStore } from '$lib/stores/search.svelte';
	import ThemeToggle from '../ThemeToggle.svelte';
	import LanguageToggle from '../LanguageToggle.svelte';
	import SFIcon from '../SFIcon.svelte';
	import { page } from '$app/stores';
	import { onMount } from 'svelte';
	import { createSupabaseBrowserClient } from '$lib/supabase';
	import { SITE_GITHUB, SITE_YOUTUBE } from '$lib/config';

	interface Props {
		onMenuClick: () => void;
	}

	let { onMenuClick }: Props = $props();

	// Client-side session fallback (for edge-cached responses)
	let clientUser = $state<any>(null);

	// Read auth state from client session OR page data
	const user = $derived(clientUser ?? $page.data.user);
	const isLoggedIn = $derived(!!user);

	// Profile dropdown
	let profileOpen = $state(false);

	function toggleProfile() {
		profileOpen = !profileOpen;
	}

	function closeProfile() {
		profileOpen = false;
	}

	// Get user initials or first letter for avatar
	const userInitial = $derived(
		user?.email ? user.email[0].toUpperCase() : 'A'
	);

	onMount(() => {
		try {
			const supabase = createSupabaseBrowserClient();
			supabase.auth.getSession().then(({ data: { session } }) => {
				if (session?.user) {
					clientUser = session.user;
				}
			});
			const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
				clientUser = session?.user ?? null;
			});
			return () => subscription.unsubscribe();
		} catch {
			// Non-fatal
		}
	});
</script>

<svelte:window onclick={(e) => {
	if (!(e.target as Element).closest('.profile-wrap')) profileOpen = false;
}} />

<div class="nav-island nav-island--actions">
	<!-- Search trigger -->
	<button
		class="search-trigger"
		onclick={() => searchStore.open()}
		aria-label="Search (⌘K)"
		title="Search (⌘K)"
	>
		<SFIcon name="search" size={15} />
		<span class="search-placeholder">Search</span>
		<span class="cmd-shortcut">⌘ K</span>
	</button>

	<div class="action-divider"></div>

	<ThemeToggle />

	{#if isLoggedIn}
		<!-- Write blog button -->
		<a
			href="/write"
			data-sveltekit-reload
			class="write-btn"
			title="Write a blog post"
			aria-label="Write a blog post"
		>
			<span class="material-symbols-rounded" aria-hidden="true">edit_note</span>
			<span class="write-label">Write</span>
		</a>

		<!-- Profile avatar with dropdown -->
		<div class="profile-wrap">
			<button
				id="profile-btn"
				class="avatar-btn"
				onclick={toggleProfile}
				aria-label="Profile menu"
				aria-expanded={profileOpen}
				aria-haspopup="true"
			>
				<span class="avatar-initial">{userInitial}</span>
			</button>

			{#if profileOpen}
				<div class="profile-dropdown" role="menu">
					<div class="profile-info">
						<div class="avatar-lg">
							<span>{userInitial}</span>
						</div>
						<div class="profile-email">{user?.email}</div>
						<div class="profile-stats-pill">
							<span class="stat-count-text">
								<span class="material-symbols-rounded">article</span>
								{$page.data.postStats?.total ?? 0} {($page.data.postStats?.total ?? 0) === 1 ? 'blog' : 'blogs'} written
							</span>
							{#if ($page.data.postStats?.drafts ?? 0) > 0}
								<span class="stat-draft-tag">
									{$page.data.postStats?.drafts} draft{($page.data.postStats?.drafts ?? 0) === 1 ? '' : 's'}
								</span>
							{/if}
						</div>
					</div>
					<hr class="dropdown-divider" />
					<a href="/write" class="dropdown-item" role="menuitem" onclick={closeProfile}>
						<span class="material-symbols-rounded" aria-hidden="true">edit_note</span>
						Write New Post
					</a>
					<a href="/articles" class="dropdown-item" role="menuitem" onclick={closeProfile}>
						<span class="material-symbols-rounded" aria-hidden="true">library_books</span>
						View All Blogs ({$page.data.postStats?.published ?? 0})
					</a>
					<hr class="dropdown-divider" />
					<form method="POST" action="/write/logout">
						<button type="submit" class="dropdown-item danger" role="menuitem">
							<span class="material-symbols-rounded" aria-hidden="true">logout</span>
							Sign Out
						</button>
					</form>
				</div>
			{/if}
		</div>
	{:else}
		{#if $page.data.devMode}
			<!-- Sign in button - only visible in dev mode (PRIVATE_DEV_MODE=true) -->
			<a
				href="/write/login"
				data-sveltekit-reload
				class="signin-btn"
				title="Sign in to write"
				aria-label="Sign in"
			>
				<span class="material-symbols-rounded" aria-hidden="true">login</span>
				<span class="signin-label">Sign in</span>
			</a>
		{:else}
			<!-- Production: show language selector + GitHub link instead of Sign In -->
			<LanguageToggle />
			<a
				href={SITE_GITHUB}
				target="_blank"
				rel="noopener noreferrer"
				class="github-btn icon-btn"
				aria-label="GitHub profile"
				title="GitHub"
			>
				<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
					<path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844a9.59 9.59 0 012.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
				</svg>
			</a>
			<a
				href={SITE_YOUTUBE}
				target="_blank"
				rel="noopener noreferrer"
				class="youtube-btn icon-btn"
				aria-label="YouTube channel"
				title="YouTube"
			>
				<SFIcon name="youtube" size={17} />
			</a>
		{/if}
	{/if}

	<!-- Mobile menu button -->
	<button class="icon-btn menu-btn" onclick={onMenuClick} aria-label="Open navigation menu">
		<SFIcon name="menu" size={22} />
	</button>
</div>

<style>
	.nav-island {
		display: flex;
		align-items: center;
		gap: 6px;
		height: 44px;
		padding: 4px 8px;
		border-radius: var(--md-sys-shape-corner-full);
		background: var(--liquid-glass-bg);
		backdrop-filter: var(--liquid-blur);
		-webkit-backdrop-filter: var(--liquid-blur);
		border: 1px solid var(--liquid-glass-border);
		box-shadow: var(--liquid-glass-shadow);
		transition:
			transform 0.25s var(--motion-easing-standard),
			box-shadow 0.25s var(--motion-easing-standard),
			border-color 0.25s var(--motion-easing-standard);
		pointer-events: auto;
	}

	.nav-island:hover {
		border-color: rgba(255, 255, 255, 0.3);
	}

	.action-divider {
		width: 1px;
		height: 18px;
		background: var(--liquid-glass-border);
		margin-inline: 2px;
	}

	/* Search trigger */
	.search-trigger {
		display: flex;
		align-items: center;
		gap: 8px;
		height: 34px;
		width: 175px;
		padding-inline: 10px;
		border-radius: var(--md-sys-shape-corner-full);
		border: 1px solid transparent;
		background: transparent;
		color: var(--md-sys-color-on-surface-variant);
		cursor: pointer;
		transition:
			width 0.25s var(--motion-easing-standard),
			background 0.2s ease,
			color 0.2s ease;
	}
	.search-trigger:hover {
		background: rgba(140, 140, 145, 0.12);
		color: var(--md-sys-color-on-surface);
	}
	.search-trigger:hover .cmd-shortcut { opacity: 0.9; color: var(--md-sys-color-on-surface); }
	.search-placeholder {
		font-size: 13px;
		font-weight: 400;
		color: var(--md-sys-color-on-surface-variant);
		flex: 1;
		text-align: left;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		letter-spacing: -0.01em;
	}
	.cmd-shortcut {
		font-size: 12px;
		font-weight: 400;
		font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif;
		color: var(--md-sys-color-on-surface-variant);
		opacity: 0.65;
		letter-spacing: 0.05em;
		transition: opacity 0.2s ease, color 0.2s ease;
	}

	/* Icon btn base */
	.icon-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 34px;
		height: 34px;
		border-radius: 50%;
		border: 1px solid transparent;
		background: transparent;
		color: var(--md-sys-color-on-surface-variant);
		cursor: pointer;
		transition:
			background var(--motion-duration-short4) var(--motion-easing-standard),
			color var(--motion-duration-short4) var(--motion-easing-standard),
			transform 0.15s ease;
		text-decoration: none;
	}
	.icon-btn:hover {
		background: rgba(140, 140, 145, 0.14);
		color: var(--md-sys-color-on-surface);
		transform: scale(1.05);
	}

	/* Write button */
	.write-btn {
		display: flex;
		align-items: center;
		gap: 5px;
		padding: 5px 12px 5px 8px;
		border-radius: var(--md-sys-shape-corner-full);
		background: linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%);
		color: #fff;
		text-decoration: none;
		font-size: 13px;
		font-weight: 600;
		font-family: inherit;
		transition: opacity 0.2s ease, transform 0.15s ease, box-shadow 0.2s ease;
		box-shadow: 0 2px 8px rgba(108, 92, 231, 0.35);
		white-space: nowrap;
	}
	.write-btn:hover {
		opacity: 0.9;
		transform: translateY(-1px);
		box-shadow: 0 4px 16px rgba(108, 92, 231, 0.45);
	}
	.write-btn .material-symbols-rounded { font-size: 16px; }

	/* Profile avatar */
	.profile-wrap { position: relative; }

	.avatar-btn {
		width: 34px;
		height: 34px;
		border-radius: 50%;
		border: 2px solid rgba(108, 92, 231, 0.5);
		background: linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%);
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: border-color 0.2s ease, transform 0.15s ease;
		padding: 0;
	}
	.avatar-btn:hover { border-color: #6c5ce7; transform: scale(1.06); }
	.avatar-initial {
		color: #fff;
		font-size: 14px;
		font-weight: 700;
		line-height: 1;
		font-family: inherit;
	}

	/* Dropdown */
	.profile-dropdown {
		position: absolute;
		top: calc(100% + 10px);
		right: 0;
		min-width: 220px;
		background: var(--md-sys-color-surface);
		border: 1px solid var(--md-sys-color-outline-variant);
		border-radius: var(--md-sys-shape-corner-large);
		box-shadow: var(--md-sys-elevation-4);
		z-index: 200;
		overflow: hidden;
		animation: drop-in 0.18s var(--motion-easing-emphasized-decelerate) both;
	}
	@keyframes drop-in {
		from { opacity: 0; transform: translateY(-6px) scale(0.97); }
		to   { opacity: 1; transform: translateY(0) scale(1); }
	}

	.profile-info {
		padding: 16px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
		background: var(--md-sys-color-surface-container-low);
	}
	.avatar-lg {
		width: 48px;
		height: 48px;
		border-radius: 50%;
		background: linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		font-weight: 700;
		color: #fff;
	}
	.profile-email {
		font-size: 0.78rem;
		color: var(--md-sys-color-on-surface-variant);
		word-break: break-all;
		text-align: center;
	}
	.profile-stats-pill {
		display: flex;
		align-items: center;
		gap: 6px;
		background: rgba(108, 92, 231, 0.12);
		border: 1px solid rgba(108, 92, 231, 0.28);
		border-radius: 9999px;
		padding: 3px 10px;
		margin-top: 2px;
	}
	.stat-count-text {
		display: flex;
		align-items: center;
		gap: 4px;
		font-size: 0.72rem;
		font-weight: 600;
		color: #a29bfe;
	}
	.stat-count-text .material-symbols-rounded {
		font-size: 14px;
	}
	.stat-draft-tag {
		font-size: 0.68rem;
		font-weight: 600;
		background: rgba(255, 179, 0, 0.18);
		color: #ffd54f;
		padding: 1px 6px;
		border-radius: 9999px;
		border: 1px solid rgba(255, 179, 0, 0.3);
	}

	.dropdown-divider {
		border: none;
		border-top: 1px solid var(--md-sys-color-outline-variant);
		margin: 0;
	}

	.dropdown-item {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 100%;
		padding: 10px 16px;
		border: none;
		background: none;
		cursor: pointer;
		font-size: 0.88rem;
		font-family: inherit;
		font-weight: 500;
		color: var(--md-sys-color-on-surface);
		text-decoration: none;
		text-align: left;
		transition: background 0.15s ease;
	}
	.dropdown-item:hover { background: var(--md-sys-color-surface-container); }
	.dropdown-item .material-symbols-rounded { font-size: 18px; color: var(--md-sys-color-on-surface-variant); }
	.dropdown-item.danger { color: var(--md-sys-color-error); }
	.dropdown-item.danger .material-symbols-rounded { color: var(--md-sys-color-error); }
	.dropdown-item.danger:hover { background: var(--md-sys-color-error-container); }

	/* Sign in button */
	.signin-btn {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 5px 12px;
		border-radius: var(--md-sys-shape-corner-full);
		border: 1px solid var(--liquid-glass-border);
		background: rgba(140, 140, 145, 0.08);
		color: var(--md-sys-color-on-surface);
		text-decoration: none;
		font-size: 13px;
		font-weight: 500;
		font-family: inherit;
		transition:
			background 0.2s ease,
			color 0.2s ease,
			border-color 0.2s ease,
			transform 0.15s ease;
		white-space: nowrap;
	}
	.signin-btn:hover {
		background: rgba(140, 140, 145, 0.16);
		border-color: rgba(255, 255, 255, 0.3);
		transform: translateY(-1px);
	}
	.signin-btn .material-symbols-rounded {
		font-size: 16px;
		color: var(--md-sys-color-on-surface-variant);
	}

	@media (max-width: 1280px) {
		.search-trigger {
			width: 120px;
		}
		.cmd-shortcut {
			display: none;
		}
	}

	/* Mobile & Tablet */
	@media (max-width: 768px) {
		.nav-island {
			height: 38px;
			padding: 2px 6px;
			gap: 4px;
		}
		.search-trigger {
			width: 32px;
			height: 32px;
			padding-inline: 0;
			justify-content: center;
			background: transparent;
			border: none;
		}
		.search-placeholder, .cmd-shortcut, .action-divider, .write-label, .signin-label {
			display: none !important;
		}
		.write-btn, .signin-btn {
			padding: 0;
			width: 32px;
			height: 32px;
			min-width: 32px;
			justify-content: center;
			border-radius: 50%;
		}
		.avatar-btn {
			width: 30px;
			height: 30px;
		}
		.avatar-initial {
			font-size: 13px;
		}
		.icon-btn {
			width: 30px;
			height: 30px;
		}
	}

	@media (max-width: 480px) {
		.nav-island {
			padding: 2px 4px;
			gap: 3px;
		}
		.github-btn {
			display: none;
		}
	}

	@media (min-width: 1081px) {
		.menu-btn { display: none; }
	}
</style>
