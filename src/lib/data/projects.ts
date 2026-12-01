/**
 * Project and Open Source Security Contribution data for Abhishek Kumar.
 */

import { SITE_GITHUB } from '$lib/config';

export interface Project {
	name: string;
	description: string;
	url: string;
	language: string;
	languageColor: string;
	stars?: number;
	forks?: number;
	topics: string[];
	archived?: boolean;
	featured?: boolean;
}

export interface OpenSourceContribution {
	id: string;
	title: string;
	repo: string;
	prNumber: string;
	date: string;
	description: string;
	url: string;
	tags: string[];
}

export const contributions: OpenSourceContribution[] = [
	{
		id: 'dotnet-runtime-135934',
		title: 'Resource Exhaustion & Input Validation',
		repo: 'dotnet/runtime',
		prNumber: '#135934',
		date: 'Oct 2026',
		description:
			"Eliminated a permanent 64 KB ArrayPool<byte>.Shared memory leak triggered by malformed constructor inputs in .NET's ZstandardStream by enforcing pre-allocation argument validation and deterministic buffer disposal on failure.",
		url: 'https://github.com/dotnet/runtime/pull/135934',
		tags: ['Security', 'Memory Safety', '.NET', 'C#']
	},
	{
		id: 'dotnet-arcade-17704',
		title: 'Cloud Credential & SAS Token Hardening',
		repo: 'dotnet/arcade',
		prNumber: '#17704',
		date: 'Oct 2026',
		description:
			"Hardened Azure Blob URI and Shared Access Signature (SAS) token parsing in .NET's CI/CD build infrastructure (AzureBlobClientFactory), resolving query-boundary exceptions and normalizing token extraction for AzureSasCredential.",
		url: 'https://github.com/dotnet/arcade/pull/17704',
		tags: ['CI/CD Security', 'SAS Token', 'Azure']
	},
	{
		id: 'microsoft-lisa-4857',
		title: 'Linux Kernel Security Baseline Integrity',
		repo: 'microsoft/lisa',
		prNumber: '#4857',
		date: 'Nov 2026',
		description:
			"Fixed a state-restoration flaw in Microsoft's Linux validation suite (LISA) where sysctl reset re-cached modified kernel parameters instead of restoring baseline snapshots, ensuring clean security-state isolation across runs.",
		url: 'https://github.com/microsoft/lisa/pull/4857',
		tags: ['Linux Kernel', 'sysctl', 'Hardening', 'Python']
	},
	{
		id: 'apache-airflow-76132',
		title: 'CLI Network Resilience & Timeout Handling',
		repo: 'apache/airflow',
		prNumber: '#76132',
		date: 'Nov 2026',
		description:
			"Implemented deterministic connection and request timeout handling in Apache Airflow's control CLI (airflowctl) to mitigate hung connections, resource exhaustion, and unhandled network-layer failures against untrusted endpoints.",
		url: 'https://github.com/apache/airflow/pull/76132',
		tags: ['Network Security', 'CLI', 'Python', 'Resilience']
	}
];

export const projects: Project[] = [
	{
		name: 'remote-device-telemetry-agent',
		description:
			'Client-server remote administration and endpoint control prototype over TCP/IP sockets to study command-and-control (C2) architecture, privilege boundaries, modular remote execution, and host-based intrusion detection vectors across Linux.',
		url: SITE_GITHUB,
		language: 'C++',
		languageColor: '#F34B7D',
		topics: ['cpp', 'python', 'linux', 'networking', 'c2-research', 'edr-telemetry'],
		featured: true
	},
	{
		name: 'host-keystroke-monitoring-study',
		description:
			'Low-level input event capture utility interfacing with OS input subsystems to examine user-space hooking techniques, credential exposure risks, and EDR behavioral telemetry patterns.',
		url: SITE_GITHUB,
		language: 'C++',
		languageColor: '#F34B7D',
		topics: ['cpp', 'python', 'linux', 'input-subsystems', 'endpoint-security'],
		featured: true
	},
	{
		name: 'abhikrnt4x-portfolio',
		description:
			'Personal cybersecurity knowledge base, Linux writeups, and portfolio built with SvelteKit. Features full-text search, markdown technical articles, and open-source contribution tracking.',
		url: `${SITE_GITHUB}`,
		language: 'Svelte',
		languageColor: '#FF3E00',
		topics: ['sveltekit', 'typescript', 'cybersecurity', 'linux', 'portfolio'],
		featured: true
	}
];

/** Get featured projects */
export function getFeaturedProjects(): Project[] {
	return projects.filter((p) => p.featured);
}

/** Get language color for display */
export function getLanguageColor(lang: string): string {
	const colors: Record<string, string> = {
		'C++': '#F34B7D',
		C: '#555555',
		Python: '#3572A5',
		Lua: '#000080',
		Bash: '#89E051',
		Shell: '#89E051',
		Svelte: '#FF3E00',
		TypeScript: '#3178C6',
		Rust: '#DEA584',
		Go: '#00ADD8'
	};
	return colors[lang] ?? '#f97316';
}
