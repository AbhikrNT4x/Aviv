<script lang="ts">
	import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
	import SFIcon from '$lib/components/SFIcon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import { SITE_NAME } from '$lib/config';
	import type { PageData } from './$types';
	import type { EbookItem } from '$lib/data/ebooks';

	let { data }: { data: PageData } = $props();

	const isDev = $derived(data.isDev ?? false);
	let localEbooks = $state<EbookItem[] | null>(null);
	const ebooks = $derived(localEbooks ?? data.ebooks ?? []);
	let searchQuery = $state('');
	let selectedCategory = $state('All');

	// Upload Modal State (Dev mode only)
	let isUploadOpen = $state(false);
	let selectedFile = $state<File | null>(null);
	let uploadTitle = $state('');
	let uploadCategory = $state('General');
	let uploadDescription = $state('');
	let uploadProgress = $state(0);
	let uploadStatusText = $state('');
	let isUploading = $state(false);
	let uploadError = $state<string | null>(null);
	let toastMessage = $state<string | null>(null);
	let fileInputRef = $state<HTMLInputElement | null>(null);
	let isDragging = $state(false);

	// Extract unique categories
	const categories = $derived([
		'All',
		...Array.from(new Set(ebooks.map((b) => b.category || 'General').filter(Boolean)))
	]);

	const filteredEbooks = $derived(
		ebooks.filter((book) => {
			const matchesCategory =
				selectedCategory === 'All' || (book.category || 'General') === selectedCategory;
			const q = searchQuery.trim().toLowerCase();
			const matchesSearch =
				q === '' ||
				book.title.toLowerCase().includes(q) ||
				(book.subtitle && book.subtitle.toLowerCase().includes(q)) ||
				(book.description && book.description.toLowerCase().includes(q)) ||
				(book.category && book.category.toLowerCase().includes(q));
			return matchesCategory && matchesSearch;
		})
	);

	function showToast(msg: string) {
		toastMessage = msg;
		setTimeout(() => {
			toastMessage = null;
		}, 3500);
	}

	function handleFileSelected(e: Event) {
		const target = e.target as HTMLInputElement;
		const file = target.files?.[0];
		if (file) {
			processSelectedFile(file);
		}
	}

	function processSelectedFile(file: File) {
		if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
			uploadError = 'Please choose a valid .pdf file.';
			return;
		}
		uploadError = null;
		selectedFile = file;
		if (!uploadTitle.trim()) {
			const cleanName = file.name
				.replace(/\.pdf$/i, '')
				.replace(/[-_]+/g, ' ')
				.replace(/\b\w/g, (c) => c.toUpperCase());
			uploadTitle = cleanName;
		}
	}

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		isDragging = false;
		const file = e.dataTransfer?.files?.[0];
		if (file) {
			processSelectedFile(file);
		}
	}

	function handleDragOver(e: DragEvent) {
		e.preventDefault();
		isDragging = true;
	}

	function handleDragLeave() {
		isDragging = false;
	}

	function uploadWithProgress(formData: FormData): Promise<any> {
		return new Promise((resolve, reject) => {
			const xhr = new XMLHttpRequest();
			xhr.open('POST', '/ebooks/upload');

			xhr.upload.onprogress = (e) => {
				if (e.lengthComputable) {
					const pct = Math.round((e.loaded / e.total) * 100);
					uploadProgress = pct;
					const loadedMb = (e.loaded / (1024 * 1024)).toFixed(1);
					const totalMb = (e.total / (1024 * 1024)).toFixed(1);
					uploadStatusText = `Uploading: ${pct}% (${loadedMb} MB / ${totalMb} MB)`;
				}
			};

			xhr.onload = () => {
				if (xhr.status >= 200 && xhr.status < 300) {
					try {
						resolve(JSON.parse(xhr.responseText));
					} catch {
						resolve({});
					}
				} else {
					try {
						const err = JSON.parse(xhr.responseText);
						reject(new Error(err.message || `Upload failed (status ${xhr.status})`));
					} catch {
						reject(new Error(`Upload failed (status ${xhr.status})`));
					}
				}
			};

			xhr.onerror = () => reject(new Error('Network error during upload'));
			xhr.send(formData);
		});
	}

	async function submitUpload(e: SubmitEvent) {
		e.preventDefault();
		if (!selectedFile) {
			uploadError = 'Please select a PDF file first.';
			return;
		}

		isUploading = true;
		uploadProgress = 0;
		uploadStatusText = 'Preparing upload...';
		uploadError = null;

		try {
			const formData = new FormData();
			formData.append('file', selectedFile);
			formData.append('title', uploadTitle.trim());
			formData.append('category', uploadCategory.trim());
			formData.append('description', uploadDescription.trim());

			const result = await uploadWithProgress(formData);

			if (result.item) {
				localEbooks = [result.item, ...ebooks];
				showToast(`"${result.item.title}" added to your library!`);
			}

			// Reset modal
			isUploadOpen = false;
			selectedFile = null;
			uploadTitle = '';
			uploadCategory = 'General';
			uploadDescription = '';
			uploadProgress = 0;
			uploadStatusText = '';
		} catch (err: any) {
			uploadError = err.message || 'Upload failed. Please try again.';
		} finally {
			isUploading = false;
		}
	}

	async function handleDelete(book: EbookItem) {
		if (!confirm(`Are you sure you want to remove "${book.title}"?`)) return;

		try {
			const res = await fetch('/ebooks/upload', {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ fileUrl: book.fileUrl })
			});

			if (res.ok) {
				localEbooks = ebooks.filter((b) => b.fileUrl !== book.fileUrl);
				showToast(`"${book.title}" removed.`);
			} else {
				throw new Error('Failed to delete file.');
			}
		} catch (err: any) {
			alert(err.message || 'Could not delete file.');
		}
	}
	async function handleDownloadClick(e: MouseEvent, book: EbookItem) {
		e.preventDefault();
		const downloadUrl = `/api/download?file=${encodeURIComponent(book.fileUrl)}`;

		try {
			const res = await fetch(downloadUrl);
			if (res.status === 429) {
				const data = await res.json();
				showToast(data.message || 'Download limit reached (10 files / 10 mins). Please wait before retrying.');
				return;
			}
			if (!res.ok) {
				showToast('Could not download file.');
				return;
			}
			const blob = await res.blob();
			const blobUrl = window.URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = blobUrl;
			a.download = book.fileUrl.split('/').pop() || `${book.title}.pdf`;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			window.URL.revokeObjectURL(blobUrl);
		} catch {
			window.location.href = downloadUrl;
		}
	}
