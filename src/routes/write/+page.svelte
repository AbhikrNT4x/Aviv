<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageData } from './$types';
	import { goto } from '$app/navigation';

	import EditorHeader from '$lib/components/editor/EditorHeader.svelte';
	import BlockEditor from '$lib/components/editor/BlockEditor.svelte';
	import BlockToolbar from '$lib/components/editor/BlockToolbar.svelte';
	import FrontmatterPanel from '$lib/components/editor/FrontmatterPanel.svelte';
	import MarkdownPreview from '$lib/components/editor/MarkdownPreview.svelte';
	import ShortcutsModal from '$lib/components/editor/ShortcutsModal.svelte';
	import StoriesModal from '$lib/components/editor/StoriesModal.svelte';

	import { createBlock, defaultFrontmatter, type Block, type BlockType, type Frontmatter } from '$lib/utils/editor-types.js';
	import { blocksToMarkdown } from '$lib/utils/blocks-to-markdown.js';
	import { markdownToBlocks } from '$lib/utils/markdown-to-blocks.js';
	import { slugify } from '$lib/utils/sanitize.js';

	let { data }: { data: PageData } = $props();

	// ── Editor State ──
	let blocks = $state<Block[]>([createBlock('paragraph')]);
	let frontmatter = $state<Frontmatter>(defaultFrontmatter());
	let showPreview = $state(false);
	let zenMode = $state(false);
	let shortcutsModalOpen = $state(false);
	let storiesModalOpen = $state(false);
	let stories = $state<any[]>(data.stories ?? []);
	let saving = $state(false);
	let toast = $state<{ type: 'success' | 'error'; message: string } | null>(null);
	let hiddenOverwrite = $state(false);
	let titleTextareaEl: HTMLTextAreaElement;

	$effect(() => {
		const serverStories = data.stories ?? [];
		if (typeof window !== 'undefined') {
			try {
				const localDrafts = JSON.parse(localStorage.getItem('iris_local_drafts') || '[]');
				const combined = [
					...localDrafts.filter((ld: any) => !serverStories.some((ds: any) => ds.slug === ld.slug)),
					...serverStories
				];
				stories = combined;
				return;
			} catch {
				// Non-fatal
			}
		}
		stories = serverStories;
	});

	const draftCount = $derived(stories.filter((s) => !s.published).length);

	// ── Live Editorial Stats (Medium Standard) ──
	const wordCount = $derived.by(() => {
		const titleWords = frontmatter.title.trim() ? frontmatter.title.trim().split(/\s+/).filter(Boolean).length : 0;
		const blockWords = blocks.reduce((acc, b) => {
			if (!b.content) return acc;
			return acc + b.content.trim().split(/\s+/).filter(Boolean).length;
		}, 0);
		return titleWords + blockWords;
	});

	const readTimeMin = $derived(Math.max(1, Math.ceil(wordCount / 225)));

	// ── Initialise from server data (edit mode or new) ──
	onMount(() => {
		if (data.rawMarkdown) {
			const parsed = markdownToBlocks(data.rawMarkdown);
			frontmatter = { ...defaultFrontmatter(), ...parsed.frontmatter };
			blocks = parsed.blocks.length > 0 ? parsed.blocks : [createBlock('paragraph')];
			hiddenOverwrite = true; // edit mode = overwrite
		}
	});

	// ── Block editor ref ──
	let blockEditorRef: BlockEditor;

	function onBlocksChange(updated: Block[]) {
		blocks = updated;
	}

	function addBlock(type: BlockType) {
		blockEditorRef?.addBlock(type);
	}

	function toggleZen() {
		zenMode = !zenMode;
		if (zenMode) {
			showPreview = false;
		}
	}

	// ── Keyboard shortcuts: Ctrl/Cmd+S to save, ? for shortcuts modal ──
	function handleGlobalKeydown(e: KeyboardEvent) {
		if ((e.ctrlKey || e.metaKey) && e.key === 's') {
			e.preventDefault();
			handleSave();
		} else if (e.key === '?' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
			e.preventDefault();
			shortcutsModalOpen = !shortcutsModalOpen;
		}
	}

	// Auto-resize post title textarea
	function handleTitleResize() {
		if (!titleTextareaEl) return;
		titleTextareaEl.style.height = 'auto';
		titleTextareaEl.style.height = `${Math.max(48, titleTextareaEl.scrollHeight)}px`;
	}

	$effect(() => {
		if (frontmatter.title && titleTextareaEl) {
			handleTitleResize();
		}
	});

	// ── Reliable Direct Save via /write/save endpoint ──
	async function handleSave(publishTarget?: boolean) {
		if (!frontmatter.title.trim()) {
			toast = { type: 'error', message: 'Please enter a post title before saving.' };
			setTimeout(() => (toast = null), 4000);
			return;
		}

		if (publishTarget !== undefined) {
			frontmatter.published = publishTarget;
		}

		saving = true;

		try {
			const res = await fetch('/write/save', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					frontmatter,
					blocks,
					editSlug
				})
			});

			const resData = await res.json().catch(() => null);

			if (!res.ok || !resData?.success) {
				toast = { type: 'error', message: resData?.error || 'Failed to save post.' };
				setTimeout(() => (toast = null), 5000);
			} else {
				const savedSlug = resData.slug;
				hiddenOverwrite = true;

				if (resData.isVercelReadOnly && resData.markdownContent) {
					// Auto download .md file for easy git commit
					const blob = new Blob([resData.markdownContent], { type: 'text/markdown' });
					const blobUrl = URL.createObjectURL(blob);
					const a = document.createElement('a');
					a.href = blobUrl;
					a.download = `${savedSlug}.md`;
					document.body.appendChild(a);
					a.click();
					document.body.removeChild(a);
					URL.revokeObjectURL(blobUrl);

					toast = {
						type: 'success',
						message: `Vercel is serverless/read-only. Downloaded "${savedSlug}.md" to commit to GitHub!`
					};
				} else if (frontmatter.published) {
					toast = { type: 'success', message: `Post "${savedSlug}" published live! 🎉` };
				} else {
					toast = { type: 'success', message: `Draft "${savedSlug}" saved! Visible only to you.` };
				}

				// Update local stories list
				stories = [
					{
						slug: savedSlug,
						title: frontmatter.title,
						date: frontmatter.date,
						category: frontmatter.category,
						published: frontmatter.published
					},
					...stories.filter((s: any) => s.slug !== savedSlug && s.slug !== editSlug)
				];

				if (typeof window !== 'undefined') {
					try {
						localStorage.setItem('iris_local_drafts', JSON.stringify(stories));
					} catch {
						// Non-fatal
					}
				}

				if (editSlug !== savedSlug) {
					goto(`/write?edit=${savedSlug}`, { replaceState: true });
				}
				setTimeout(() => (toast = null), 4000);
			}
		} catch (err: any) {
			toast = { type: 'error', message: err?.message || 'Network error while saving.' };
			setTimeout(() => (toast = null), 5000);
		} finally {
			saving = false;
		}
	}

	const editSlug = $derived(data.editSlug ?? null);
