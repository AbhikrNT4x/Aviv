<script lang="ts">
	import logo from '$lib/assets/logo1.png';
	import { SITE_NAME, SITE_BRAND_PREFIX, SITE_BRAND_SUFFIX } from '$lib/config';

	const brandPrefix = SITE_BRAND_PREFIX || SITE_NAME;
	const brandSuffix = SITE_BRAND_SUFFIX || '';
	const hasSpace = SITE_NAME.includes(' ') && !brandSuffix.startsWith(' ');
</script>

<a href="/" class="nav-island nav-island--brand" aria-label="{SITE_NAME} - Home">
	<img src={logo} alt="{SITE_NAME} Logo" class="logo-img" />
	<span class="logo-text">
		{#if brandSuffix}
			<span class="logo-name">{brandPrefix}</span>{#if hasSpace}<span class="logo-sub">&nbsp;</span>{/if}<span class="logo-sub">{brandSuffix}</span>
		{:else}
			<span class="logo-name">{brandPrefix}</span>
		{/if}
	</span>
</a>

<style>
	.nav-island {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		height: 44px;
		padding-inline: 14px;
		border-radius: var(--md-sys-shape-corner-full);
		background: var(--liquid-glass-bg);
		backdrop-filter: var(--liquid-blur);
		-webkit-backdrop-filter: var(--liquid-blur);
		border: 1px solid var(--liquid-glass-border);
		box-shadow: var(--liquid-glass-shadow);
		text-decoration: none;
		color: var(--md-sys-color-on-surface);
		transition:
			transform 0.25s var(--motion-easing-standard),
			box-shadow 0.25s var(--motion-easing-standard),
			background-color 0.25s var(--motion-easing-standard),
			border-color 0.25s var(--motion-easing-standard);
		pointer-events: auto;
		flex-shrink: 0;
	}

	.nav-island:hover {
		transform: translateY(-1px);
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
		border-color: rgba(255, 255, 255, 0.3);
	}

	.logo-img {
		width: 22px;
		height: 22px;
		object-fit: contain;
		border-radius: 6px;
		flex-shrink: 0;
	}

	.logo-text {
		font-size: 15px;
		font-weight: 600;
		letter-spacing: -0.02em;
		color: var(--md-sys-color-on-surface);
		white-space: nowrap;
	}

	@media (max-width: 640px) {
		.logo-sub {
			display: none;
		}
	}

	@media (max-width: 768px) {
		.nav-island {
			height: 38px;
			padding-inline: 10px;
			gap: 6px;
		}
		.logo-img {
			width: 20px;
			height: 20px;
		}
		.logo-text {
			font-size: 13.5px;
		}
	}

	@media (max-width: 360px) {
		.nav-island {
			padding-inline: 8px;
		}
	}
</style>