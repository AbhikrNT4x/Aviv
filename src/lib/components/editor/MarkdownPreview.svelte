<script lang="ts">
	import { onMount } from 'svelte';
	import type { Frontmatter, Block } from '$lib/utils/editor-types.js';
	import { blocksToMarkdown } from '$lib/utils/blocks-to-markdown.js';

	let { frontmatter, blocks }: { frontmatter: Frontmatter; blocks: Block[] } = $props();

	// ── Lazy-load marked only when this component mounts ──
	// This keeps ~40KB out of the main JS bundle - only downloaded when
	// the user actually opens the preview panel.
	let markedReady = $state(false);
	let html = $state('');
	let markedParse: ((src: string) => string) | null = null;

	onMount(async () => {
		// Dynamic import - marked is code-split into its own chunk
		const { marked } = await import('marked');
		markedParse = (src: string) => marked.parse(src) as string;
		markedReady = true;
	});

	let debounceTimer: ReturnType<typeof setTimeout> | null = null;

	// ── Synchronous derived markdown ──
	// In Svelte 5, $derived.by synchronously accesses every block's content, type,
	// and metadata, registering full deep reactivity for all user edits.
	const rawMarkdown = $derived.by(() => {
		return blocksToMarkdown(frontmatter, blocks)
			.replace(/^---[\s\S]*?---\n?/, '')
			.replace(/<script[\s\S]*?<\/script>\n?/g, '')
			.trim();
	});

	// Re-render HTML whenever rawMarkdown changes or marked is ready
	$effect(() => {
		const content = rawMarkdown;
		if (!markedReady || !markedParse) return;

		if (debounceTimer) clearTimeout(debounceTimer);
		debounceTimer = setTimeout(() => {
			if (markedParse) {
				html = markedParse(content);
			}
		}, 100);
	});
</script>

