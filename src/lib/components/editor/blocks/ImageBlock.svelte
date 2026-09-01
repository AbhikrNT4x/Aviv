<script lang="ts">
	import type { Block } from '$lib/utils/editor-types.js';

	let { block, onUpdate }: {
		block: Block;
		onUpdate: (id: string, content: string, meta?: Block['meta']) => void;
	} = $props();

	let mode = $state<'upload' | 'url'>(block.content ? 'url' : 'upload');
	let imageUrl = $state(block.content);
	let altText = $state(block.meta?.alt ?? '');
	let uploading = $state(false);
	let uploadError = $state('');
	let isDragging = $state(false);

	const ALLOWED = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif'];
	const MAX_SIZE = 5 * 1024 * 1024;

	async function uploadFile(file: File) {
		// Client-side pre-validation (UX only; server enforces again)
		if (!ALLOWED.includes(file.type)) {
			uploadError = 'Only JPEG, PNG, GIF, WebP, or AVIF images are allowed.';
			return;
		}
		if (file.size > MAX_SIZE) {
			uploadError = 'File must be under 5 MB.';
			return;
		}

		uploadError = '';
		uploading = true;

		try {
			const fd = new FormData();
			fd.append('file', file);
			const res = await fetch('/write/upload', { method: 'POST', body: fd });

			if (!res.ok) {
				const err = await res.json().catch(() => ({ message: 'Upload failed' }));
				uploadError = err.message ?? 'Upload failed';
				return;
			}

			const { url } = await res.json();
			imageUrl = url;
			onUpdate(block.id, url, { alt: altText });
		} finally {
			uploading = false;
		}
	}

	function handleFileInput(e: Event) {
		const file = (e.target as HTMLInputElement).files?.[0];
		if (file) uploadFile(file);
	}

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		isDragging = false;
		const file = e.dataTransfer?.files[0];
		if (file) uploadFile(file);
	}

	function handleUrlInput(e: Event) {
		imageUrl = (e.target as HTMLInputElement).value;
		onUpdate(block.id, imageUrl, { alt: altText });
	}

	function handleAltInput(e: Event) {
		altText = (e.target as HTMLInputElement).value;
		onUpdate(block.id, imageUrl, { alt: altText });
	}
</script>

