<script lang="ts">
	import NavBrand from './nav/NavBrand.svelte';
	import NavMenu from './nav/NavMenu.svelte';
	import NavGlassSlider from './nav/NavGlassSlider.svelte';
	import NavActions from './nav/NavActions.svelte';
	import SearchBar from './SearchBar.svelte';

	interface Props {
		onMenuClick: () => void;
	}

	let { onMenuClick }: Props = $props();

	let scrolled = $state(false);

	$effect(() => {
		if (typeof window !== 'undefined') {
			const handleScroll = () => {
				scrolled = window.scrollY > 12;
			};
			window.addEventListener('scroll', handleScroll, { passive: true });
			return () => window.removeEventListener('scroll', handleScroll);
		}
	});
</script>

<header class="app-bar notranslate" translate="no" class:scrolled aria-label="Site navigation">
	<div class="app-bar__container">
		<NavBrand />
		<NavMenu />
		<NavGlassSlider />
		<NavActions {onMenuClick} />
	</div>
</header>

<SearchBar />

<style>
	.app-bar {
		position: fixed;
		top: 14px;
		left: 0;
		right: 0;
		z-index: 100;
		pointer-events: none;
		transition: top 0.3s var(--motion-easing-standard);
	}

	.app-bar.scrolled {
		top: 8px;
	}

	.app-bar__container {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		max-width: var(--nav-max-width, 1440px);
		margin-inline: auto;
		padding-inline: var(--space-6);
		gap: 8px;
		box-sizing: border-box;
	}

	@media (max-width: 1080px) {
		.app-bar__container {
			justify-content: space-between;
			padding-inline: var(--space-4);
			gap: 8px;
		}
	}

	@media (max-width: 768px) {
		.app-bar {
			top: 10px;
		}
		.app-bar.scrolled {
			top: 6px;
		}
		.app-bar__container {
			justify-content: space-between;
			padding-inline: 12px;
			gap: 6px;
		}
	}

	@media (max-width: 480px) {
		.app-bar {
			top: 8px;
		}
		.app-bar.scrolled {
			top: 5px;
		}
		.app-bar__container {
			justify-content: space-between;
			padding-inline: 8px;
			gap: 6px;
		}
	}
</style>
