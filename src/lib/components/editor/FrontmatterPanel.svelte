<script lang="ts">
	import { categories } from '$lib/data/categories.js';
	import type { Frontmatter } from '$lib/utils/editor-types.js';
	import { slugify } from '$lib/utils/sanitize.js';

	let { frontmatter = $bindable(), editSlug }: {
		frontmatter: Frontmatter;
		editSlug: string | null;
	} = $props();

	let collapsed = $state(false);
	let tagInput = $state('');

	let debouncedSlug = $state(editSlug ?? slugify(frontmatter.title));
	let slugTimer: ReturnType<typeof setTimeout> | null = null;

	// Cover image upload state
	let coverMode = $state<'upload' | 'url'>('upload');
	let coverUploading = $state(false);
	let coverError = $state('');
	let isDraggingCover = $state(false);

	const ALLOWED_IMAGES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif'];
	const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

	async function uploadCover(file: File) {
		if (!ALLOWED_IMAGES.includes(file.type)) {
			coverError = 'Only JPEG, PNG, GIF, WebP, or AVIF images allowed.';
			return;
		}
		if (file.size > MAX_IMAGE_SIZE) {
			coverError = 'File size must be under 5 MB.';
			return;
		}

		coverError = '';
		coverUploading = true;

		try {
			const fd = new FormData();
			fd.append('file', file);
			const res = await fetch('/write/upload', { method: 'POST', body: fd });

			if (!res.ok) {
				const err = await res.json().catch(() => ({ message: 'Upload failed' }));
				coverError = err.message ?? 'Upload failed';
				return;
			}

			const { url } = await res.json();
			frontmatter.image = url;
		} catch (e: any) {
			coverError = e?.message ?? 'Network error while uploading.';
		} finally {
			coverUploading = false;
		}
	}

	function handleCoverFileInput(e: Event) {
		const file = (e.target as HTMLInputElement).files?.[0];
		if (file) uploadCover(file);
	}

	function handleCoverDrop(e: DragEvent) {
		e.preventDefault();
		isDraggingCover = false;
		const file = e.dataTransfer?.files[0];
		if (file) uploadCover(file);
	}

	function removeCover() {
		frontmatter.image = '';
		coverError = '';
	}

	// Debounce slug computation - 300ms after last title keystroke
	$effect(() => {
		const title = frontmatter.title;
		if (slugTimer) clearTimeout(slugTimer);
		slugTimer = setTimeout(() => {
			debouncedSlug = editSlug ?? slugify(title);
		}, 300);
	});

	const slugPreview = $derived(debouncedSlug);

	function addTag(raw: string) {
		const tag = raw.trim().replace(/,/g, '');
		if (tag && !frontmatter.tags.includes(tag)) {
			frontmatter.tags = [...frontmatter.tags, tag];
		}
		tagInput = '';
	}

	function removeTag(tag: string) {
		frontmatter.tags = frontmatter.tags.filter((t) => t !== tag);
	}

	function handleTagKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' || e.key === ',') {
			e.preventDefault();
			addTag(tagInput);
		}
		if (e.key === 'Backspace' && tagInput === '' && frontmatter.tags.length > 0) {
			frontmatter.tags = frontmatter.tags.slice(0, -1);
		}
	}
</script>

