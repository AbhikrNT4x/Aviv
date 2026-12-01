<script lang="ts">
	import { onMount } from 'svelte';
	import { getPublishedPosts } from '$lib/data/posts';
	import { categories } from '$lib/data/categories';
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
</script>

<section class="hero" aria-label="Site introduction">
	<div class="hero-grid container" class:visible>
		<!-- Left: Identity & CTAs -->
		<div class="hero-main">
			<p class="hero-kicker">abhishek@kali:~$ whoami</p>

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

		<!-- Right: Minimal Workstation Note -->
		<div class="hero-terminal liquid-glass" aria-label="Workstation summary">
			<div class="terminal-bar">
				<div class="terminal-dots" aria-hidden="true">
					<span class="dot"></span>
					<span class="dot"></span>
					<span class="dot"></span>
				</div>
				<span class="terminal-title">abhishek@kali: ~/notes</span>
			</div>

			<div class="terminal-body">
				<div class="cmd-line">
					<span class="prompt">$</span>
					<span class="cmd">cat ~/whoami.txt</span>
				</div>

				<div class="telemetry-rows">
					<div class="telemetry-row">
						<span class="t-key">daily driver</span>
						<span class="t-val">Kali Linux · i3</span>
					</div>
					<div class="telemetry-row">
						<span class="t-key">into</span>
						<span class="t-val">Kernel, SecOps, Reverse Eng</span>
					</div>
					<div class="telemetry-row">
						<span class="t-key">langs</span>
						<span class="t-val">C, Rust, Python, Bash</span>
					</div>
					<div class="telemetry-row">
						<span class="t-key">notebook</span>
						<span class="t-val">{totalPosts} posts · {totalCategories} topics</span>
					</div>
				</div>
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

	/* Right: Minimal Workstation Card */
	.hero-terminal {
		border-radius: var(--shape-card);
		border: 1px solid var(--liquid-glass-border);
		overflow: hidden;
		box-shadow: var(--liquid-glass-shadow);
	}

	.terminal-bar {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px 16px;
		border-bottom: 1px solid var(--glass-border);
		background: rgba(0, 0, 0, 0.18);
	}

	:global([data-theme='light']) .terminal-bar {
		background: rgba(0, 0, 0, 0.03);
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
		background: var(--md-sys-color-outline);
		opacity: 0.45;
	}

	.terminal-title {
		font-family: var(--font-mono);
		font-size: 11.5px;
		color: var(--md-sys-color-on-surface-variant);
	}

	.terminal-body {
		padding: 18px;
		font-family: var(--font-mono);
		font-size: 12.5px;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.cmd-line {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.prompt {
		color: var(--tactical-amber);
		font-weight: 600;
	}

	.cmd {
		color: var(--md-sys-color-on-surface);
	}

	.telemetry-rows {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding: 12px 14px;
		border-radius: var(--md-sys-shape-corner-medium);
		background: var(--md-sys-color-surface-container-low);
		border: 1px solid var(--glass-border);
	}

	.telemetry-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		font-size: 12px;
	}

	.t-key {
		color: var(--md-sys-color-on-surface-variant);
		flex-shrink: 0;
	}

	.t-val {
		color: var(--md-sys-color-on-surface);
		text-align: right;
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
