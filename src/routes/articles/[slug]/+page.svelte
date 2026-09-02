<script lang="ts">
	import { getPublishedPosts, getPostBySlug } from '$lib/data/posts';
	import ArticleLayout from '$lib/layouts/ArticleLayout.svelte';

	let { data } = $props();

	const slug = $derived(data.slug);
	const Content = $derived(data.component);
	const post = $derived(getPostBySlug(slug));

	// Prev/Next navigation
	const allPosts = getPublishedPosts();
	const idx = $derived(allPosts.findIndex((p) => p.slug === slug));
	const prevPost = $derived(idx < allPosts.length - 1 ? allPosts[idx + 1] : null);
	const nextPost = $derived(idx > 0 ? allPosts[idx - 1] : null);
</script>

{#if post}
	<ArticleLayout {post} {prevPost} {nextPost}>
		<div class="article-body">
			<!-- Render the MDX compiled Svelte component -->
			<Content />
		</div>
	</ArticleLayout>
{/if}

<style>
	:global(.article-body) {
		max-width: 100%;
		overflow-x: hidden;
		word-wrap: break-word;
		overflow-wrap: anywhere;
		color: var(--md-sys-color-on-surface);
	}

	:global(.article-body h1),
	:global(.article-body h2) {
		font-size: 1.45rem;
		font-weight: 600;
		margin-block: 2.5rem 1rem;
		padding-bottom: 0.5rem;
		border-bottom: 1px solid var(--glass-border);
		color: var(--md-sys-color-on-surface);
		word-break: break-word;
		letter-spacing: -0.012em;
	}

	:global(.article-body h3) {
		font-size: 1.2rem;
		font-weight: 600;
		margin-block: 2rem 0.75rem;
		color: var(--md-sys-color-on-surface);
		word-break: break-word;
		letter-spacing: -0.008em;
	}

	:global(.article-body p) {
		font-size: 16.5px;
		line-height: 1.82;
		color: var(--md-sys-color-on-surface);
		margin-bottom: 1.4rem;
		max-width: 100%;
		word-break: break-word;
		overflow-wrap: anywhere;
		letter-spacing: -0.003em;
	}

	:global(.article-body blockquote) {
		border-left: 3px solid var(--md-sys-color-primary);
		padding: 0.75rem 1.25rem;
		margin: 1.5rem 0;
		background: var(--md-sys-color-surface-variant);
		border-radius: 0 12px 12px 0;
		color: var(--md-sys-color-on-surface-variant);
		font-style: italic;
	}

	:global(.article-body ul),
	:global(.article-body ol) {
		padding-inline-start: 1.75rem;
		margin-bottom: 1.4rem;
		max-width: 100%;
	}

	:global(.article-body li) {
		font-size: 16px;
		line-height: 1.78;
		margin-block: 0.35rem;
		color: var(--md-sys-color-on-surface);
		word-break: break-word;
	}

	:global(.article-body table) {
		width: 100%;
		max-width: 100%;
		border-collapse: collapse;
		margin-block: 1.75rem;
		display: block;
		overflow-x: auto;
		-webkit-overflow-scrolling: touch;
		border-radius: 12px;
	}

	:global(.article-body img) {
		max-width: 100%;
		height: auto;
		display: block;
		margin: 2rem auto;
		border-radius: 16px;
		border: 1px solid var(--glass-border);
		box-shadow: var(--liquid-glass-shadow);
		cursor: zoom-in;
		transition: transform 0.2s ease, box-shadow 0.2s ease;
	}

	:global(.article-body img:hover) {
		transform: scale(1.01);
		box-shadow: 0 12px 32px rgba(0, 0, 0, 0.22);
	}

	:global(.article-body th),
	:global(.article-body td) {
		padding: 0.75rem 1rem;
		border: 1px solid var(--glass-border);
		text-align: left;
		font-size: 14.5px;
	}

	:global(.article-body th) {
		background: var(--md-sys-color-surface-container);
		font-weight: 600;
		color: var(--md-sys-color-on-surface);
	}

	:global(.article-body .code-block-wrapper pre) {
		border: none !important;
		border-radius: 0 !important;
		margin: 0 !important;
		box-shadow: none !important;
		outline: none !important;
	}

	:global(.article-body > pre) {
		margin-block: 1.75rem;
		max-width: 100%;
		overflow-x: auto;
		-webkit-overflow-scrolling: touch;
		border-radius: 14px;
		border: 1px solid var(--glass-border);
	}

	:global(.article-body code:not(pre code)) {
		font-family: var(--font-mono);
		font-size: 13.5px;
		padding: 2px 7px;
		border-radius: 6px;
		background: var(--md-sys-color-surface-container-high);
		border: 1px solid var(--glass-border);
		word-break: break-word;
		color: var(--md-sys-color-primary);
	}
</style>
