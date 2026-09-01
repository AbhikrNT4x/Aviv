<script lang="ts">
	import { onMount } from 'svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import SFIcon from '$lib/components/SFIcon.svelte';

	let visible = $state(false);
	onMount(() => {
		setTimeout(() => (visible = true), 60);
	});
</script>

<section class="hero" aria-label="Site introduction">
	<div class="hero-content container" class:visible>
		<h1 class="hero-title">
			<span class="hero-line">{languageStore.t.hero.title}</span>
		</h1>

		<p class="hero-subtitle">
			{languageStore.t.hero.subtitle}
		</p>

		<div class="hero-actions">
			<a href="/articles" class="btn-apple-primary">
				<span>{languageStore.t.hero.browseArticles}</span>
				<SFIcon name="arrowRight" size={16} />
			</a>
			<a href="/projects" class="btn-apple-secondary">
				<SFIcon name="projects" size={16} />
				<span>{languageStore.t.hero.viewProjects}</span>
			</a>
		</div>
	</div>
</section>

<style>
	.hero {
		position: relative;
		min-height: 75vh;
		display: flex;
		align-items: center;
		padding-top: calc(var(--nav-height) + 32px);
		padding-bottom: var(--space-12);
	}

	.hero-content {
		position: relative;
		z-index: 1;
		opacity: 0;
		transform: translateY(12px);
		transition:
			opacity var(--motion-duration-medium4) var(--motion-easing-standard-decelerate),
			transform var(--motion-duration-medium4) var(--motion-easing-standard-decelerate);
	}

	.hero-content.visible {
		opacity: 1;
		transform: translateY(0);
	}

	/* Title */
	.hero-title {
		font-family: var(--font-display);
		font-size: clamp(44px, 7vw, 76px);
		font-weight: 700;
		line-height: 1.06;
		letter-spacing: -0.035em;
		color: var(--md-sys-color-on-surface);
		margin-bottom: var(--space-5);
		display: flex;
		flex-direction: column;
	}

	.hero-line {
		display: block;
	}

	.hero-highlight {
		color: var(--md-sys-color-on-surface);
	}

	/* Subtitle */
	.hero-subtitle {
		font-size: clamp(17px, 2vw, 20px);
		line-height: 1.5;
		letter-spacing: -0.018em;
		color: var(--md-sys-color-on-surface-variant);
		max-width: 54ch;
		margin-bottom: var(--space-8);
	}

	/* CTA Buttons */
	.hero-actions {
		display: flex;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
		margin-bottom: var(--space-12);
	}

	.btn-apple-primary {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 11px 22px;
		border-radius: var(--md-sys-shape-corner-full);
		background: var(--md-sys-color-on-surface);
		color: var(--md-sys-color-surface);
		font-size: 14px;
		font-weight: 600;
		letter-spacing: -0.01em;
		text-decoration: none;
		transition:
			transform var(--motion-duration-short4) var(--motion-easing-standard),
			opacity var(--motion-duration-short4) var(--motion-easing-standard);
	}

	.btn-apple-primary:hover {
		transform: translateY(-1px);
		opacity: 0.92;
	}

	.btn-apple-secondary {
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
			transform var(--motion-duration-short4) var(--motion-easing-standard),
			background var(--motion-duration-short4) var(--motion-easing-standard),
			border-color var(--motion-duration-short4) var(--motion-easing-standard);
	}

	.btn-apple-secondary:hover {
		background: rgba(140, 140, 145, 0.16);
		border-color: rgba(255, 255, 255, 0.25);
		transform: translateY(-1px);
		color: var(--md-sys-color-on-surface);
	}
</style>
