<script lang="ts">
	import logo from '$lib/assets/logo1.png';
	import SFIcon from './SFIcon.svelte';
	import NavGlassSlider from './nav/NavGlassSlider.svelte';
	import LanguageToggle from './LanguageToggle.svelte';
	import { page } from '$app/stores';

	import { onMount } from 'svelte';
	import { createSupabaseBrowserClient } from '$lib/supabase';
	import { SITE_NAME, SITE_GITHUB, SITE_YOUTUBE } from '$lib/config';

	let clientUser = $state<any>(null);
	const user = $derived(clientUser ?? $page.data.user);
	const isLoggedIn = $derived(!!user);
	const userInitial = $derived(user?.email ? user.email[0].toUpperCase() : 'A');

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

	interface Props {
		isOpen: boolean;
		onClose: () => void;
	}

	let { isOpen, onClose }: Props = $props();

	let navLinks = [
		{ href: '/', label: 'Overview', icon: 'articles' as const },
		{ href: '/articles', label: 'Articles', icon: 'articles' as const },
		{ href: '/categories', label: 'Categories', icon: 'categories' as const },
		{ href: '/saved', label: 'Saved', icon: 'bookmarked' as const },
		{ href: '/friends', label: 'Friends', icon: 'friends' as const },
		{ href: '/about', label: 'About', icon: 'person' as const }
	];

	$effect(() => {
		if (typeof document === 'undefined') return;
		if (isOpen) {
			document.body.style.overflow = 'hidden';
		} else {
			document.body.style.overflow = '';
		}
		return () => {
			document.body.style.overflow = '';
		};
	});

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') onClose();
	}
</script>

