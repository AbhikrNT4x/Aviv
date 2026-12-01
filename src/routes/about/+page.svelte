<script lang="ts">
	import logo from '$lib/assets/logo1.png';
	import AuthorCard from '$lib/components/AuthorCard.svelte';
	import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
	import Tag from '$lib/components/Tag.svelte';
	import SFIcon from '$lib/components/SFIcon.svelte';
	import { categories } from '$lib/data/categories';
	import { getPublishedPosts } from '$lib/data/posts';
	import { SITE_NAME, SITE_AUTHOR, SITE_GITHUB, SITE_EMAIL } from '$lib/config';

	const posts = getPublishedPosts();

	const skills = [
		{
			group: 'Languages',
			items: ['Python', 'C++', 'Lua', 'Bash']
		},
		{
			group: 'Reverse Engineering & Dynamic Analysis',
			items: ['IDA Pro', 'Ghidra', 'Frida', 'dnSpy', 'APK / Smali', 'Native Instrumentation']
		},
		{
			group: 'Security Domains',
			items: ['OWASP Top 10', 'TCP/IP & DNS', 'HTTP/HTTPS', 'Vulnerability Research', 'Binary Analysis']
		},
		{
			group: 'Platforms & Developer Tools',
			items: ['Parrot OS', 'Kali Linux', 'Android', 'Git', 'GitHub', 'CI/CD Security']
		}
	];

	const certifications = [
		{
			name: 'Introduction to Cybersecurity',
			issuer: 'Cisco Networking Academy',
			status: 'In Progress'
		},
		{
			name: 'AWS Cloud Quest: Cloud Practitioner',
			issuer: 'Amazon Web Services (AWS Skill Builder)',
			status: 'In Progress'
		}
	];

	const timeline = [
		{
			year: '2026',
			items: [
				'Merged upstream security & resilience PRs to dotnet/runtime, dotnet/arcade, microsoft/lisa, and apache/airflow',
				'Built Remote Device Control & Endpoint Telemetry Agent and Host-Level Keystroke Monitoring Study',
				`Launched ${SITE_NAME} security & Linux portfolio`
			]
		},
		{
			year: '2025',
			items: [
				'Started B.Tech CSE (Specialization in Cybersecurity)',
				'Switched daily security lab to Parrot OS'
			]
		}
	];
</script>

<svelte:head>
	<title>About | {SITE_NAME}</title>
	<meta name="description" content="Security researcher & Linux systems engineer." />
</svelte:head>

