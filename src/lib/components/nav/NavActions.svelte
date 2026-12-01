<script lang="ts">
	import { searchStore } from '$lib/stores/search.svelte';
	import ThemeToggle from '../ThemeToggle.svelte';
	import SFIcon from '../SFIcon.svelte';
	import { SITE_GITHUB } from '$lib/config';

	interface Props {
		onMenuClick: () => void;
	}

	let { onMenuClick }: Props = $props();
</script>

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
		.search-placeholder, .cmd-shortcut, .action-divider {
			display: none !important;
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