<aside class="fm-panel" class:collapsed>
	<!-- Panel header -->
	<div class="panel-header">
		<h2 class="panel-title">
			<span class="material-symbols-rounded" aria-hidden="true">tune</span>
			Post Settings
		</h2>
		<button
			type="button"
			class="collapse-btn"
			onclick={() => (collapsed = !collapsed)}
			aria-label={collapsed ? 'Expand settings panel' : 'Collapse settings panel'}
			aria-expanded={!collapsed}
		>
			<span class="material-symbols-rounded" aria-hidden="true">
				{collapsed ? 'chevron_left' : 'chevron_right'}
			</span>
		</button>
	</div>

	{#if !collapsed}
		<div class="panel-body">
			<!-- Slug preview -->
			{#if slugPreview}
				<div class="slug-preview">
					<span class="slug-label">Slug</span>
					<code class="slug-value">/{slugPreview}</code>
				</div>
			{/if}

			<!-- Title -->
			<div class="field">
				<label for="fm-title" class="field-label">Title <span class="required">*</span></label>
				<input id="fm-title" name="title" type="text" class="field-input" placeholder="Post title…"
					bind:value={frontmatter.title} required />
			</div>

			<!-- Description -->
			<div class="field">
				<label for="fm-desc" class="field-label">Description</label>
				<textarea id="fm-desc" name="description" class="field-input textarea"
					placeholder="A short summary shown in cards and SEO…"
					bind:value={frontmatter.description} rows="3"></textarea>
			</div>

			<!-- Date -->
			<div class="field">
				<label for="fm-date" class="field-label">Publish Date</label>
				<input id="fm-date" name="date" type="date" class="field-input"
					bind:value={frontmatter.date} />
			</div>

			<!-- Category -->
			<div class="field">
				<label for="fm-category" class="field-label">Category</label>
				<select id="fm-category" name="category" class="field-input field-select"
					bind:value={frontmatter.category}>
					{#each categories as cat}
						<option value={cat.name}>{cat.name}</option>
					{/each}
					<option value="Notes">Notes</option>
				</select>
			</div>

			<!-- Author -->
			<div class="field">
				<label for="fm-author" class="field-label">Author</label>
				<input id="fm-author" name="author" type="text" class="field-input"
					bind:value={frontmatter.author} />
			</div>

			<!-- Tags -->
			<div class="field">
				<label class="field-label" for="tag-input">Tags</label>
				<div class="tags-wrap">
					{#each frontmatter.tags as tag}
						<span class="tag-pill">
							{tag}
							<button type="button" class="tag-remove" onclick={() => removeTag(tag)} aria-label="Remove tag {tag}">
								<span class="material-symbols-rounded" aria-hidden="true">close</span>
							</button>
						</span>
					{/each}
					<input
						id="tag-input"
						type="text"
						class="tag-input"
						placeholder={frontmatter.tags.length ? '' : 'Add tags…'}
						bind:value={tagInput}
						onkeydown={handleTagKeydown}
						aria-label="Add tag"
					/>
				</div>
				<p class="field-hint">Press Enter or comma to add</p>
			</div>

			<!-- Cover Image -->
			<div class="field">
				<div class="cover-header">
					<span class="field-label">Cover Image</span>
					<div class="cover-mode-pills">
						<button
							type="button"
							class="mode-pill"
							class:active={coverMode === 'upload'}
							onclick={() => (coverMode = 'upload')}
						>
							Upload
						</button>
						<button
							type="button"
							class="mode-pill"
							class:active={coverMode === 'url'}
							onclick={() => (coverMode = 'url')}
						>
							URL
						</button>
					</div>
				</div>

				{#if frontmatter.image}
					<div class="cover-preview-card">
						<img src={frontmatter.image} alt="Cover preview" class="cover-preview-img" />
						<div class="cover-preview-info">
							<span class="cover-url-text" title={frontmatter.image}>{frontmatter.image}</span>
							<button
								type="button"
								class="cover-delete-btn"
								onclick={removeCover}
								aria-label="Remove cover image"
								title="Remove cover image"
							>
								<span class="material-symbols-rounded">delete</span>
							</button>
						</div>
					</div>
				{:else if coverMode === 'upload'}
					<label
						class="cover-drop-zone"
						class:dragging={isDraggingCover}
						ondragover={(e) => { e.preventDefault(); isDraggingCover = true; }}
						ondragleave={() => (isDraggingCover = false)}
						ondrop={handleCoverDrop}
					>
						{#if coverUploading}
							<div class="cover-upload-state">
								<span class="cover-spinner" aria-hidden="true"></span>
								<span>Uploading cover…</span>
							</div>
						{:else}
							<div class="cover-upload-state">
								<span class="material-symbols-rounded cover-upload-icon" aria-hidden="true">cloud_upload</span>
								<span class="cover-upload-title">Drop cover image or <span class="browse-link">browse</span></span>
								<span class="cover-upload-hint">PNG, JPG, WebP up to 5 MB</span>
							</div>
						{/if}
						<input
							type="file"
							accept="image/jpeg,image/png,image/gif,image/webp,image/avif"
							class="cover-file-input"
							onchange={handleCoverFileInput}
							disabled={coverUploading}
							aria-label="Upload cover image"
						/>
					</label>
				{:else}
					<input
						id="fm-image"
						name="image"
						type="text"
						class="field-input"
						placeholder="/uploads/cover.jpg or https://…"
						bind:value={frontmatter.image}
					/>
				{/if}

				{#if coverError}
					<div class="cover-error-banner" role="alert">
						<span class="material-symbols-rounded">error</span>
						<span>{coverError}</span>
					</div>
				{/if}
			</div>

			<!-- Image Alt -->
			<div class="field">
				<label for="fm-image-alt" class="field-label">Cover Image Alt</label>
				<input id="fm-image-alt" name="imageAlt" type="text" class="field-input"
					placeholder="Describe the cover image…"
					bind:value={frontmatter.imageAlt} />
			</div>

			<!-- Toggles -->
			<div class="toggles">
				<label class="toggle-row" for="fm-published">
					<div class="toggle-info">
						<span class="toggle-label">Published</span>
						<span class="toggle-desc">Visible on the site</span>
					</div>
					<button
						id="fm-published"
						type="button"
						role="switch"
						class="toggle-switch"
						class:on={frontmatter.published}
						aria-checked={frontmatter.published}
						onclick={() => (frontmatter.published = !frontmatter.published)}
					>
						<span class="toggle-thumb"></span>
					</button>
				</label>

				<label class="toggle-row" for="fm-featured">
					<div class="toggle-info">
						<span class="toggle-label">Featured</span>
						<span class="toggle-desc">Shown in the hero section</span>
					</div>
					<button
						id="fm-featured"
						type="button"
						role="switch"
						class="toggle-switch"
						class:on={frontmatter.featured}
						aria-checked={frontmatter.featured}
						onclick={() => (frontmatter.featured = !frontmatter.featured)}
					>
						<span class="toggle-thumb"></span>
					</button>
				</label>
			</div>
		</div>
	{/if}
</aside>

<style>
	.fm-panel {
		width: 300px;
		flex-shrink: 0;
		background: var(--md-sys-color-surface-container-low);
		border-left: 1px solid var(--md-sys-color-outline-variant);
		display: flex;
		flex-direction: column;
		height: 100%;
		overflow-y: auto;
		transition: width var(--motion-duration-medium1) var(--motion-easing-standard);
	}
	.fm-panel.collapsed { width: 48px; overflow: hidden; }

	.panel-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--space-4) var(--space-4);
		border-bottom: 1px solid var(--md-sys-color-outline-variant);
		position: sticky;
		top: 0;
		background: var(--md-sys-color-surface-container-low);
		z-index: 1;
		gap: var(--space-2);
	}
	.panel-title {
		font-size: 0.85rem;
		font-weight: 700;
		color: var(--md-sys-color-on-surface);
		margin: 0;
		display: flex;
		align-items: center;
		gap: var(--space-2);
		white-space: nowrap;
		overflow: hidden;
	}
	.panel-title .material-symbols-rounded { font-size: 18px; color: #a29bfe; }
	.collapse-btn {
		background: none;
		border: none;
		cursor: pointer;
		color: var(--md-sys-color-on-surface-variant);
		display: flex;
		padding: 4px;
		border-radius: 6px;
		flex-shrink: 0;
		transition: background var(--motion-duration-short2) ease;
	}
	.collapse-btn:hover { background: var(--md-sys-color-surface-variant); }

	.panel-body {
		padding: var(--space-4);
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
	}

	/* Slug preview */
	.slug-preview {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: var(--space-2) var(--space-3);
		background: rgba(108, 92, 231, 0.06);
		border-radius: var(--md-sys-shape-corner-small);
		border-left: 3px solid #6c5ce7;
	}
	.slug-label { font-size: 0.7rem; font-weight: 700; color: #a29bfe; text-transform: uppercase; letter-spacing: 0.06em; }
	.slug-value { font-size: 0.8rem; font-family: 'Roboto Mono', monospace; color: var(--md-sys-color-on-surface); word-break: break-all; }

	/* Fields */
	.field { display: flex; flex-direction: column; gap: var(--space-2); }
	.field-label {
		font-size: 0.75rem;
		font-weight: 700;
		color: var(--md-sys-color-on-surface-variant);
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
	.required { color: var(--md-sys-color-error); }
	.field-input {
		padding: var(--space-2) var(--space-3);
		border-radius: var(--md-sys-shape-corner-small);
		border: 1.5px solid var(--md-sys-color-outline-variant);
		background: var(--md-sys-color-surface-container);
		color: var(--md-sys-color-on-surface);
		font-size: 0.88rem;
		font-family: inherit;
		outline: none;
		transition: border-color var(--motion-duration-short3) ease;
		width: 100%;
		box-sizing: border-box;
	}
	.field-input:focus { border-color: #6c5ce7; }
	.textarea { resize: vertical; min-height: 72px; }
	.field-select { cursor: pointer; }
	.field-hint { font-size: 0.72rem; color: var(--md-sys-color-on-surface-variant); margin: 0; opacity: 0.65; }

	/* Tags */
	.tags-wrap {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		padding: var(--space-2);
		border-radius: var(--md-sys-shape-corner-small);
		border: 1.5px solid var(--md-sys-color-outline-variant);
		background: var(--md-sys-color-surface-container);
		min-height: 38px;
		cursor: text;
	}
	.tag-pill {
		display: flex;
		align-items: center;
		gap: 4px;
		padding: 2px 8px 2px 10px;
		background: rgba(108, 92, 231, 0.12);
		color: #a29bfe;
		border-radius: 9999px;
		font-size: 0.78rem;
		font-weight: 600;
	}
	.tag-remove {
		background: none;
		border: none;
		cursor: pointer;
		color: #a29bfe;
		display: flex;
		padding: 0;
		opacity: 0.7;
		transition: opacity var(--motion-duration-short2) ease;
	}
	.tag-remove:hover { opacity: 1; }
	.tag-remove .material-symbols-rounded { font-size: 14px; }
	.tag-input {
		border: none;
		background: none;
		outline: none;
		font-size: 0.85rem;
		font-family: inherit;
		color: var(--md-sys-color-on-surface);
		min-width: 80px;
		flex: 1;
	}

	/* Cover Image Section */
	.cover-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.cover-mode-pills {
		display: flex;
		background: var(--md-sys-color-surface-container);
		border-radius: 9999px;
		padding: 2px;
		border: 1px solid var(--md-sys-color-outline-variant);
	}
	.mode-pill {
		background: none;
		border: none;
		padding: 2px 8px;
		border-radius: 9999px;
		font-size: 0.72rem;
		font-weight: 600;
		cursor: pointer;
		color: var(--md-sys-color-on-surface-variant);
		font-family: inherit;
		transition: background 0.15s ease, color 0.15s ease;
	}
	.mode-pill.active {
		background: #6c5ce7;
		color: #ffffff;
	}

	/* Drop zone */
	.cover-drop-zone {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: var(--space-4) var(--space-3);
		border: 1.5px dashed var(--md-sys-color-outline-variant);
		border-radius: var(--md-sys-shape-corner-medium);
		background: var(--md-sys-color-surface-container);
		cursor: pointer;
		transition: border-color 0.2s ease, background 0.2s ease;
		text-align: center;
	}
	.cover-drop-zone:hover {
		border-color: #6c5ce7;
		background: rgba(108, 92, 231, 0.05);
	}
	.cover-drop-zone.dragging {
		border-color: #6c5ce7;
		background: rgba(108, 92, 231, 0.12);
	}
	.cover-file-input {
		display: none;
	}
	.cover-upload-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
		color: var(--md-sys-color-on-surface-variant);
	}
	.cover-upload-icon {
		font-size: 28px;
		color: #a29bfe;
	}
	.cover-upload-title {
		font-size: 0.8rem;
		font-weight: 500;
		color: var(--md-sys-color-on-surface);
	}
	.browse-link {
		color: #a29bfe;
		text-decoration: underline;
		font-weight: 600;
	}
	.cover-upload-hint {
		font-size: 0.7rem;
		opacity: 0.7;
	}

	/* Upload spinner */
	.cover-spinner {
		width: 20px;
		height: 20px;
		border: 2px solid rgba(108, 92, 231, 0.3);
		border-top-color: #6c5ce7;
		border-radius: 50%;
		animation: spin 0.7s linear infinite;
	}
	@keyframes spin {
		to { transform: rotate(360deg); }
	}

	/* Cover preview card */
	.cover-preview-card {
		position: relative;
		border-radius: var(--md-sys-shape-corner-medium);
		overflow: hidden;
		border: 1px solid var(--md-sys-color-outline-variant);
		background: var(--md-sys-color-surface-container);
	}
	.cover-preview-img {
		width: 100%;
		max-height: 140px;
		object-fit: cover;
		display: block;
	}
	.cover-preview-info {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 6px 8px;
		background: var(--md-sys-color-surface-container-high);
		gap: 6px;
	}
	.cover-url-text {
		font-size: 0.75rem;
		color: var(--md-sys-color-on-surface-variant);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		flex: 1;
		font-family: 'Roboto Mono', monospace;
	}
	.cover-delete-btn {
		background: none;
		border: none;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2px;
		border-radius: 4px;
		color: var(--md-sys-color-error);
		transition: background 0.15s ease;
	}
	.cover-delete-btn:hover {
		background: var(--md-sys-color-error-container);
	}
	.cover-delete-btn .material-symbols-rounded {
		font-size: 16px;
	}

	/* Cover error */
	.cover-error-banner {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 6px 10px;
		border-radius: var(--md-sys-shape-corner-small);
		background: var(--md-sys-color-error-container);
		color: var(--md-sys-color-on-error-container);
		font-size: 0.75rem;
	}
	.cover-error-banner .material-symbols-rounded {
		font-size: 15px;
	}

	/* Toggles */
	.toggles { display: flex; flex-direction: column; gap: var(--space-3); }
	.toggle-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		cursor: pointer;
	}
	.toggle-info { display: flex; flex-direction: column; }
	.toggle-label { font-size: 0.85rem; font-weight: 600; color: var(--md-sys-color-on-surface); }
	.toggle-desc { font-size: 0.75rem; color: var(--md-sys-color-on-surface-variant); opacity: 0.7; }

	.toggle-switch {
		width: 44px;
		height: 26px;
		border-radius: 9999px;
		border: none;
		background: var(--md-sys-color-outline-variant);
		cursor: pointer;
		position: relative;
		flex-shrink: 0;
		transition: background var(--motion-duration-short3) ease;
		padding: 0;
	}
	.toggle-switch.on { background: #6c5ce7; }
	.toggle-thumb {
		position: absolute;
		width: 20px;
		height: 20px;
		border-radius: 50%;
		background: #fff;
		top: 3px;
		left: 3px;
		transition: transform var(--motion-duration-short3) var(--motion-easing-emphasized);
		box-shadow: 0 1px 4px rgba(0,0,0,0.2);
	}
	.toggle-switch.on .toggle-thumb { transform: translateX(18px); }
</style>