<main class="about-page" id="main-content">
	<div class="container">
		<Breadcrumbs
			crumbs={[
				{ label: 'Overview', href: '/' },
				{ label: 'About' }
			]}
		/>

		<!-- Hero section -->
		<section class="about-hero" aria-labelledby="about-name">
			<div class="hero-content">
				<div class="hero-avatar" aria-hidden="true">
					<img src={logo} alt="{SITE_NAME} Logo" class="hero-avatar-img" />
				</div>
				<div class="hero-text">
					<p class="hello label-medium">Hello, I'm</p>
					<h1 class="display-small" id="about-name">{SITE_AUTHOR}</h1>
					<p class="about-tagline title-large">
						Cybersecurity Undergraduate (B.Tech CSE) &amp; Security Researcher.
					</p>
					<p class="about-bio body-large">
						B.Tech CSE (Specialization in Cybersecurity) undergraduate (2025-2029)
						with hands-on experience in open-source security engineering, reverse engineering, and
						Linux systems hardening.
					</p>
					<div class="about-actions">
						<a href="/articles" class="btn-filled">
							<SFIcon name="articles" size={16} color="var(--md-sys-color-surface)" />
							<span>Browse Articles</span>
						</a>
						<a
							href={SITE_GITHUB}
							class="btn-outlined"
							target="_blank"
							rel="noopener noreferrer"
						>
							<SFIcon name="github" size={16} />
							<span>GitHub</span>
						</a>
						<a
							href={`mailto:${SITE_EMAIL}`}
							class="btn-outlined"
						>
							<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
								<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
							</svg>
							<span>Email</span>
						</a>
					</div>
				</div>
			</div>
		</section>

		<!-- What I write about -->
		<section class="about-section" aria-labelledby="writing-heading">
			<h2 class="headline-medium section-title" id="writing-heading">
				Areas of Focus
			</h2>
			<div class="topics-grid">
				{#each categories as cat}
					<a href="/articles?category={cat.slug}" class="topic-card liquid-glass">
						<div class="topic-icon">
							<SFIcon name="code" size={18} />
						</div>
						<div>
							<h3 class="title-medium">{cat.name}</h3>
							<p class="body-small topic-desc">{cat.description}</p>
						</div>
					</a>
				{/each}
			</div>
		</section>

		<!-- Skills -->
		<section class="about-section" aria-labelledby="skills-heading">
			<h2 class="headline-medium section-title" id="skills-heading">Skills &amp; Tools</h2>
			<div class="skills-grid">
				{#each skills as skillGroup}
					<div class="skill-group liquid-glass">
						<h3 class="title-small skill-group-name">{skillGroup.group}</h3>
						<div class="skill-tags">
							{#each skillGroup.items as skill}
								<Tag tag={skill} />
							{/each}
						</div>
					</div>
				{/each}
			</div>
		</section>

		<!-- Timeline (Temporarily disabled) -->
		{#if false}
			<section class="about-section" aria-labelledby="timeline-heading">
				<h2 class="headline-medium section-title" id="timeline-heading">Timeline</h2>
				<div class="timeline">
					{#each timeline as period, i}
						<div class="timeline-period" style="--delay: {i * 80}ms">
							<div class="timeline-year">
								<span class="year-badge liquid-glass">{period.year}</span>
							</div>
							<div class="timeline-events">
								{#each period.items as item}
									<div class="timeline-event">
										<SFIcon name="check" size={14} color="var(--apple-green)" />
										<span class="body-medium">{item}</span>
									</div>
								{/each}
							</div>
						</div>
					{/each}
				</div>
			</section>
		{/if}

		<!-- Education & Certifications -->
		<section class="about-section" aria-labelledby="edu-heading">
			<h2 class="headline-medium section-title" id="edu-heading">Education &amp; Certifications</h2>
			<div class="edu-grid">
				<div class="edu-card liquid-glass">
					<span class="edu-meta">2025 - 2029</span>
					<h3 class="title-medium">B.Tech in Computer Science &amp; Engineering (Cybersecurity)</h3>
					<p class="body-small edu-sub">Undergraduate Degree</p>
				</div>
				{#each certifications as cert}
					<div class="edu-card liquid-glass">
						<span class="edu-meta">{cert.status}</span>
						<h3 class="title-medium">{cert.name}</h3>
						<p class="body-small edu-sub">{cert.issuer}</p>
					</div>
				{/each}
			</div>
		</section>

		<!-- Author card full -->
		<section class="about-section" aria-labelledby="contact-heading">
			<h2 class="headline-medium section-title" id="contact-heading">Get in touch</h2>
			<AuthorCard />
		</section>
	</div>
</main>

<style>
	.about-page {
		padding-top: calc(var(--nav-height) + var(--space-8));
		padding-bottom: var(--space-20);
		min-height: 100vh;
	}

	.about-hero {
		margin-block: var(--space-6) var(--space-10);
	}

	.hero-content {
		display: flex;
		align-items: flex-start;
		gap: var(--space-8);
	}

	@media (max-width: 640px) {
		.hero-content {
			flex-direction: column;
		}
	}

	.edu-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
		gap: var(--space-4);
	}

	.edu-card {
		padding: var(--space-5);
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.edu-meta {
		font-family: var(--font-mono);
		font-size: 11.5px;
		font-weight: 600;
		color: var(--tactical-amber);
	}

	.edu-sub {
		color: var(--md-sys-color-on-surface-variant);
	}

	.hero-avatar {
		width: 84px;
		height: 84px;
		border-radius: var(--md-sys-shape-corner-full);
		background: rgba(140, 140, 145, 0.16);
		border: 1px solid var(--glass-border);
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		overflow: hidden;
	}

	.hero-avatar-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.hero-text {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.hello {
		color: var(--md-sys-color-on-surface-variant);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		font-size: 12px;
	}

	.about-tagline {
		color: var(--md-sys-color-on-surface);
		font-weight: 600;
	}

	.about-bio {
		color: var(--md-sys-color-on-surface-variant);
		max-width: 64ch;
		line-height: 1.6;
	}

	.about-actions {
		display: flex;
		gap: var(--space-3);
		margin-top: var(--space-2);
		flex-wrap: wrap;
	}

	.btn-filled {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 11px 22px;
		border-radius: var(--md-sys-shape-corner-full);
		background: var(--md-sys-color-on-surface);
		color: var(--md-sys-color-surface);
		font-size: 14px;
		font-weight: 600;
		text-decoration: none;
		transition:
			transform 0.25s var(--motion-easing-standard),
			opacity 0.2s ease;
	}

	.btn-filled:hover {
		transform: translateY(-1px);
		opacity: 0.92;
	}

	.btn-outlined {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 11px 22px;
		border-radius: var(--md-sys-shape-corner-full);
		border: 1px solid var(--glass-border);
		background: rgba(140, 140, 145, 0.08);
		color: var(--md-sys-color-on-surface);
		font-size: 14px;
		font-weight: 500;
		text-decoration: none;
		transition:
			background 0.2s ease,
			border-color 0.2s ease;
	}

	.btn-outlined:hover {
		background: rgba(140, 140, 145, 0.16);
		border-color: rgba(255, 255, 255, 0.25);
	}

	/* About sections */
	.about-section {
		margin-bottom: var(--space-12);
	}

	.section-title {
		margin-bottom: var(--space-6);
		color: var(--md-sys-color-on-surface);
	}

	/* Topics grid */
	.topics-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: var(--space-4);
	}

	.topic-card {
		display: flex;
		gap: var(--space-4);
		padding: var(--space-5);
		border-radius: 20px;
		text-decoration: none;
		color: var(--md-sys-color-on-surface);
		align-items: center;
		transition:
			background 0.2s ease,
			border-color 0.2s ease,
			transform 0.25s var(--motion-easing-standard);
	}

	.topic-card:hover {
		background: rgba(140, 140, 145, 0.16);
		border-color: rgba(255, 255, 255, 0.28);
		transform: translateY(-2px);
	}

	.topic-icon {
		width: 42px;
		height: 42px;
		border-radius: 12px;
		background: rgba(140, 140, 145, 0.12);
		color: var(--md-sys-color-on-surface);
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.topic-desc {
		color: var(--md-sys-color-on-surface-variant);
		margin-top: 2px;
	}

	/* Skills */
	.skills-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: var(--space-4);
	}

	.skill-group {
		padding: var(--space-5);
		border-radius: 20px;
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.skill-group-name {
		color: var(--md-sys-color-on-surface);
		font-weight: 600;
	}

	.skill-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	/* Timeline */
	.timeline {
		display: flex;
		flex-direction: column;
		gap: var(--space-6);
	}

	.timeline-period {
		display: flex;
		gap: var(--space-6);
		align-items: flex-start;
	}

	@media (max-width: 480px) {
		.timeline-period {
			flex-direction: column;
			gap: var(--space-2);
		}
	}

	.year-badge {
		display: inline-flex;
		align-items: center;
		padding: 4px 14px;
		border-radius: var(--md-sys-shape-corner-full);
		font-size: 13px;
		font-weight: 700;
		color: var(--md-sys-color-on-surface);
	}

	.timeline-events {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		flex: 1;
	}

	.timeline-event {
		display: flex;
		align-items: center;
		gap: 10px;
		color: var(--md-sys-color-on-surface-variant);
	}
</style>
