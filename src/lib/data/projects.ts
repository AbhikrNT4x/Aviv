/**
 * Project data for Iris Notebook's Projects page.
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

export const projects: Project[] = [
	{
		name: 'horizon-launcher',
		description:
			'A minimalist, ultra-fast Android launcher built with Kotlin and Jetpack Compose. Focused on deep digital wellbeing, custom swipe gestures, and zero bloat.',
		url: `${SITE_GITHUB}/horizon-launcher`,
		language: 'Kotlin',
		languageColor: '#7F52FF',
		stars: 142,
		forks: 18,
		topics: ['android', 'kotlin', 'jetpack-compose', 'launcher', 'material3'],
		featured: true
	},
	{
		name: 'iris-notebook',
		description:
			'This website! A personal knowledge base and engineering notebook built with SvelteKit and Liquid Glass aesthetics. Features dark mode, full-text search, and full-fidelity typography.',
		url: `${SITE_GITHUB}/iris-notebook`,
		language: 'Svelte',
		languageColor: '#FF3E00',
		stars: 89,
		forks: 12,
		topics: ['sveltekit', 'material-design-3', 'liquid-glass', 'blog', 'knowledge-base'],
		featured: true
	},
	{
		name: 'ebpf-sentinel',
		description:
			'A high-performance Linux kernel network telemetry probe and anomaly detection daemon written in Rust and eBPF/XDP for microsecond packet analysis.',
		url: `${SITE_GITHUB}/ebpf-sentinel`,
		language: 'Rust',
		languageColor: '#DEA584',
		stars: 64,
		forks: 7,
		topics: ['rust', 'ebpf', 'xdp', 'linux', 'security', 'networking'],
		featured: true
	},
	{
		name: 'compose-liquid-glass',
		description:
			'Apple & Material Design 3 liquid glass UI component library for Jetpack Compose on Android with real-time blur and specular highlights.',
		url: `${SITE_GITHUB}/compose-liquid-glass`,
		language: 'Kotlin',
		languageColor: '#7F52FF',
		stars: 118,
		forks: 15,
		topics: ['android', 'jetpack-compose', 'ui-library', 'glassmorphism'],
		featured: true
	},
	{
		name: 'hyprland-dotfiles',
		description:
			'Carefully crafted Wayland configuration for Hyprland on Arch Linux. Includes custom Waybar styling, Kitty terminal configs, Fish shell scripts, and Neovim setup.',
		url: `${SITE_GITHUB}/hyprland-dotfiles`,
		language: 'Shell',
		languageColor: '#89E051',
		stars: 53,
		forks: 9,
		topics: ['hyprland', 'wayland', 'arch-linux', 'dotfiles', 'rice'],
		featured: false
	},
	{
		name: 'agentic-reasoner',
		description:
			'An experimental autonomous multi-agent reasoning harness with dynamic tool calling, local Ollama model bindings, and structured JSON output verification.',
		url: `${SITE_GITHUB}/agentic-reasoner`,
		language: 'Python',
		languageColor: '#3572A5',
		stars: 76,
		forks: 11,
		topics: ['python', 'ai-agents', 'ollama', 'llm', 'rag'],
		featured: false
	}
];

/** Get featured projects */
export function getFeaturedProjects(): Project[] {
	return projects.filter((p) => p.featured);
}

/** Get language color for display */
export function getLanguageColor(lang: string): string {
	const colors: Record<string, string> = {
		Kotlin: '#7F52FF',
		Svelte: '#FF3E00',
		Python: '#3572A5',
		Rust: '#DEA584',
		TypeScript: '#3178C6',
		JavaScript: '#F1E05A',
		Lua: '#000080',
		Go: '#00ADD8',
		Shell: '#89E051'
	};
	return colors[lang] ?? '#6750A4';
}
