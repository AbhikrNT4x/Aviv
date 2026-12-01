<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { getPublishedPosts } from '$lib/data/posts';
	import { categories } from '$lib/data/categories';
	import { contributions, projects } from '$lib/data/projects';
	import { SITE_EMAIL, SITE_GITHUB } from '$lib/config';
	import SFIcon from '$lib/components/SFIcon.svelte';

	let visible = $state(false);
	onMount(() => {
		setTimeout(() => (visible = true), 50);
	});

	const totalPosts = getPublishedPosts().length;
	const totalCategories = categories.length;

	const quickTopics = [
		{ label: 'Linux', slug: 'linux' },
		{ label: 'Security', slug: 'security' },
		{ label: 'Reverse Engineering', slug: 'reverse engineering' },
		{ label: 'Android', slug: 'android' },
		{ label: 'AI', slug: 'ai' }
	];

	interface TermLine {
		id: number;
		type: 'cmd' | 'out' | 'accent' | 'err';
		text: string;
	}

	let nextId = 1;
	let inputVal = $state('');
	let cmdHistory = $state<string[]>([]);
	let historyIdx = $state(-1);
	let inputEl = $state<HTMLInputElement | null>(null);
	let outputEl = $state<HTMLDivElement | null>(null);

	// Subtle cursor spotlight on the terminal glass card
	let mouseX = $state(50);
	let mouseY = $state(50);
	let isHovering = $state(false);

	let lines = $state<TermLine[]>([
		{ id: nextId++, type: 'cmd', text: 'cat ~/whoami.txt' },
		{ id: nextId++, type: 'out', text: 'daily driver   Parrot Security OS' },
		{ id: nextId++, type: 'out', text: 'into           Reverse Eng, SecOps, Linux' },
		{ id: nextId++, type: 'out', text: 'langs          Python, C++, Lua, Bash' },
		{ id: nextId++, type: 'accent', text: `notebook       ${totalPosts} posts · ${totalCategories} topics · ${contributions.length} PRs` }
	]);

	function scrollToBottom() {
		requestAnimationFrame(() => {
			if (outputEl) {
				outputEl.scrollTop = outputEl.scrollHeight;
			}
		});
	}

	function pushLine(type: TermLine['type'], text: string) {
		lines = [...lines, { id: nextId++, type, text }];
	}

	function runCommand(raw: string) {
		const trimmed = raw.trim();
		if (!trimmed) return;

		cmdHistory = [trimmed, ...cmdHistory.slice(0, 19)];
		historyIdx = -1;
		pushLine('cmd', trimmed);

		const parts = trimmed.split(/\s+/);
		const cmd = parts[0].toLowerCase();
		const arg = parts[1]?.toLowerCase() ?? '';

		switch (cmd) {
			case 'help':
			case '?':
				pushLine('accent', 'commands: whoami, prs, projects, skills, ls, cd <dir>, clear');
				break;
			case 'whoami':
				pushLine('out', 'Abhishek Kumar (AbhikrNT4x)');
				pushLine('out', 'B.Tech CSE (Cybersecurity) · Parrot Security OS');
				pushLine('accent', `contact: ${SITE_EMAIL}`);
				break;
			case 'prs':
			case 'contrib':
				for (const pr of contributions) {
					pushLine('accent', `${pr.repo}${pr.prNumber} [${pr.date}] ${pr.title}`);
				}
				break;
			case 'projects':
				for (const p of projects) {
					pushLine('out', `${p.name} (${p.language})`);
				}
				break;
			case 'skills':
				pushLine('out', 'langs: Python, C++, Lua, Bash');
				pushLine('out', 're/dyn: IDA Pro, Ghidra, Frida, dnSpy');
				pushLine('out', 'sec: OWASP Top 10, TCP/IP, Binary Analysis');
				break;
			case 'ls':
				pushLine('accent', 'articles/  projects/  categories/  about.md  whoami.txt');
				break;
			case 'github':
				pushLine('accent', SITE_GITHUB);
				break;
			case 'cd':
			case 'open':
				if (arg === 'articles' || arg === 'articles/') {
					pushLine('accent', 'navigating to /articles...');
					goto('/articles');
				} else if (arg === 'projects' || arg === 'projects/') {
					pushLine('accent', 'navigating to /projects...');
					goto('/projects');
				} else if (arg === 'categories' || arg === 'categories/') {
					pushLine('accent', 'navigating to /categories...');
					goto('/categories');
				} else if (arg === 'about' || arg === 'about.md') {
					pushLine('accent', 'navigating to /about...');
					goto('/about');
				} else {
					pushLine('err', `cd: ${arg || '(empty)'}: try articles, projects, categories, or about`);
				}
				break;
			case 'clear':
			case 'cls':
				lines = [];
				break;
			case 'sudo':
				pushLine('err', 'Abhishek is not in the sudoers file. This incident will be reported.');
				break;
			default:
				pushLine('err', `zsh: command not found: ${cmd} (type 'help')`);
		}

		inputVal = '';
		scrollToBottom();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter') {
			e.preventDefault();
			runCommand(inputVal);
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			if (cmdHistory.length > 0 && historyIdx < cmdHistory.length - 1) {
				historyIdx++;
				inputVal = cmdHistory[historyIdx];
			}
		} else if (e.key === 'ArrowDown') {
			e.preventDefault();
			if (historyIdx > 0) {
				historyIdx--;
				inputVal = cmdHistory[historyIdx];
			} else {
				historyIdx = -1;
				inputVal = '';
			}
		}
	}

	function handleTerminalMove(e: MouseEvent) {
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		mouseX = ((e.clientX - rect.left) / rect.width) * 100;
		mouseY = ((e.clientY - rect.top) / rect.height) * 100;
	}