<div class="preview-root">
	<div class="preview-header">
		<span class="material-symbols-rounded" aria-hidden="true">preview</span>
		<h2 class="preview-title">Preview</h2>
		{#if !markedReady}
			<span class="preview-badge loading">Loading…</span>
		{:else}
			<span class="preview-badge">Live</span>
		{/if}
	</div>

	{#if !markedReady}
		<!-- Skeleton while marked lazy-loads (~40KB, one-time) -->
		<div class="skeleton-wrap" aria-label="Loading preview">
			<div class="skeleton title-sk"></div>
			<div class="skeleton line-sk" style="width:85%"></div>
			<div class="skeleton line-sk" style="width:70%"></div>
			<div class="skeleton line-sk" style="width:90%"></div>
			<div class="skeleton line-sk" style="width:60%"></div>
		</div>
	{:else}
		<div class="preview-meta">
			{#if frontmatter.title}
				<h1 class="preview-post-title">{frontmatter.title}</h1>
			{/if}
			{#if frontmatter.description}
				<p class="preview-description">{frontmatter.description}</p>
			{/if}
			<div class="preview-chips">
				{#if frontmatter.category}
					<span class="preview-chip">{frontmatter.category}</span>
				{/if}
				{#each frontmatter.tags as tag}
					<span class="preview-chip tag">{tag}</span>
				{/each}
			</div>
		</div>

		<article class="preview-body prose">
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{@html html}
		</article>
	{/if}
</div>

<style>
	.preview-root {
		height: 100%;
		display: flex;
		flex-direction: column;
		overflow-y: auto;
	}

	.preview-header {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-6);
		border-bottom: 1px solid var(--md-sys-color-outline-variant);
		background: var(--md-sys-color-surface-container);
		position: sticky;
		top: 0;
		z-index: 1;
	}
	.preview-header .material-symbols-rounded { font-size: 20px; color: #a29bfe; }
	.preview-title {
		font-size: 0.85rem;
		font-weight: 700;
		color: var(--md-sys-color-on-surface);
		margin: 0;
		flex: 1;
	}
	.preview-badge {
		background: rgba(52, 199, 89, 0.15);
		color: #30d158;
		font-size: 0.7rem;
		font-weight: 700;
		padding: 2px 8px;
		border-radius: 9999px;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}
	.preview-badge.loading {
		background: var(--md-sys-color-surface-variant);
		color: var(--md-sys-color-on-surface-variant);
		animation: pulse 1.5s ease-in-out infinite;
	}
	@keyframes pulse {
		0%, 100% { opacity: 0.6; }
		50%       { opacity: 1; }
	}

	/* Skeleton shimmer */
	.skeleton-wrap {
		padding: var(--space-8);
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}
	.skeleton {
		border-radius: 6px;
		background: linear-gradient(
			90deg,
			var(--md-sys-color-surface-variant) 25%,
			var(--md-sys-color-surface-container-high) 50%,
			var(--md-sys-color-surface-variant) 75%
		);
		background-size: 200% 100%;
		animation: shimmer 1.4s ease-in-out infinite;
	}
	@keyframes shimmer {
		from { background-position: 200% 0; }
		to   { background-position: -200% 0; }
	}
	.title-sk { height: 36px; width: 65%; }
	.line-sk  { height: 16px; }

	.preview-meta {
		padding: var(--space-6) var(--space-8) var(--space-4);
		border-bottom: 1px solid var(--md-sys-color-outline-variant);
	}
	.preview-post-title {
		font-size: 2rem;
		font-weight: 800;
		line-height: 1.2;
		letter-spacing: -0.03em;
		color: var(--md-sys-color-on-surface);
		margin: 0 0 var(--space-3);
	}
	.preview-description {
		font-size: 1rem;
		color: var(--md-sys-color-on-surface-variant);
		margin: 0 0 var(--space-3);
		line-height: 1.6;
	}
	.preview-chips {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
	.preview-chip {
		background: rgba(108, 92, 231, 0.1);
		color: #a29bfe;
		font-size: 0.75rem;
		font-weight: 600;
		padding: 3px 10px;
		border-radius: 9999px;
	}
	.preview-chip.tag { background: var(--md-sys-color-surface-variant); color: var(--md-sys-color-on-surface-variant); }

	.preview-body {
		padding: var(--space-6) var(--space-8) var(--space-12);
		flex: 1;
	}

	/* Prose styles for the preview */
	:global(.prose h1) { font-size: 1.9rem; font-weight: 800; margin: 1.5em 0 0.5em; letter-spacing: -0.02em; color: var(--md-sys-color-on-surface); }
	:global(.prose h2) { font-size: 1.4rem; font-weight: 700; margin: 1.4em 0 0.4em; letter-spacing: -0.01em; color: var(--md-sys-color-on-surface); }
	:global(.prose h3) { font-size: 1.15rem; font-weight: 700; margin: 1.2em 0 0.35em; color: var(--md-sys-color-on-surface); }
	:global(.prose p) { margin: 0 0 1em; line-height: 1.75; color: var(--md-sys-color-on-surface); }
	:global(.prose a) { color: #a29bfe; text-decoration: underline; }
	:global(.prose strong) { font-weight: 700; }
	:global(.prose em) { font-style: italic; }
	:global(.prose code) { font-family: 'Roboto Mono', monospace; font-size: 0.88em; background: var(--md-sys-color-surface-variant); padding: 2px 6px; border-radius: 4px; }
	:global(.prose pre) { background: var(--md-sys-color-surface-container); border-radius: 12px; padding: 1em 1.2em; overflow-x: auto; margin: 1em 0; }
	:global(.prose pre code) { background: none; padding: 0; font-size: 0.88rem; }
	:global(.prose blockquote) { border-left: 4px solid #6c5ce7; margin: 1em 0; padding-left: 1em; color: var(--md-sys-color-on-surface-variant); font-style: italic; }
	:global(.prose ul) { margin: 0.5em 0 1em 1.5em; list-style: disc; }
	:global(.prose ol) { margin: 0.5em 0 1em 1.5em; list-style: decimal; }
	:global(.prose li) { margin: 0.25em 0; line-height: 1.65; }
	:global(.prose hr) { border: none; border-top: 2px dashed var(--md-sys-color-outline-variant); margin: 2em 0; }
	:global(.prose img) { max-width: 100%; border-radius: 12px; margin: 0.5em 0; }
	:global(.prose table) { width: 100%; border-collapse: collapse; margin: 1em 0; }
	:global(.prose th, .prose td) { padding: 8px 12px; border: 1px solid var(--md-sys-color-outline-variant); text-align: left; }
	:global(.prose th) { background: var(--md-sys-color-surface-container); font-weight: 700; }
</style>
