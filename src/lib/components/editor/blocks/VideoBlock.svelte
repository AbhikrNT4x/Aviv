<script lang="ts">
	import type { Block } from '$lib/utils/editor-types.js';

	let { block, onUpdate }: {
		block: Block;
		onUpdate: (id: string, content: string, meta?: Block['meta']) => void;
	} = $props();

	let rawInput = $state('');
	let videoId = $state(block.content);
	let title = $state(block.meta?.videoTitle ?? '');
	let error = $state('');

	/** Extract YouTube video ID from any YouTube URL format or bare ID */
	function extractId(input: string): string | null {
		input = input.trim();
		// Already a bare ID (11 chars)
		if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;
		// youtu.be/ID
		const short = input.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
		if (short) return short[1];
		// youtube.com/watch?v=ID
		const long = input.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
		if (long) return long[1];
		// youtube.com/embed/ID
		const embed = input.match(/embed\/([a-zA-Z0-9_-]{11})/);
		if (embed) return embed[1];
		return null;
	}

	function handleUrlInput(e: Event) {
		rawInput = (e.target as HTMLInputElement).value;
		const id = extractId(rawInput);
		if (rawInput && !id) {
			error = 'Could not extract a YouTube video ID from this URL.';
			videoId = '';
		} else {
			error = '';
			videoId = id ?? '';
			onUpdate(block.id, videoId, { videoTitle: title });
		}
	}

	function handleTitleInput(e: Event) {
		title = (e.target as HTMLInputElement).value;
		onUpdate(block.id, videoId, { videoTitle: title });
	}

	// Pre-fill the input if editing an existing block
	$effect(() => {
		if (block.content && !rawInput) {
			rawInput = `https://youtu.be/${block.content}`;
			videoId = block.content;
		}
	});

	const thumbnailUrl = $derived(
		videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : ''
	);
	const embedUrl = $derived(
		videoId ? `https://www.youtube.com/embed/${videoId}` : ''
	);
</script>

<div class="video-block">
	<div class="video-header">
		<span class="yt-badge" aria-hidden="true">
			<svg width="16" height="11" viewBox="0 0 24 17" fill="none" xmlns="http://www.w3.org/2000/svg">
				<path d="M23.5 2.7S23.2.8 22.4.1C21.4-.9 20.3-.9 19.8-.9 16.5-1 12 -1 12-1s-4.5 0-7.8.1C3.7-.9 2.6-.9 1.6.1.8.8.5 2.7.5 2.7S.2 4.9.2 7.1v2.1c0 2.2.3 4.4.3 4.4s.3 1.9 1.1 2.6c1 1 2.4 1 3 1.1C6.6 17.4 12 17.4 12 17.4s4.5 0 7.8-.2c.5-.1 1.6-.1 2.6-1.1.8-.7 1.1-2.6 1.1-2.6s.3-2.2.3-4.4V7.1c0-2.2-.3-4.4-.3-4.4z" fill="#FF0000"/>
				<path d="M9.5 12.2V4.8l7 3.7-7 3.7z" fill="white"/>
			</svg>
			YouTube
		</span>
	</div>

	<!-- URL Input -->
	<div class="input-section">
		<div class="field-wrap">
			<span class="material-symbols-rounded field-icon" aria-hidden="true">link</span>
			<input
				type="url"
				class="url-input"
				placeholder="Paste YouTube URL or video ID…"
				value={rawInput}
				oninput={handleUrlInput}
				aria-label="YouTube URL"
			/>
		</div>
		{#if error}
			<div class="error" role="alert">
				<span class="material-symbols-rounded" aria-hidden="true">error</span>
				{error}
			</div>
		{/if}
	</div>

	<!-- Preview -->
	{#if videoId}
		<div class="preview-section">
			<div class="iframe-wrap">
				<iframe
					src={embedUrl}
					title={title || 'YouTube video'}
					frameborder="0"
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
					allowfullscreen
					class="yt-iframe"
					loading="lazy"
				></iframe>
			</div>
			<div class="id-display">
				<span class="material-symbols-rounded" aria-hidden="true">tag</span>
				ID: <code>{videoId}</code>
			</div>
		</div>
	{/if}

	<!-- Title -->
	<div class="title-row">
		<span class="material-symbols-rounded title-icon" aria-hidden="true">title</span>
		<input
			type="text"
			class="title-input"
			placeholder="Video title (optional)"
			value={title}
			oninput={handleTitleInput}
			aria-label="Video title"
		/>
	</div>
</div>

<style>
	.video-block {
		width: 100%;
		border-radius: var(--md-sys-shape-corner-large);
		border: 1.5px solid var(--md-sys-color-outline-variant);
		overflow: hidden;
		background: var(--md-sys-color-surface-container-low);
	}

	.video-header {
		display: flex;
		align-items: center;
		padding: var(--space-2) var(--space-4);
		border-bottom: 1px solid var(--md-sys-color-outline-variant);
		background: var(--md-sys-color-surface-container);
	}
	.yt-badge {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		font-size: 0.82rem;
		font-weight: 700;
		color: #ff4444;
	}

	.input-section { padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-2); }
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
	.url-input:focus { border-color: #ff4444; }

	.error {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: var(--space-2) var(--space-3);
		background: var(--md-sys-color-error-container);
		color: var(--md-sys-color-on-error-container);
		border-radius: var(--md-sys-shape-corner-small);
		font-size: 0.82rem;
	}
	.error .material-symbols-rounded { font-size: 16px; }

	.preview-section { padding: 0 var(--space-4) var(--space-3); display: flex; flex-direction: column; gap: var(--space-2); }
	.iframe-wrap {
		position: relative;
		padding-bottom: 56.25%;
		height: 0;
		border-radius: var(--md-sys-shape-corner-medium);
		overflow: hidden;
	}
	.yt-iframe {
		position: absolute;
		top: 0; left: 0;
		width: 100%; height: 100%;
		border: none;
	}
	.id-display {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 0.78rem;
		color: var(--md-sys-color-on-surface-variant);
		opacity: 0.7;
	}
	.id-display .material-symbols-rounded { font-size: 14px; }
	.id-display code { font-family: 'Roboto Mono', monospace; }

	.title-row {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-4);
		border-top: 1px solid var(--md-sys-color-outline-variant);
		background: var(--md-sys-color-surface-container);
	}
	.title-icon { font-size: 16px; color: var(--md-sys-color-on-surface-variant); }
	.title-input {
		flex: 1;
		border: none;
		background: none;
		outline: none;
		font-size: 0.85rem;
		font-family: inherit;
		color: var(--md-sys-color-on-surface-variant);
	}
</style>