<!-- Scrim -->
{#if isOpen}
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<div
		class="scrim"
		role="presentation"
		onclick={onClose}
		onkeydown={handleKeydown}
		aria-hidden="true"
	></div>
{/if}

<!-- Drawer -->
<nav
	class="drawer notranslate"
	translate="no"
	class:open={isOpen}
	aria-label="Mobile navigation"
	aria-hidden={!isOpen}
	onkeydown={handleKeydown}
>
	<div class="drawer__header">
		<div class="drawer__logo">
			<img src={logo} alt="{SITE_NAME} Logo" class="logo-img" />
			<span class="logo-text">{SITE_NAME}</span>
		</div>
		<button class="close-btn" onclick={onClose} aria-label="Close navigation">
			<SFIcon name="close" size={16} />
		</button>
	</div>

	<hr class="divider" />

	<ul class="drawer__nav">
		{#each navLinks as link, i}
			<li style="--delay: {i * 40}ms" class:animated={isOpen}>
				<a href={link.href} class="drawer-link" onclick={onClose}>
					<SFIcon name={link.icon} size={18} />
					<span>{link.label}</span>
				</a>
			</li>
		{/each}
	</ul>

	<div class="drawer__footer">
		<div class="mobile-glass-control">
			<span class="control-label">Glass Style</span>
			<NavGlassSlider />
		</div>

		{#if isLoggedIn}
			<!-- Logged in: profile + actions -->
			<div class="profile-section">
				<div class="profile-row">
					<div class="avatar-sm">{userInitial}</div>
					<div class="profile-info-wrap">
						<span class="profile-email">{user?.email}</span>
						<span class="profile-stats-sub">
							<span class="material-symbols-rounded">article</span>
							{$page.data.postStats?.total ?? 0} {($page.data.postStats?.total ?? 0) === 1 ? 'blog' : 'blogs'} written
						</span>
					</div>
				</div>
				<a href="/write" data-sveltekit-reload class="drawer-link" onclick={onClose}>
					<span class="material-symbols-rounded" aria-hidden="true">edit_note</span>
					<span>Write Blog</span>
				</a>
				<form method="POST" action="/write/logout">
					<button type="submit" class="drawer-link sign-out-btn">
						<span class="material-symbols-rounded" aria-hidden="true">logout</span>
						<span>Sign Out</span>
					</button>
				</form>
			</div>
		{:else}
			{#if $page.data.devMode}
				<!-- Sign In link - only visible in dev mode (PRIVATE_DEV_MODE=true) -->
				<a href="/write/login" data-sveltekit-reload class="drawer-link" onclick={onClose}>
					<span class="material-symbols-rounded" aria-hidden="true">login</span>
					<span>Sign In</span>
				</a>
			{:else}
				<!-- Production: language selector + GitHub link -->
				<div class="drawer-prod-actions">
					<LanguageToggle />
					<a
						href={SITE_GITHUB}
						target="_blank"
						rel="noopener noreferrer"
						class="drawer-link drawer-github"
						onclick={onClose}
					>
						<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
							<path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844a9.59 9.59 0 012.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
						</svg>
						<span>GitHub</span>
					</a>
					<a
						href={SITE_YOUTUBE}
						target="_blank"
						rel="noopener noreferrer"
						class="drawer-link drawer-youtube"
						onclick={onClose}
					>
						<SFIcon name="youtube" size={18} />
						<span>YouTube</span>
					</a>
				</div>
			{/if}
		{/if}
	</div>
</nav>

<style>
	.scrim {
		position: fixed;
		inset: 0;
		z-index: 149;
		background: rgba(0, 0, 0, 0.45);
		backdrop-filter: var(--liquid-blur);
		-webkit-backdrop-filter: var(--liquid-blur);
		animation: fade-in var(--motion-duration-medium1) var(--motion-easing-standard) both;
	}

	.drawer {
		position: fixed;
		top: 0;
		left: 0;
		bottom: 0;
		z-index: 150;
		width: min(300px, 85vw);
		background: var(--liquid-glass-bg);
		backdrop-filter: var(--liquid-blur);
		-webkit-backdrop-filter: var(--liquid-blur);
		border-right: 1px solid var(--liquid-glass-border);
		box-shadow: var(--liquid-glass-shadow);
		display: flex;
		flex-direction: column;
		transform: translateX(-100%);
		transition: transform var(--motion-duration-medium3) var(--motion-easing-emphasized-decelerate);
	}

	.drawer.open {
		transform: translateX(0);
	}

	.drawer__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--space-5) var(--space-5) var(--space-4);
		padding-top: calc(var(--space-5) + env(safe-area-inset-top, 0));
	}

	.drawer__logo {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.logo-img {
		width: 24px;
		height: 24px;
		object-fit: contain;
		border-radius: 6px;
	}

	.logo-text {
		font-size: 16px;
		font-weight: 600;
		color: var(--md-sys-color-on-surface);
	}

	.close-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		border-radius: var(--md-sys-shape-corner-full);
		border: 1px solid var(--glass-border);
		background: rgba(140, 140, 145, 0.1);
		color: var(--md-sys-color-on-surface-variant);
		cursor: pointer;
	}

	.close-btn:hover {
		background: rgba(140, 140, 145, 0.2);
		color: var(--md-sys-color-on-surface);
	}

	.divider {
		height: 1px;
		background: var(--glass-border);
		border: none;
		margin-inline: var(--space-4);
		margin-block: 0;
	}

	.drawer__nav {
		list-style: none;
		padding: var(--space-3);
		flex: 1;
	}

	.drawer__nav li.animated {
		animation: slide-right var(--motion-duration-medium2) var(--motion-easing-emphasized-decelerate)
			var(--delay, 0ms) both;
	}

	.drawer-link {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 14px;
		border-radius: var(--md-sys-shape-corner-full);
		text-decoration: none;
		color: var(--md-sys-color-on-surface-variant);
		font-size: 14px;
		font-weight: 500;
		letter-spacing: -0.01em;
		transition:
			background var(--motion-duration-short4) var(--motion-easing-standard),
			color var(--motion-duration-short4) var(--motion-easing-standard);
	}

	.drawer-link:hover {
		background: rgba(140, 140, 145, 0.12);
		color: var(--md-sys-color-on-surface);
	}

	.drawer__footer {
		padding: var(--space-3);
		border-top: 1px solid var(--glass-border);
		padding-bottom: calc(var(--space-5) + env(safe-area-inset-bottom, 0));
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.mobile-glass-control {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 4px 6px 4px;
	}

	.control-label {
		font-size: 11.5px;
		font-weight: 500;
		color: var(--md-sys-color-on-surface-variant);
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.mobile-glass-control :global(.nav-island--glass-slider) {
		display: flex !important;
		width: 100%;
		justify-content: space-between;
	}

	/* Profile section in mobile drawer */
	.profile-section {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding-top: 4px;
		border-top: 1px solid var(--glass-border);
	}
	.profile-row {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 8px 14px;
	}
	.avatar-sm {
		width: 30px;
		height: 30px;
		border-radius: 50%;
		background: linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 13px;
		font-weight: 700;
		color: #fff;
		flex-shrink: 0;
	}
	.profile-info-wrap {
		display: flex;
		flex-direction: column;
		gap: 2px;
		overflow: hidden;
	}
	.profile-email {
		font-size: 12px;
		color: var(--md-sys-color-on-surface-variant);
		word-break: break-all;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.profile-stats-sub {
		display: flex;
		align-items: center;
		gap: 4px;
		font-size: 0.72rem;
		font-weight: 600;
		color: #a29bfe;
	}
	.profile-stats-sub .material-symbols-rounded {
		font-size: 13px;
	}
	.sign-out-btn {
		width: 100%;
		background: none;
		border: none;
		cursor: pointer;
		font-family: inherit;
		color: var(--md-sys-color-error);
	}
	.sign-out-btn:hover { background: var(--md-sys-color-error-container); }
	.sign-out-btn .material-symbols-rounded { font-size: 18px; }

	.drawer-prod-actions {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding-top: 4px;
		border-top: 1px solid var(--glass-border);
	}

	.drawer-github {
		color: var(--md-sys-color-on-surface-variant);
	}
	.drawer-github:hover {
		color: var(--md-sys-color-on-surface);
		background: rgba(140, 140, 145, 0.12);
	}
</style>