<div class="image-block">
	<!-- Mode tabs -->
	<div class="mode-tabs" role="tablist">
		<button
			role="tab"
			type="button"
			class="tab"
			class:active={mode === 'upload'}
			aria-selected={mode === 'upload'}
			onclick={() => (mode = 'upload')}
		>
			<span class="material-symbols-rounded" aria-hidden="true">upload</span> Upload
		</button>
		<button
			role="tab"
			type="button"
			class="tab"
			class:active={mode === 'url'}
			aria-selected={mode === 'url'}
			onclick={() => (mode = 'url')}
		>
			<span class="material-symbols-rounded" aria-hidden="true">link</span> URL
		</button>
	</div>

	<!-- Upload zone -->
	{#if mode === 'upload'}
		<label
			class="drop-zone"
			class:dragging={isDragging}
			class:has-image={!!imageUrl}
			ondragover={(e) => { e.preventDefault(); isDragging = true; }}
			ondragleave={() => (isDragging = false)}
			ondrop={handleDrop}
		>
			{#if uploading}
				<div class="upload-state">
					<span class="spinner" aria-hidden="true"></span>
					<span>Uploading…</span>
				</div>
			{:else if imageUrl}
				<img src={imageUrl} alt={altText || 'Uploaded image'} class="preview-img" />
				<div class="re-upload-hint">Click or drag to replace</div>
			{:else}
				<div class="upload-state">
					<span class="material-symbols-rounded upload-icon" aria-hidden="true">add_photo_alternate</span>
					<span>Drag & drop or <span class="link">click to upload</span></span>
					<span class="hint">JPEG, PNG, GIF, WebP, AVIF · max 5 MB</span>
				</div>
			{/if}
			<input
				type="file"
				accept="image/jpeg,image/png,image/gif,image/webp,image/avif"
				class="file-input"
				onchange={handleFileInput}
				aria-label="Upload image"
			/>
		</label>
	{:else}
		<div class="url-section">
			<div class="field-wrap">
				<span class="material-symbols-rounded field-icon" aria-hidden="true">image</span>
				<input
					type="url"
					class="url-input"
					placeholder="https://example.com/image.jpg or /uploads/..."
					value={imageUrl}
					oninput={handleUrlInput}
					aria-label="Image URL"
				/>
			</div>
			{#if imageUrl}
				<img src={imageUrl} alt={altText || 'Preview'} class="preview-img url-preview" />
			{/if}
		</div>
	{/if}

	<!-- Error -->
	{#if uploadError}
		<div class="error" role="alert">
			<span class="material-symbols-rounded" aria-hidden="true">error</span>
			{uploadError}
		</div>
	{/if}

	<!-- Alt text -->
	<div class="alt-row">
		<span class="material-symbols-rounded alt-icon" aria-hidden="true">text_fields</span>
		<input
			type="text"
			class="alt-input"
			placeholder="Alt text (describe the image for accessibility)"
			value={altText}
			oninput={handleAltInput}
			aria-label="Image alt text"
		/>
	</div>
</div>

<style>
	.image-block {
		width: 100%;
		border-radius: var(--md-sys-shape-corner-large);
		border: 1.5px solid var(--md-sys-color-outline-variant);
		overflow: hidden;
		background: var(--md-sys-color-surface-container-low);
	}

	/* Tabs */
	.mode-tabs {
		display: flex;
		border-bottom: 1px solid var(--md-sys-color-outline-variant);
		background: var(--md-sys-color-surface-container);
	}
	.tab {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: var(--space-2) var(--space-5);
		border: none;
		background: none;
		cursor: pointer;
		font-size: 0.82rem;
		font-weight: 600;
		font-family: inherit;
		color: var(--md-sys-color-on-surface-variant);
		border-bottom: 2px solid transparent;
		margin-bottom: -1px;
		transition: color var(--motion-duration-short2) ease, border-color var(--motion-duration-short2) ease;
	}
	.tab:hover { color: var(--md-sys-color-on-surface); }
	.tab.active { color: #6c5ce7; border-bottom-color: #6c5ce7; }
	.tab .material-symbols-rounded { font-size: 16px; }

	/* Drop zone */
	.drop-zone {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 160px;
		cursor: pointer;
		position: relative;
		transition: background var(--motion-duration-short3) ease;
		padding: var(--space-4);
	}
	.drop-zone:hover { background: var(--md-sys-color-surface-container); }
	.drop-zone.dragging { background: rgba(108, 92, 231, 0.08); outline: 2px dashed #6c5ce7; outline-offset: -2px; }

	.upload-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-2);
		color: var(--md-sys-color-on-surface-variant);
		text-align: center;
	}
	.upload-icon { font-size: 40px; opacity: 0.5; }
	.link { color: #6c5ce7; font-weight: 600; }
	.hint { font-size: 0.75rem; opacity: 0.6; }

	.preview-img {
		max-width: 100%;
		max-height: 280px;
		object-fit: contain;
		border-radius: var(--md-sys-shape-corner-medium);
	}
	.re-upload-hint {
		font-size: 0.75rem;
		color: var(--md-sys-color-on-surface-variant);
		opacity: 0.6;
		margin-top: var(--space-2);
	}
	.file-input { display: none; }

	/* Spinner */
	.spinner {
		width: 28px;
		height: 28px;
		border: 3px solid rgba(108, 92, 231, 0.2);
		border-top-color: #6c5ce7;
		border-radius: 50%;
		animation: spin 0.7s linear infinite;
	}
	@keyframes spin { to { transform: rotate(360deg); } }

	/* URL mode */
	.url-section { padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-3); }
	.field-wrap { display: flex; align-items: center; position: relative; }
	.field-icon { position: absolute; left: 12px; color: var(--md-sys-color-on-surface-variant); font-size: 18px; pointer-events: none; }
	.url-input {
		width: 100%;
		padding: 10px 12px 10px 40px;
		border-radius: var(--md-sys-shape-corner-medium);
		border: 1.5px solid var(--md-sys-color-outline-variant);
		background: var(--md-sys-color-surface-container);
		color: var(--md-sys-color-on-surface);
		font-size: 0.9rem;
		font-family: inherit;
		outline: none;
		transition: border-color var(--motion-duration-short3) ease;
	}
	.url-input:focus { border-color: #6c5ce7; }
	.url-preview { max-height: 200px; }

	/* Error */
	.error {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin: 0 var(--space-4) var(--space-2);
		padding: var(--space-2) var(--space-3);
		background: var(--md-sys-color-error-container);
		color: var(--md-sys-color-on-error-container);
		border-radius: var(--md-sys-shape-corner-small);
		font-size: 0.82rem;
	}
	.error .material-symbols-rounded { font-size: 16px; }

	/* Alt text */
	.alt-row {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-4);
		border-top: 1px solid var(--md-sys-color-outline-variant);
		background: var(--md-sys-color-surface-container);
	}
	.alt-icon { font-size: 16px; color: var(--md-sys-color-on-surface-variant); }
	.alt-input {
		flex: 1;
		border: none;
		background: none;
		outline: none;
		font-size: 0.85rem;
		font-family: inherit;
		color: var(--md-sys-color-on-surface-variant);
	}
	.alt-input::placeholder { opacity: 0.6; }
</style>