</script>

<svelte:head>
	<title>Ebooks & Technical Guides | {SITE_NAME}</title>
	<meta
		name="description"
		content="Technical ebooks, PDFs, and deep-dive engineering handbooks."
	/>
</svelte:head>

<main class="ebooks-page" id="main-content">
	<div class="container">
		<Breadcrumbs
			crumbs={[
				{ label: languageStore.t.nav.overview, href: '/' },
				{ label: 'Ebooks' }
			]}
		/>

		<!-- Page Header -->
		<header class="page-header">
			<div class="header-top">
				<div>
					<div class="header-badge liquid-glass">
						<SFIcon name="ebooks" size={17} />
						<span>PDF Library</span>
					</div>
					<h1 class="display-small">Technical Ebooks & Guides</h1>
					<p class="body-large page-subtitle">
						Personal collection of technical handbooks, architecture guides, and engineering PDFs.
					</p>
				</div>

				{#if isDev}
					<button
						type="button"
						class="btn-primary-upload"
						onclick={() => {
							isUploadOpen = true;
							uploadError = null;
						}}
					>
						<span class="plus-icon">+</span>
						<span>Upload PDF</span>
					</button>
				{/if}
			</div>
		</header>

		<!-- Controls Bar (when ebooks exist) -->
		{#if ebooks.length > 0}
			<div class="controls-bar liquid-glass">
				<div class="search-input-wrap">
					<SFIcon name="search" size={16} />
					<input
						type="search"
						placeholder="Search your PDFs..."
						bind:value={searchQuery}
						class="search-input"
						aria-label="Search PDFs"
					/>
					{#if searchQuery}
						<button
							class="clear-query-btn"
							onclick={() => (searchQuery = '')}
							aria-label="Clear search"
						>
							<SFIcon name="close" size={14} />
						</button>
					{/if}
				</div>

				{#if categories.length > 2}
					<div class="category-pills" role="tablist" aria-label="PDF categories">
						{#each categories as cat}
							<button
								type="button"
								class="pill-btn"
								class:active={selectedCategory === cat}
								onclick={() => (selectedCategory = cat)}
								role="tab"
								aria-selected={selectedCategory === cat}
							>
								{cat}
							</button>
						{/each}
					</div>
				{/if}
			</div>
		{/if}

		<!-- Toast Notification -->
		{#if toastMessage}
			<aside class="download-toast liquid-glass" role="status" aria-live="polite">
				<SFIcon name="check" size={16} color="var(--md-sys-color-primary)" />
				<span>{toastMessage}</span>
			</aside>
		{/if}

		<!-- Empty State when 0 ebooks -->
		{#if ebooks.length === 0}
			<div class="empty-state liquid-glass glow-card">
				<div class="empty-icon-wrap">
					<SFIcon name="ebooks" size={38} />
				</div>
				<h2 class="title-large">No PDFs Available Yet</h2>
				<p class="empty-desc">
					{#if isDev}
						You can upload your PDFs directly using the button below, or drop any <code class="code-pill">.pdf</code> file into the project's <code class="code-pill">static/ebooks/</code> folder.
					{:else}
						Technical guides and handbooks will appear here soon. Check back later for new releases!
					{/if}
				</p>

				{#if isDev}
					<div class="empty-actions">
						<button
							type="button"
							class="btn-primary-large"
							onclick={() => {
								isUploadOpen = true;
								uploadError = null;
							}}
						>
							<span class="plus-icon">+</span>
							<span>Upload Your First PDF</span>
						</button>
					</div>

					<div class="hint-card liquid-glass">
						<div class="hint-title">
							<SFIcon name="folder" size={16} />
							<span>Quick Tip: Adding via File Explorer</span>
						</div>
						<p class="hint-text">
							Drop your PDF into <strong>static/ebooks/</strong> (e.g. <code>static/ebooks/my-guide.pdf</code>). It will automatically be detected and listed here!
						</p>
					</div>
				{/if}
			</div>
		{:else if filteredEbooks.length === 0}
			<div class="empty-state liquid-glass">
				<div class="empty-icon-wrap">
					<SFIcon name="search" size={32} />
				</div>
				<h3 class="title-medium">No matching PDFs found</h3>
				<p class="empty-desc">No files matched your search or category filter.</p>
				<button
					type="button"
					class="btn-reset"
					onclick={() => {
						selectedCategory = 'All';
						searchQuery = '';
					}}
				>
					Reset Filters
				</button>
			</div>
		{:else}
			<!-- Ebooks / PDFs Grid (Shown in both Dev and Production) -->
			<div class="ebooks-grid">
				{#each filteredEbooks as book (book.fileUrl)}
					<article class="ebook-card liquid-glass glow-card">
						<div class="card-header">
							<div class="pdf-icon-badge">
								<SFIcon name="ebooks" size={24} />
							</div>
							<div class="badges-row">
								{#if book.category}
									<span class="category-pill">{book.category}</span>
								{/if}
								{#if book.fileSize}
									<span class="size-pill">{book.fileSize}</span>
								{/if}
							</div>
						</div>

						<div class="card-body">
							<h2 class="book-title">{book.title}</h2>
							{#if book.description}
								<p class="book-desc">{book.description}</p>
							{/if}
						</div>

						<div class="card-footer">
							<div class="action-buttons">
								<a
									href="/api/download?file={encodeURIComponent(book.fileUrl)}&mode=view"
									target="_blank"
									rel="noopener noreferrer"
									class="btn-action-primary"
									title="Open PDF in browser"
								>
									<SFIcon name="externalLink" size={15} />
									<span>View PDF</span>
								</a>

								<button
									type="button"
									class="btn-action-secondary"
									onclick={(e) => handleDownloadClick(e, book)}
									title="Download PDF file"
								>
									<SFIcon name="arrowRight" size={15} />
									<span>Download</span>
								</button>

								{#if isDev}
									<button
										type="button"
										class="btn-action-delete"
										onclick={() => handleDelete(book)}
										title="Remove PDF"
										aria-label="Remove PDF"
									>
										<SFIcon name="close" size={14} />
									</button>
								{/if}
							</div>
						</div>
					</article>
				{/each}
			</div>
		{/if}
	</div>

	<!-- Upload Modal Dialog (Only in Dev Mode) -->
	{#if isDev && isUploadOpen}
		<div
			class="modal-backdrop"
			onclick={(e) => {
				if (e.target === e.currentTarget && !isUploading) isUploadOpen = false;
			}}
			onkeydown={(e) => {
				if (e.key === 'Escape' && !isUploading) isUploadOpen = false;
			}}
			role="dialog"
			tabindex="-1"
			aria-modal="true"
			aria-labelledby="modal-heading"
		>
			<div class="modal-card liquid-glass">
				<div class="modal-header">
					<div class="modal-title-wrap">
						<div class="modal-icon">
							<SFIcon name="ebooks" size={20} />
						</div>
						<h2 id="modal-heading" class="title-medium">Upload PDF Guide</h2>
					</div>
					<button
						type="button"
						class="btn-close-modal"
						onclick={() => (isUploadOpen = false)}
						disabled={isUploading}
						aria-label="Close dialog"
					>
						<SFIcon name="close" size={18} />
					</button>
				</div>

				<form onsubmit={submitUpload} class="modal-form">
					<!-- Dropzone -->
					<div
						class="dropzone"
						class:dragging={isDragging}
						class:has-file={!!selectedFile}
						ondragover={handleDragOver}
						ondragleave={handleDragLeave}
						ondrop={handleDrop}
						onclick={() => fileInputRef?.click()}
						role="button"
						tabindex="0"
						onkeydown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') fileInputRef?.click();
						}}
					>
						<input
							type="file"
							accept=".pdf,application/pdf"
							bind:this={fileInputRef}
							onchange={handleFileSelected}
							class="file-input-hidden"
						/>

						{#if selectedFile}
							<div class="file-chosen-info">
								<div class="file-icon-check">
									<SFIcon name="check" size={20} color="var(--md-sys-color-primary)" />
								</div>
								<div>
									<p class="file-name">{selectedFile.name}</p>
									<p class="file-size">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
								</div>
							</div>
							<span class="change-file-hint">Click or drop another file to change</span>
						{:else}
							<div class="dropzone-prompt">
								<SFIcon name="arrowUp" size={26} color="var(--md-sys-color-primary)" />
								<p class="dropzone-text">
									<strong>Click to select a PDF</strong> or drag & drop here
								</p>
								<p class="dropzone-sub">Accepts .pdf files up to 150MB</p>
							</div>
						{/if}
					</div>

					{#if uploadError}
						<div class="error-banner">
							<span>{uploadError}</span>
						</div>
					{/if}

					<!-- Inputs -->
					<div class="form-group">
						<label for="pdf-title">Title</label>
						<input
							id="pdf-title"
							type="text"
							placeholder="e.g. Windows Internals Architecture"
							bind:value={uploadTitle}
							required
							class="text-input"
						/>
					</div>

					<div class="form-group">
						<label for="pdf-category">Category</label>
						<input
							id="pdf-category"
							type="text"
							placeholder="e.g. Systems, Reverse Engineering, Security"
							bind:value={uploadCategory}
							class="text-input"
						/>
					</div>

					<div class="form-group">
						<label for="pdf-desc">Description (Optional)</label>
						<textarea
							id="pdf-desc"
							rows="2"
							placeholder="Brief notes or overview of the PDF..."
							bind:value={uploadDescription}
							class="text-input textarea"
						></textarea>
					</div>

					{#if isUploading}
						<div class="progress-container">
							<div class="progress-bar-wrap">
								<div class="progress-bar-fill" style="width: {uploadProgress}%"></div>
							</div>
							<p class="progress-text">{uploadStatusText || `Uploading... ${uploadProgress}%`}</p>
						</div>
					{/if}

					<div class="modal-actions">
						<button
							type="button"
							class="btn-cancel"
							onclick={() => (isUploadOpen = false)}
							disabled={isUploading}
						>
							Cancel
						</button>

						<button
							type="submit"
							class="btn-submit"
							disabled={!selectedFile || isUploading}
						>
							{#if isUploading}
								<span>Uploading...</span>
							{:else}
								<span>Upload to Library</span>
							{/if}
						</button>
					</div>
				</form>
			</div>
		</div>
	{/if}
</main>

<style>
	.ebooks-page {
		padding-top: calc(var(--app-bar-height, 68px) + var(--space-8));
		padding-bottom: var(--space-16);
		min-height: 100vh;
	}

	.container {
		max-width: 1160px;
		margin: 0 auto;
		padding: 0 var(--space-6);
	}

	/* Header */
	.page-header {
		margin-top: var(--space-4);
		margin-bottom: var(--space-8);
	}

	.header-top {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	@media (min-width: 768px) {
		.header-top {
			flex-direction: row;
			align-items: flex-end;
			justify-content: space-between;
		}
	}

	.header-badge {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 6px 14px;
		border-radius: var(--md-sys-shape-corner-full);
		font-size: 13px;
		font-weight: 500;
		color: var(--md-sys-color-primary);
		margin-bottom: var(--space-4);
	}

	.page-subtitle {
		margin-top: var(--space-3);
		color: var(--md-sys-color-on-surface-variant);
		max-width: 600px;
		line-height: 1.6;
	}

	.btn-primary-upload {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 10px 22px;
		border-radius: var(--md-sys-shape-corner-full);
		background: var(--md-sys-color-on-surface);
		color: var(--md-sys-color-surface);
		font-size: 14px;
		font-weight: 600;
		border: none;
		cursor: pointer;
		transition: opacity 0.2s ease, transform 0.2s ease;
		flex-shrink: 0;
	}

	.btn-primary-upload:hover {
		opacity: 0.92;
		transform: translateY(-1px);
	}

	.plus-icon {
		font-size: 17px;
		line-height: 1;
	}

	/* Controls Bar */
	.controls-bar {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		padding: var(--space-3) var(--space-4);
		border-radius: var(--radius-2xl, 20px);
		margin-bottom: var(--space-8);
	}

	@media (min-width: 768px) {
		.controls-bar {
			flex-direction: row;
			align-items: center;
			justify-content: space-between;
		}
	}

	.search-input-wrap {
		display: flex;
		align-items: center;
		gap: 8px;
		background: rgba(140, 140, 145, 0.08);
		border: 1px solid var(--liquid-glass-border);
		border-radius: var(--md-sys-shape-corner-full);
		padding: 8px 14px;
		flex: 1;
		max-width: 440px;
		color: var(--md-sys-color-on-surface-variant);
	}

	.search-input {
		background: transparent;
		border: none;
		outline: none;
		width: 100%;
		font-size: 14px;
		color: var(--md-sys-color-on-surface);
	}

	.clear-query-btn {
		background: transparent;
		border: none;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--md-sys-color-on-surface-variant);
	}

	.category-pills {
		display: flex;
		align-items: center;
		gap: 6px;
		overflow-x: auto;
		scrollbar-width: none;
	}

	.category-pills::-webkit-scrollbar {
		display: none;
	}

	.pill-btn {
		background: transparent;
		border: 1px solid var(--liquid-glass-border);
		border-radius: var(--md-sys-shape-corner-full);
		padding: 6px 14px;
		font-size: 13px;
		font-weight: 500;
		color: var(--md-sys-color-on-surface-variant);
		cursor: pointer;
		white-space: nowrap;
		transition: all 0.2s ease;
	}

	.pill-btn:hover {
		background: rgba(140, 140, 145, 0.12);
		color: var(--md-sys-color-on-surface);
	}

	.pill-btn.active {
		background: var(--md-sys-color-on-surface);
		border-color: var(--md-sys-color-on-surface);
		color: var(--md-sys-color-surface);
	}

	/* Toast Notification */
	.download-toast {
		position: fixed;
		bottom: 24px;
		right: 24px;
		z-index: 1000;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 12px 18px;
		border-radius: var(--md-sys-shape-corner-full);
		font-size: 14px;
		font-weight: 500;
		color: var(--md-sys-color-on-surface);
		box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2);
		animation: slideUp 0.25s ease-out;
	}

	@keyframes slideUp {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	/* Empty State */
	.empty-state {
		text-align: center;
		padding: var(--space-12) var(--space-6);
		border-radius: var(--radius-2xl, 24px);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-3);
		color: var(--md-sys-color-on-surface-variant);
		margin: var(--space-4) 0;
	}

	.empty-icon-wrap {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 72px;
		height: 72px;
		border-radius: 50%;
		background: rgba(140, 140, 145, 0.12);
		color: var(--md-sys-color-primary);
		border: 1px solid var(--liquid-glass-border);
		margin-bottom: var(--space-2);
	}

	.empty-desc {
		max-width: 520px;
		line-height: 1.6;
		font-size: 15px;
	}

	.code-pill {
		background: rgba(140, 140, 145, 0.16);
		padding: 2px 7px;
		border-radius: 6px;
		font-family: monospace;
		font-size: 13px;
		color: var(--md-sys-color-on-surface);
	}

	.empty-actions {
		margin-top: var(--space-3);
		margin-bottom: var(--space-4);
	}

	.btn-primary-large {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		padding: 13px 28px;
		border-radius: var(--md-sys-shape-corner-full);
		background: var(--md-sys-color-on-surface);
		color: var(--md-sys-color-surface);
		font-size: 15px;
		font-weight: 600;
		border: none;
		cursor: pointer;
		transition: opacity 0.2s ease, transform 0.2s ease;
	}

	.btn-primary-large:hover {
		opacity: 0.92;
		transform: translateY(-2px);
	}

	.hint-card {
		margin-top: var(--space-2);
		padding: 16px 20px;
		border-radius: 16px;
		text-align: left;
		max-width: 560px;
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.hint-title {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 13.5px;
		font-weight: 600;
		color: var(--md-sys-color-on-surface);
	}

	.hint-text {
		font-size: 13px;
		line-height: 1.5;
		color: var(--md-sys-color-on-surface-variant);
		margin: 0;
	}

	.btn-reset {
		margin-top: var(--space-2);
		padding: 8px 18px;
		border-radius: var(--md-sys-shape-corner-full);
		background: var(--md-sys-color-on-surface);
		color: var(--md-sys-color-surface);
		font-size: 13px;
		font-weight: 600;
		border: none;
		cursor: pointer;
	}

	/* Ebooks Grid */
	.ebooks-grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: var(--space-6);
	}

	@media (min-width: 680px) {
		.ebooks-grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (min-width: 1024px) {
		.ebooks-grid {
			grid-template-columns: repeat(3, 1fr);
		}
	}

	.ebook-card {
		display: flex;
		flex-direction: column;
		border-radius: var(--radius-2xl, 20px);
		padding: 22px;
		gap: 16px;
		transition: transform 0.25s var(--motion-easing-standard), box-shadow 0.25s var(--motion-easing-standard);
	}

	.ebook-card:hover {
		transform: translateY(-4px);
		box-shadow: 0 16px 36px rgba(0, 0, 0, 0.12);
	}

	.card-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.pdf-icon-badge {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		border-radius: 12px;
		background: rgba(140, 140, 145, 0.12);
		color: var(--md-sys-color-primary);
		border: 1px solid var(--liquid-glass-border);
	}

	.badges-row {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.category-pill {
		font-size: 11px;
		font-weight: 600;
		padding: 3px 8px;
		border-radius: var(--md-sys-shape-corner-full);
		background: rgba(140, 140, 145, 0.12);
		color: var(--md-sys-color-primary);
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}

	.size-pill {
		font-size: 11px;
		font-weight: 600;
		padding: 3px 8px;
		border-radius: 6px;
		background: rgba(140, 140, 145, 0.08);
		color: var(--md-sys-color-on-surface-variant);
	}

	.card-body {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.book-title {
		font-size: 17px;
		font-weight: 700;
		line-height: 1.35;
		color: var(--md-sys-color-on-surface);
		margin: 0;
	}

	.book-desc {
		font-size: 13.5px;
		line-height: 1.55;
		color: var(--md-sys-color-on-surface-variant);
		margin: 0;
		display: -webkit-box;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.card-footer {
		border-top: 1px solid var(--liquid-glass-border);
		padding-top: 14px;
	}

	.action-buttons {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.btn-action-primary {
		flex: 1;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: 9px 14px;
		border-radius: var(--md-sys-shape-corner-full);
		background: var(--md-sys-color-on-surface);
		color: var(--md-sys-color-surface);
		font-size: 13px;
		font-weight: 600;
		text-decoration: none;
		transition: opacity 0.2s ease;
	}

	.btn-action-primary:hover {
		opacity: 0.9;
	}

	.btn-action-secondary {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: 9px 14px;
		border-radius: var(--md-sys-shape-corner-full);
		background: rgba(140, 140, 145, 0.1);
		color: var(--md-sys-color-on-surface);
		border: 1px solid var(--liquid-glass-border);
		font-size: 13px;
		font-weight: 600;
		text-decoration: none;
		transition: background 0.2s ease;
	}

	.btn-action-secondary:hover {
		background: rgba(140, 140, 145, 0.2);
	}

	.btn-action-delete {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		border-radius: var(--md-sys-shape-corner-full);
		background: transparent;
		color: var(--md-sys-color-on-surface-variant);
		border: 1px solid transparent;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.btn-action-delete:hover {
		background: rgba(239, 68, 68, 0.15);
		color: #ef4444;
		border-color: rgba(239, 68, 68, 0.3);
	}

	/* Modal Backdrop */
	.modal-backdrop {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.65);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		z-index: 1000;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 20px;
		animation: fadeIn 0.2s ease-out;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	.modal-card {
		width: 100%;
		max-width: 520px;
		border-radius: 24px;
		padding: 28px;
		box-shadow: 0 24px 60px rgba(0, 0, 0, 0.3);
		animation: popIn 0.25s cubic-bezier(0.16, 1, 0.3, 1);
	}

	@keyframes popIn {
		from {
			transform: scale(0.96) translateY(8px);
			opacity: 0;
		}
		to {
			transform: scale(1) translateY(0);
			opacity: 1;
		}
	}

	.modal-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 20px;
	}

	.modal-title-wrap {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.modal-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		border-radius: 10px;
		background: rgba(140, 140, 145, 0.14);
		color: var(--md-sys-color-primary);
	}

	.btn-close-modal {
		background: transparent;
		border: none;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--md-sys-color-on-surface-variant);
		width: 32px;
		height: 32px;
		border-radius: 50%;
		transition: background 0.2s ease;
	}

	.btn-close-modal:hover {
		background: rgba(140, 140, 145, 0.15);
	}

	.modal-form {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	/* Dropzone */
	.dropzone {
		border: 2px dashed var(--liquid-glass-border);
		border-radius: 16px;
		padding: 24px;
		text-align: center;
		cursor: pointer;
		background: rgba(140, 140, 145, 0.05);
		transition: all 0.2s ease;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	.dropzone:hover,
	.dropzone.dragging {
		border-color: var(--md-sys-color-primary);
		background: rgba(140, 140, 145, 0.1);
	}

	.dropzone.has-file {
		border-style: solid;
		border-color: var(--liquid-glass-border);
		background: rgba(140, 140, 145, 0.08);
	}

	.file-input-hidden {
		display: none;
	}

	.dropzone-prompt {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
	}

	.dropzone-text {
		font-size: 14px;
		color: var(--md-sys-color-on-surface);
		margin: 0;
	}

	.dropzone-sub {
		font-size: 12px;
		color: var(--md-sys-color-on-surface-variant);
		margin: 0;
	}

	.file-chosen-info {
		display: flex;
		align-items: center;
		gap: 12px;
		text-align: left;
	}

	.file-icon-check {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		background: rgba(140, 140, 145, 0.15);
	}

	.file-name {
		font-size: 14px;
		font-weight: 600;
		color: var(--md-sys-color-on-surface);
		margin: 0;
	}

	.file-size {
		font-size: 12px;
		color: var(--md-sys-color-on-surface-variant);
		margin: 0;
	}

	.change-file-hint {
		margin-top: 8px;
		font-size: 11.5px;
		color: var(--md-sys-color-primary);
	}

	.error-banner {
		padding: 10px 14px;
		border-radius: 10px;
		background: rgba(239, 68, 68, 0.15);
		border: 1px solid rgba(239, 68, 68, 0.3);
		color: #ef4444;
		font-size: 13px;
	}

	.form-group {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.form-group label {
		font-size: 13px;
		font-weight: 600;
		color: var(--md-sys-color-on-surface);
	}

	.text-input {
		background: rgba(140, 140, 145, 0.08);
		border: 1px solid var(--liquid-glass-border);
		border-radius: 12px;
		padding: 10px 14px;
		font-size: 14px;
		color: var(--md-sys-color-on-surface);
		outline: none;
		transition: border-color 0.2s ease;
	}

	.text-input:focus {
		border-color: var(--md-sys-color-primary);
	}

	.textarea {
		resize: vertical;
		font-family: inherit;
	}

	.modal-actions {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 10px;
		margin-top: 8px;
	}

	.btn-cancel {
		padding: 9px 18px;
		border-radius: var(--md-sys-shape-corner-full);
		background: transparent;
		border: 1px solid var(--liquid-glass-border);
		color: var(--md-sys-color-on-surface);
		font-size: 13.5px;
		font-weight: 500;
		cursor: pointer;
		transition: background 0.2s ease;
	}

	.btn-cancel:hover {
		background: rgba(140, 140, 145, 0.1);
	}

	.btn-submit {
		padding: 9px 20px;
		border-radius: var(--md-sys-shape-corner-full);
		background: var(--md-sys-color-on-surface);
		border: none;
		color: var(--md-sys-color-surface);
		font-size: 13.5px;
		font-weight: 600;
		cursor: pointer;
		transition: opacity 0.2s ease;
	}

	.btn-submit:hover:not(:disabled) {
		opacity: 0.9;
	}

	.btn-submit:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	/* Progress bar */
	.progress-container {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin: 6px 0;
	}

	.progress-bar-wrap {
		width: 100%;
		height: 8px;
		border-radius: 999px;
		background: rgba(140, 140, 145, 0.15);
		overflow: hidden;
	}

	.progress-bar-fill {
		height: 100%;
		background: var(--md-sys-color-primary);
		border-radius: 999px;
		transition: width 0.15s ease-out;
	}

	.progress-text {
		font-size: 12.5px;
		color: var(--md-sys-color-on-surface-variant);
		margin: 0;
		text-align: center;
		font-weight: 500;
	}
</style>
