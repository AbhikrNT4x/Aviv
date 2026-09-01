/**
 * Serializes editor blocks + frontmatter into a complete .md file string.
 *
 * Security: all frontmatter values are escaped before serialization.
 * The resulting string is what gets written to src/content/posts/<slug>.md.
 */

import { escapeYamlValue, sanitizeTag, sanitizeImageUrl } from './sanitize.js';
import type { Block, Frontmatter } from './editor-types.js';

/**
 * Converts a Frontmatter object into a YAML frontmatter block string.
 * All string values are escaped to prevent YAML injection.
 */
function buildFrontmatter(fm: Frontmatter): string {
	const lines: string[] = ['---'];

	lines.push(`title: ${escapeYamlValue(fm.title)}`);
	lines.push(`description: ${escapeYamlValue(fm.description)}`);
	lines.push(`date: '${fm.date}'`);

	if (fm.updatedDate) {
		lines.push(`updatedDate: '${fm.updatedDate}'`);
	}

	lines.push(`category: ${escapeYamlValue(fm.category)}`);
	lines.push(`author: ${escapeYamlValue(fm.author)}`);

	const safeTags = fm.tags.map(sanitizeTag).filter(Boolean);
	if (safeTags.length > 0) {
		lines.push(`tags: [${safeTags.map((t) => escapeYamlValue(t)).join(', ')}]`);
	} else {
		lines.push(`tags: []`);
	}

	const safeImage = sanitizeImageUrl(fm.image);
	if (safeImage) {
		lines.push(`image: '${safeImage}'`);
	}

	if (fm.imageAlt) {
		lines.push(`imageAlt: ${escapeYamlValue(fm.imageAlt)}`);
	}

	lines.push(`published: ${fm.published}`);
	lines.push(`featured: ${fm.featured}`);

	lines.push('---');
	return lines.join('\n');
}

/**
 * Converts a single Block to its markdown string representation.
 */
function blockToMarkdown(block: Block): string {
	switch (block.type) {
		case 'paragraph':
			return block.content || '';

		case 'heading': {
			const level = block.meta?.level ?? 2;
			const prefix = '#'.repeat(level);
			return `${prefix} ${block.content}`;
		}

		case 'code': {
			const lang = block.meta?.language ?? 'text';
			return `\`\`\`${lang}\n${block.content}\n\`\`\``;
		}

		case 'image': {
			const alt = block.meta?.alt ?? '';
			const safeUrl = sanitizeImageUrl(block.content) || block.content;
			return `![${alt}](${safeUrl})`;
		}

		case 'video': {
			const videoId = block.content;
			const title = block.meta?.videoTitle ?? '';
			return `<Youtube id="${videoId}" title="${title}" />`;
		}

		case 'quote':
			return block.content
				.split('\n')
				.map((line) => `> ${line}`)
				.join('\n');

		case 'list': {
			const items = block.meta?.items ?? [block.content];
			const ordered = block.meta?.ordered ?? false;
			return items
				.map((item, i) => (ordered ? `${i + 1}. ${item}` : `- ${item}`))
				.join('\n');
		}

		case 'divider':
			return '---';

		default:
			return block.content || '';
	}
}

/**
 * Main serializer: Frontmatter + Block[] → complete .md file string.
 *
 * Automatically injects the Youtube component script import
 * if any video blocks are present.
 */
export function blocksToMarkdown(frontmatter: Frontmatter, blocks: Block[]): string {
	const hasVideo = blocks.some((b) => b.type === 'video' && b.content);

	const parts: string[] = [];

	// 1. Frontmatter
	parts.push(buildFrontmatter(frontmatter));

	// 2. Script block (only if videos present)
	if (hasVideo) {
		parts.push(`\n<script>\n\timport Youtube from '$lib/components/Youtube.svelte';\n</script>`);
	}

	// 3. Body blocks
	const body = blocks
		.map(blockToMarkdown)
		.filter((s) => s.trim() !== '')
		.join('\n\n');

	if (body) {
		parts.push('\n' + body);
	}

	return parts.join('\n') + '\n';
}