</script>

<svelte:head>
	<title>{frontmatter.title ? `${frontmatter.title} — Writer` : 'Iris Writer'}</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<svelte:window onkeydown={handleGlobalKeydown} />

<!-- Shortcuts modal -->
<ShortcutsModal
	isOpen={shortcutsModalOpen}
	onClose={() => (shortcutsModalOpen = false)}
/>

<!-- Stories & Drafts modal -->
<StoriesModal
	isOpen={storiesModalOpen}
	{stories}
	currentSlug={editSlug}
	onClose={() => (storiesModalOpen = false)}
/>

<!-- Page layout -->
<div class="writer-root">
	<!-- Header with Draft vs Publish actions -->
	<EditorHeader
		{editSlug}
		{saving}
		isPublished={frontmatter.published}
		{draftCount}
		{showPreview}
		{zenMode}
		{wordCount}
		{readTimeMin}
		onSaveDraft={() => handleSave(false)}
		onPublish={() => handleSave(true)}
		onRevertToDraft={() => handleSave(false)}
		onOpenStories={() => (storiesModalOpen = true)}
		onTogglePreview={() => {
			showPreview = !showPreview;
			if (showPreview) zenMode = false;
		}}
		onToggleZen={toggleZen}
		onOpenShortcuts={() => (shortcutsModalOpen = true)}
		onSignOut={() => {}}
	/>

	<!-- Main area -->
	<div class="writer-body">
		<!-- Editor canvas -->
		<div class="editor-area" class:preview-open={showPreview} class:zen={zenMode}>
			<div class="editor-scroll" class:zen={zenMode}>
				<!-- Editing banner (edit mode) -->
				{#if editSlug}
					<div class="edit-banner">
						<span class="material-symbols-rounded" aria-hidden="true">edit</span>
						Editing <strong>{editSlug}</strong>
						<a href="/articles/{editSlug}" target="_blank" class="live-link">
							View live ↗
						</a>
					</div>
				{/if}

				<!-- Title input (large, prominent, Medium-style) -->
				<div class="title-section">
					<textarea
						bind:this={titleTextareaEl}
						class="title-input"
						placeholder="Title"
						rows="1"
						bind:value={frontmatter.title}
						oninput={handleTitleResize}
						aria-label="Post title"
					></textarea>
				</div>

				<!-- Block editor -->
				<div class="blocks-area">
					<BlockEditor
						bind:this={blockEditorRef}
						bind:blocks
						{onBlocksChange}
					/>
					<BlockToolbar onAdd={addBlock} />
				</div>
			</div>
		</div>

		<!-- Preview panel -->
		{#if showPreview}
			<div class="preview-area">
				<MarkdownPreview {frontmatter} {blocks} />
			</div>
		{/if}

		<!-- Frontmatter panel (hidden in Zen mode) -->
		{#if !zenMode}
			<FrontmatterPanel bind:frontmatter {editSlug} />
		{/if}
	</div>

	<!-- Toast notification -->
	{#if toast}
		<div class="toast" class:success={toast.type === 'success'} class:error={toast.type === 'error'} role="status" aria-live="polite">
			<span class="material-symbols-rounded" aria-hidden="true">
				{toast.type === 'success' ? 'check_circle' : 'error'}
			</span>
			<span>{toast.message}</span>
			{#if toast.type === 'success' && editSlug}
				<a href="/articles/{editSlug}" target="_blank" class="toast-link">View →</a>
			{/if}
			<button type="button" class="toast-close" onclick={() => (toast = null)} aria-label="Dismiss">
				<span class="material-symbols-rounded" aria-hidden="true">close</span>
			</button>
		</div>
	{/if}
</div>

<style>
	:global(body) { overflow: hidden; }

	.writer-root {
		height: 100vh;
		display: flex;
		flex-direction: column;
		background: var(--md-sys-color-background);
		overflow: hidden;
	}

	.writer-body {
		display: flex;
		flex: 1;
		overflow: hidden;
	}

	/* ── Editor area ── */
	.editor-area {
		flex: 1;
		overflow-y: auto;
		background: var(--md-sys-color-background);
		transition: flex var(--motion-duration-medium1) var(--motion-easing-standard);
	}
	.editor-area.preview-open { flex: 1; }

	.editor-scroll {
		max-width: 740px;
		margin: 0 auto;
		padding: var(--space-10) var(--space-6) var(--space-20);
		min-height: 100%;
		transition: max-width 0.25s ease;
	}
	.editor-scroll.zen {
		max-width: 780px;
		padding-top: var(--space-12);
	}

	/* Edit mode banner */
	.edit-banner {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-2) var(--space-4);
		background: rgba(108, 92, 231, 0.08);
		border-radius: var(--md-sys-shape-corner-medium);
		border: 1px solid rgba(108, 92, 231, 0.2);
		font-size: 0.85rem;
		color: #a29bfe;
		margin-bottom: var(--space-6);
	}
	.edit-banner .material-symbols-rounded { font-size: 16px; }
	.live-link {
		margin-left: auto;
		color: #a29bfe;
		text-decoration: none;
		font-weight: 600;
	}
	.live-link:hover { text-decoration: underline; }

	/* Title */
	.title-section { margin-bottom: var(--space-6); }
	.title-input {
		width: 100%;
		font-size: 2.4rem;
		font-weight: 800;
		line-height: 1.25;
		letter-spacing: -0.03em;
		color: var(--md-sys-color-on-surface);
		outline: none;
		caret-color: #6c5ce7;
		background: transparent;
		border: none;
		border-bottom: 2px solid transparent;
		padding: 0 0 var(--space-3) 0;
		margin: 0;
		resize: none;
		overflow: hidden;
		font-family: inherit;
		box-sizing: border-box;
		display: block;
		transition: border-color var(--motion-duration-short3) ease;
	}
	.title-input:focus { border-bottom-color: rgba(108, 92, 231, 0.3); }
	.title-input::placeholder {
		color: var(--md-sys-color-on-surface-variant);
		opacity: 0.3;
	}

	.blocks-area { display: flex; flex-direction: column; }

	/* ── Preview area ── */
	.preview-area {
		flex: 1;
		border-left: 1px solid var(--md-sys-color-outline-variant);
		overflow-y: auto;
		background: var(--md-sys-color-surface);
	}

	/* ── Toast ── */
	.toast {
		position: fixed;
		bottom: var(--space-6);
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-5);
		border-radius: var(--shape-button);
		font-size: 0.9rem;
		font-weight: 600;
		box-shadow: var(--md-sys-elevation-4);
		z-index: 1000;
		animation: toast-in 0.3s var(--motion-easing-emphasized-decelerate) both;
		max-width: 90vw;
	}
	@keyframes toast-in {
		from { opacity: 0; transform: translateX(-50%) translateY(16px); }
		to   { opacity: 1; transform: translateX(-50%) translateY(0); }
	}
	.toast.success {
		background: var(--md-sys-color-inverse-surface);
		color: var(--md-sys-color-inverse-on-surface);
	}
	.toast.error {
		background: var(--md-sys-color-error);
		color: var(--md-sys-color-on-error);
	}
	.toast .material-symbols-rounded { font-size: 20px; }
	.toast-link {
		color: inherit;
		font-weight: 700;
		text-decoration: underline;
		white-space: nowrap;
	}
	.toast-close {
		background: none;
		border: none;
		cursor: pointer;
		color: inherit;
		opacity: 0.7;
		display: flex;
		padding: 0;
		margin-left: var(--space-2);
		transition: opacity var(--motion-duration-short2) ease;
	}
	.toast-close:hover { opacity: 1; }
	.toast-close .material-symbols-rounded { font-size: 18px; }

	/* Responsive */
	@media (max-width: 768px) {
		.editor-scroll { padding: var(--space-5) var(--space-5) var(--space-12); }
		.title-input { font-size: 1.8rem; }
		.preview-area { display: none; }
	}
</style>
