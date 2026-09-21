<script lang="ts">
	import logo from '$lib/assets/logo1.png';
	import SFIcon from './SFIcon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import { categories } from '$lib/data/categories';
	import { SITE_NAME, SITE_GITHUB, SITE_YOUTUBE } from '$lib/config';

	const currentYear = new Date().getFullYear();
</script>

<footer class="footer">
	<div class="container">
		<div class="footer-inner">
			<!-- Brand -->
			<div class="footer-brand">
				<a href="/" class="brand-link" aria-label="{SITE_NAME} Home">
					<div class="brand-badge">
						<img src={logo} alt="{SITE_NAME} Logo" class="logo-img" />
					</div>
					<span class="brand-name">{SITE_NAME}</span>
				</a>
				<p class="brand-tagline">
					{languageStore.t.footer.tagline}
				</p>
			</div>

			<!-- Navigation -->
			<nav class="footer-nav" aria-label="Footer navigation">
				<div class="nav-group">
					<p class="nav-group-title">{languageStore.t.footer.quickLinks}</p>
					<ul>
						<li><a href="/">{languageStore.t.nav.overview}</a></li>
						<li><a href="/articles">{languageStore.t.nav.articles}</a></li>
						<li><a href="/categories">{languageStore.t.nav.categories ?? 'Categories'}</a></li>
						<li><a href="/saved">{languageStore.t.nav.saved ?? 'Saved'}</a></li>
						<li><a href="/friends">{languageStore.t.nav.friends ?? 'Friends'}</a></li>
						<li><a href="/about">{languageStore.t.nav.about}</a></li>
					</ul>
				</div>
				<div class="nav-group">
					<p class="nav-group-title">Topics</p>
					<ul>
						{#each categories.slice(0, 6) as cat}
							<li>
								<a href="/articles?category={encodeURIComponent(cat.slug)}">{cat.name}</a>
							</li>
						{/each}
						<li><a href="/categories" class="all-topics-link">All Topics →</a></li>
					</ul>
				</div>
				<div class="nav-group nav-group-connect">
					<p class="nav-group-title">{languageStore.t.footer.connect}</p>
					<ul>
						<li>
							<a href={SITE_GITHUB} target="_blank" rel="noopener noreferrer">
								<SFIcon name="github" size={14} />
								<span>GitHub</span>
							</a>
						</li>
						<li>
							<a href={SITE_YOUTUBE} target="_blank" rel="noopener noreferrer">
								<SFIcon name="youtube" size={14} />
								<span>YouTube</span>
							</a>
						</li>
						<li>
							<a href="/rss.xml">
								<SFIcon name="rss" size={14} />
								<span>{languageStore.t.footer.rss}</span>
							</a>
						</li>
					</ul>
				</div>
			</nav>
		</div>

		<hr class="divider" />

		<div class="footer-bottom">
			<p class="copyright">© 2018-{currentYear} {SITE_NAME}. {languageStore.t.footer.copyright}</p>
			<button
				class="back-to-top liquid-glass"
				onclick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
				aria-label={languageStore.t.common.backToTop}
			>
				<SFIcon name="arrowUp" size={13} />
				<span>{languageStore.t.common.backToTop}</span>
			</button>
		</div>
	</div>
</footer>

<style>
	.footer {
		background: var(--liquid-glass-bg);
		backdrop-filter: var(--liquid-blur);
		-webkit-backdrop-filter: var(--liquid-blur);
		border-top: 1px solid var(--liquid-glass-border);
		padding-top: var(--space-12);
		padding-bottom: calc(var(--space-8) + env(safe-area-inset-bottom, 0px));
	}

	.footer-inner {
		display: grid;
		grid-template-columns: 1fr 2fr;
		gap: var(--space-12);
		margin-bottom: var(--space-8);
	}

	.brand-link {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		text-decoration: none;
		color: var(--md-sys-color-on-surface);
		margin-bottom: var(--space-3);
	}

	.brand-badge {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		background: rgba(140, 140, 145, 0.16);
		border: 1px solid var(--glass-border);
		border-radius: 8px;
		color: var(--md-sys-color-on-surface);
		overflow: hidden;
	}

	.brand-badge .logo-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.brand-name {
		font-size: 16px;
		font-weight: 600;
		letter-spacing: -0.015em;
	}

	.brand-tagline {
		font-size: 13px;
		color: var(--md-sys-color-on-surface-variant);
		line-height: 1.5;
		max-width: 34ch;
	}

	.footer-nav {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--space-8);
	}

	.nav-group-title {
		color: var(--md-sys-color-on-surface);
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.02em;
		text-transform: uppercase;
		margin-bottom: 12px;
		opacity: 0.85;
	}

	.nav-group ul {
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.nav-group a {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 13px;
		color: var(--md-sys-color-on-surface-variant);
		text-decoration: none;
		transition: color 0.2s ease;
	}

	.nav-group a:hover {
		color: var(--md-sys-color-on-surface);
	}

	.divider {
		height: 1px;
		background: var(--glass-border);
		border: none;
		margin-bottom: var(--space-6);
	}

	.footer-bottom {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: var(--space-4);
		font-size: 12px;
		color: var(--md-sys-color-on-surface-variant);
	}

	.copyright {
		margin: 0;
		line-height: 1.5;
	}

	.back-to-top {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 7px 16px;
		border-radius: var(--md-sys-shape-corner-full);
		color: var(--md-sys-color-on-surface);
		font-family: var(--font-body);
		font-size: 12px;
		font-weight: 500;
		cursor: pointer;
		transition:
			background 0.2s ease,
			opacity 0.2s ease;
	}

	.back-to-top:hover {
		background: rgba(140, 140, 145, 0.22);
	}

	/* Responsive Mobile Styles */
	@media (max-width: 768px) {
		.footer-inner {
			grid-template-columns: 1fr;
			gap: var(--space-8);
		}
		.brand-tagline {
			max-width: 100%;
		}
	}

	@media (max-width: 540px) {
		.footer-nav {
			grid-template-columns: repeat(2, 1fr);
			gap: var(--space-6);
		}

		.nav-group-connect {
			grid-column: span 2;
			margin-top: var(--space-2);
		}

		.footer-bottom {
			flex-direction: column;
			align-items: center;
			text-align: center;
			gap: var(--space-4);
			width: 100%;
		}

		.copyright {
			max-width: 100%;
		}

		.back-to-top {
			margin-top: 4px;
		}
	}
</style>