</script>

<section class="hero" aria-label="Site introduction">
	<div class="hero-grid container" class:visible>
		<!-- Left: Identity & CTAs -->
		<div class="hero-main">
			<p class="hero-kicker">Abhishek@Kali-Linux:~$ whoami</p>

			<h1 class="hero-title">
				Hey, I'm Abhishek.<br />I break things &amp; write about Linux and security.
			</h1>

			<p class="hero-subtitle">
				My personal notebook on Linux internals, exploit dev, reverse engineering, and whatever
				low-level rabbit hole I'm currently stuck in.
			</p>

			<div class="hero-actions">
				<a href="/articles" class="btn-primary">
					<span>Read Articles</span>
					<SFIcon name="arrowRight" size={16} />
				</a>
				<a href="/projects" class="btn-secondary">
					<SFIcon name="code" size={16} />
					<span>Projects</span>
				</a>
				<a href="/about" class="btn-secondary">
					<SFIcon name="person" size={16} />
					<span>About Me</span>
				</a>
			</div>

			<div class="topic-strip" aria-label="Research domains">
				<span class="topic-label">Topics</span>
				<div class="topic-chips">
					{#each quickTopics as topic}
						<a href={`/articles?category=${encodeURIComponent(topic.slug)}`} class="topic-chip">
							{topic.label}
						</a>
					{/each}
				</div>
			</div>
		</div>

		<!-- Right: Interactive Kali Terminal -->
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="hero-terminal liquid-glass"
			class:hovering={isHovering}
			style="--mx: {mouseX}%; --my: {mouseY}%;"
			onmousemove={handleTerminalMove}
			onmouseenter={() => (isHovering = true)}
			onmouseleave={() => (isHovering = false)}
			onclick={() => inputEl?.focus()}
			aria-label="Interactive terminal"
		>
			<div class="terminal-bar">
				<div class="terminal-dots" aria-hidden="true">
					<span class="dot dot-red"></span>
					<span class="dot dot-amber"></span>
					<span class="dot dot-green"></span>
				</div>
				<span class="terminal-title">Abhishek@parrotos: ~/notes</span>
				<span class="terminal-hint">interactive</span>
			</div>

			<div class="terminal-body" bind:this={outputEl}>
				{#each lines as line (line.id)}
					{#if line.type === 'cmd'}
						<div class="term-line cmd-line">
							<span class="prompt">$</span>
							<span class="cmd">{line.text}</span>
						</div>
					{:else if line.type === 'accent'}
						<div class="term-line out-accent">{line.text}</div>
					{:else if line.type === 'err'}
						<div class="term-line out-err">{line.text}</div>
					{:else}
						<div class="term-line out-text">{line.text}</div>
					{/if}
				{/each}

				<div class="term-input-row">
					<span class="prompt">$</span>
					<input
						bind:this={inputEl}
						bind:value={inputVal}
						onkeydown={handleKeydown}
						type="text"
						class="term-input"
						placeholder="type 'help' or click below..."
						spellcheck="false"
						autocomplete="off"
						aria-label="Terminal command input"
					/>
				</div>
			</div>

			<div class="terminal-quickbar" role="group" aria-label="Quick terminal commands">
				{#each ['help', 'prs', 'skills', 'ls', 'clear'] as quickCmd}
					<button
						type="button"
						class="quick-cmd-btn"
						onclick={(e) => {
							e.stopPropagation();
							runCommand(quickCmd);
						}}
					>
						{quickCmd}
					</button>
				{/each}
			</div>
		</div>
	</div>
</section>

<style>
	.hero {
		position: relative;
		min-height: 74vh;
		display: flex;
		align-items: center;
		padding-top: calc(var(--nav-height) + 40px);
		padding-bottom: var(--space-12);
	}

	.hero-grid {
		display: grid;
		grid-template-columns: 1.15fr 0.85fr;
		gap: var(--space-10);
		align-items: center;
		opacity: 0;
		transform: translateY(12px);
		transition:
			opacity var(--motion-duration-medium4) var(--motion-easing-standard-decelerate),
			transform var(--motion-duration-medium4) var(--motion-easing-standard-decelerate);
	}

	.hero-grid.visible {
		opacity: 1;
		transform: translateY(0);
	}

	.hero-kicker {
		font-family: var(--font-mono);
		font-size: 13px;
		font-weight: 500;
		color: var(--tactical-amber);
		margin-bottom: var(--space-3);
		letter-spacing: -0.01em;
	}

	/* Title */
	.hero-title {
		font-family: var(--font-display);
		font-size: clamp(34px, 4.5vw, 54px);
		font-weight: 700;
		line-height: 1.1;
		letter-spacing: -0.03em;
		color: var(--md-sys-color-on-surface);
		margin-bottom: var(--space-5);
	}

	/* Subtitle */
	.hero-subtitle {
		font-size: clamp(16px, 1.6vw, 18.5px);
		line-height: 1.55;
		letter-spacing: -0.015em;
		color: var(--md-sys-color-on-surface-variant);
		max-width: 52ch;
		margin-bottom: var(--space-7);
	}

	/* CTA Buttons */
	.hero-actions {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
		margin-bottom: var(--space-7);
	}

	.btn-primary {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 10px 20px;
		border-radius: var(--shape-button);
		background: var(--md-sys-color-on-surface);
		color: var(--md-sys-color-surface);
		font-size: 14px;
		font-weight: 600;
		letter-spacing: -0.01em;
		text-decoration: none;
		transition:
			transform var(--motion-duration-short4) var(--motion-easing-standard),
			opacity var(--motion-duration-short4) var(--motion-easing-standard);
	}

	.btn-primary:hover {
		transform: translateY(-1px);
		opacity: 0.9;
		color: var(--md-sys-color-surface);
	}

	.btn-secondary {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 10px 18px;
		border-radius: var(--shape-button);
		border: 1px solid var(--glass-border);
		background: var(--liquid-glass-bg);
		backdrop-filter: var(--liquid-blur);
		-webkit-backdrop-filter: var(--liquid-blur);
		color: var(--md-sys-color-on-surface);
		font-size: 14px;
		font-weight: 500;
		letter-spacing: -0.01em;
		text-decoration: none;
		transition:
			transform var(--motion-duration-short4) var(--motion-easing-standard),
			border-color var(--motion-duration-short4) var(--motion-easing-standard);
	}

	.btn-secondary:hover {
		border-color: rgba(255, 255, 255, 0.22);
		transform: translateY(-1px);
		color: var(--md-sys-color-on-surface);
	}

	/* Quick Topic Strip */
	.topic-strip {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
	}

	.topic-label {
		font-size: 12px;
		font-weight: 500;
		color: var(--md-sys-color-on-surface-variant);
	}

	.topic-chips {
		display: flex;
		align-items: center;
		gap: 6px;
		flex-wrap: wrap;
	}

	.topic-chip {
		font-family: var(--font-mono);
		font-size: 11.5px;
		font-weight: 500;
		padding: 4px 10px;
		border-radius: var(--md-sys-shape-corner-small);
		border: 1px solid var(--glass-border);
		background: var(--md-sys-color-surface-container);
		color: var(--md-sys-color-on-surface-variant);
		text-decoration: none;
		transition:
			border-color 0.18s ease,
			color 0.18s ease,
			background 0.18s ease;
	}

	.topic-chip:hover {
		border-color: var(--tactical-amber);
		color: var(--md-sys-color-on-surface);
		background: var(--md-sys-color-surface-container-high);
	}

	/* Right: Interactive Terminal Card */
	.hero-terminal {
		position: relative;
		border-radius: var(--shape-card);
		border: 1px solid var(--liquid-glass-border);
		overflow: hidden;
		box-shadow: var(--liquid-glass-shadow);
		cursor: text;
		display: flex;
		flex-direction: column;
	}

	.hero-terminal::before {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: radial-gradient(
			260px circle at var(--mx, 50%) var(--my, 50%),
			rgba(249, 115, 22, 0.08),
			transparent 70%
		);
		opacity: 0;
		transition: opacity 0.25s ease;
	}

	.hero-terminal.hovering::before {
		opacity: 1;
	}

	.terminal-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 11px 16px;
		border-bottom: 1px solid var(--glass-border);
		background: rgba(0, 0, 0, 0.22);
	}

	:global([data-theme='light']) .terminal-bar {
		background: rgba(0, 0, 0, 0.04);
	}

	.terminal-dots {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.dot {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		opacity: 0.75;
	}

	.dot-red {
		background: #ef4444;
	}

	.dot-amber {
		background: #f59e0b;
	}

	.dot-green {
		background: #22c55e;
	}

	.terminal-title {
		font-family: var(--font-mono);
		font-size: 11.5px;
		color: var(--md-sys-color-on-surface-variant);
	}

	.terminal-hint {
		font-family: var(--font-mono);
		font-size: 10px;
		color: var(--tactical-emerald);
		background: rgba(34, 197, 94, 0.1);
		border: 1px solid rgba(34, 197, 94, 0.25);
		padding: 2px 7px;
		border-radius: 9999px;
	}

	.terminal-body {
		padding: 16px;
		font-family: var(--font-mono);
		font-size: 12.5px;
		line-height: 1.55;
		display: flex;
		flex-direction: column;
		gap: 6px;
		height: 220px;
		overflow-y: auto;
	}

	.term-line {
		white-space: pre-wrap;
		word-break: break-word;
	}

	.cmd-line {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-top: 2px;
	}

	.prompt {
		color: var(--tactical-amber);
		font-weight: 700;
		flex-shrink: 0;
	}

	.cmd {
		color: var(--md-sys-color-on-surface);
		font-weight: 500;
	}

	.out-text {
		color: var(--md-sys-color-on-surface-variant);
		padding-left: 14px;
	}

	.out-accent {
		color: var(--tactical-emerald);
		padding-left: 14px;
	}

	.out-err {
		color: var(--tactical-crimson);
		padding-left: 14px;
	}

	.term-input-row {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-top: 4px;
	}

	.term-input {
		flex: 1;
		border: none;
		background: transparent;
		color: var(--md-sys-color-on-surface);
		font-family: var(--font-mono);
		font-size: 12.5px;
		outline: none;
		caret-color: var(--tactical-amber);
	}

	.term-input::placeholder {
		color: var(--md-sys-color-on-surface-variant);
		opacity: 0.55;
	}

	.terminal-quickbar {
		display: flex;
		align-items: center;
		gap: 6px;
		flex-wrap: wrap;
		padding: 9px 14px;
		border-top: 1px solid var(--glass-border);
		background: rgba(0, 0, 0, 0.14);
	}

	:global([data-theme='light']) .terminal-quickbar {
		background: rgba(0, 0, 0, 0.025);
	}

	.quick-cmd-btn {
		font-family: var(--font-mono);
		font-size: 11px;
		padding: 3px 9px;
		border-radius: 6px;
		border: 1px solid var(--glass-border);
		background: var(--md-sys-color-surface-container);
		color: var(--md-sys-color-on-surface-variant);
		cursor: pointer;
		transition:
			border-color 0.15s ease,
			color 0.15s ease;
	}

	.quick-cmd-btn:hover {
		border-color: var(--tactical-amber);
		color: var(--md-sys-color-on-surface);
	}

	@media (max-width: 960px) {
		.hero {
			min-height: auto;
			padding-top: calc(var(--nav-height) + 32px);
		}
		.hero-grid {
			grid-template-columns: 1fr;
			gap: var(--space-8);
		}
	}
</style>
