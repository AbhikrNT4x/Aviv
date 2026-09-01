<script lang="ts">
	import type { Block } from '$lib/utils/editor-types.js';

	const LANGUAGES = [
		'javascript', 'typescript', 'svelte', 'css', 'html',
		'bash', 'shell', 'python', 'rust', 'go', 'kotlin',
		'json', 'yaml', 'markdown', 'sql', 'text'
	];

	let { block, onUpdate }: {
		block: Block;
		onUpdate: (id: string, content: string, meta?: Block['meta']) => void;
	} = $props();

	let lang = $state(block.meta?.language ?? 'typescript');
	let code = $state(block.content);

	function handleInput(e: Event) {
		code = (e.target as HTMLTextAreaElement).value;
		onUpdate(block.id, code, { language: lang });
	}

	function handleLangChange(e: Event) {
		lang = (e.target as HTMLSelectElement).value;
		onUpdate(block.id, code, { language: lang });
	}

	function handleKeydown(e: KeyboardEvent) {
		// Tab → 2 spaces (prevent focus loss)
		if (e.key === 'Tab') {
			e.preventDefault();
			const ta = e.target as HTMLTextAreaElement;
			const start = ta.selectionStart;
			const end = ta.selectionEnd;
			ta.value = ta.value.slice(0, start) + '  ' + ta.value.slice(end);
			ta.selectionStart = ta.selectionEnd = start + 2;
			code = ta.value;
			onUpdate(block.id, code, { language: lang });
		}
	}

	// Auto-resize textarea
	function autoResize(node: HTMLTextAreaElement) {
		function resize() {
			node.style.height = 'auto';
			node.style.height = node.scrollHeight + 'px';
		}
		resize();
		node.addEventListener('input', resize);
		return { destroy: () => node.removeEventListener('input', resize) };
	}

	const lineCount = $derived(code.split('\n').length);
</script>

<div class="code-block">
	<!-- Header: lang selector + line count -->
	<div class="code-header">
		<div class="lang-wrap">
			<span class="material-symbols-rounded lang-icon" aria-hidden="true">code</span>
			<select
				class="lang-select"
				value={lang}
				onchange={handleLangChange}
				aria-label="Programming language"
			>
				{#each LANGUAGES as l}
					<option value={l}>{l}</option>
				{/each}
			</select>
		</div>
		<span class="line-count">{lineCount} {lineCount === 1 ? 'line' : 'lines'}</span>
	</div>

	<!-- Code textarea -->
	<textarea
		class="code-textarea"
		spellcheck="false"
		autocapitalize="none"
		aria-label="Code content"
		bind:value={code}
		oninput={handleInput}
		onkeydown={handleKeydown}
		use:autoResize
	></textarea>
</div>

<style>
	.code-block {
		width: 100%;
		border-radius: var(--md-sys-shape-corner-large);
		overflow: hidden;
		border: 1.5px solid var(--md-sys-color-outline-variant);
		background: var(--md-sys-color-surface-container-low);
	}

	.code-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--space-2) var(--space-4);
		background: var(--md-sys-color-surface-container);
		border-bottom: 1px solid var(--md-sys-color-outline-variant);
	}

	.lang-wrap {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}
	.lang-icon {
		font-size: 16px;
		color: var(--md-sys-color-on-surface-variant);
	}
	.lang-select {
		background: none;
		border: none;
		font-size: 0.82rem;
		font-weight: 600;
		color: #a29bfe;
		cursor: pointer;
		font-family: 'Roboto Mono', monospace;
		outline: none;
		-webkit-appearance: none;
		padding: 2px 4px;
	}

	.line-count {
		font-size: 0.75rem;
		color: var(--md-sys-color-on-surface-variant);
		opacity: 0.6;
		font-family: 'Roboto Mono', monospace;
	}

	.code-textarea {
		width: 100%;
		min-height: 80px;
		padding: var(--space-4) var(--space-5);
		background: transparent;
		border: none;
		outline: none;
		resize: none;
		font-family: 'Roboto Mono', 'Courier New', monospace;
		font-size: 0.9rem;
		line-height: 1.6;
		color: var(--md-sys-color-on-surface);
		caret-color: #a29bfe;
		tab-size: 2;
		overflow: hidden;
	}
</style>
