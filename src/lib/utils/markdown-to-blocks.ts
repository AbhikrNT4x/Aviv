/**
 * Deserializes a raw .md file string back into editor Blocks + Frontmatter.
 * Used when loading an existing post for editing (/write?edit=<slug>).
 */

import type { Block, Frontmatter } from './editor-types.js';
import { createBlock, defaultFrontmatter } from './editor-types.js';

/** Simple YAML value extractor - handles quoted and unquoted values */
function parseYamlValue(raw: string): string {
	const trimmed = raw.trim();
	// Remove surrounding quotes
	if ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
		(trimmed.startsWith("'") && trimmed.endsWith("'"))) {
		return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\n/g, '\n').replace(/\\\\/g, '\\');
	}
	return trimmed;
}

/** Parse a YAML array like ["tag1", "tag2"] or [tag1, tag2] */
function parseYamlArray(raw: string): string[] {
	const trimmed = raw.trim();
	if (!trimmed.startsWith('[') || !trimmed.endsWith(']')) return [];
	return trimmed
		.slice(1, -1)
		.split(',')
		.map((s) => parseYamlValue(s.trim()))
		.filter(Boolean);
}

/** Extract frontmatter YAML and body from a raw .md string */
function splitFrontmatterAndBody(raw: string): { yamlBlock: string; body: string } {
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
	if (!match) return { yamlBlock: '', body: raw };
	return { yamlBlock: match[1], body: match[2] };
}

/** Parse YAML frontmatter block into a Frontmatter object */
function parseFrontmatter(yaml: string): Frontmatter {
	const fm = defaultFrontmatter();
	const lines = yaml.split('\n');

	for (const line of lines) {
		const colonIdx = line.indexOf(':');
		if (colonIdx === -1) continue;
		const key = line.slice(0, colonIdx).trim();
		const value = line.slice(colonIdx + 1).trim();

		switch (key) {
			case 'title': fm.title = parseYamlValue(value); break;
			case 'description': fm.description = parseYamlValue(value); break;
			case 'date': fm.date = parseYamlValue(value); break;
			case 'updatedDate': fm.updatedDate = parseYamlValue(value); break;
			case 'category': fm.category = parseYamlValue(value); break;
			case 'author': fm.author = parseYamlValue(value); break;
			case 'tags': fm.tags = parseYamlArray(value); break;
			case 'image': fm.image = parseYamlValue(value); break;
			case 'imageAlt': fm.imageAlt = parseYamlValue(value); break;
			case 'published': fm.published = value.trim() === 'true'; break;
			case 'featured': fm.featured = value.trim() === 'true'; break;
		}
	}

	return fm;
}

/** Extract YouTube video ID from the component tag or URL */
function extractVideoId(src: string): string {
	// From component tag: <Youtube id="dQw4w9WgXcQ" ... />
	const idMatch = src.match(/id=["']([^"']+)["']/);
	if (idMatch) return idMatch[1];
	// From URL: youtube.com/watch?v=ID or youtu.be/ID
	const urlMatch = src.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
	if (urlMatch) return urlMatch[1];
	return src;
}

/** Extract video title from component tag */
function extractVideoTitle(src: string): string {
	const match = src.match(/title=["']([^"']*?)["']/);
	return match ? match[1] : '';
}

/**
 * Tokenizes a markdown body into an array of editor Blocks.
 *
 * Handles: headings, fenced code, images, Youtube tags, blockquotes,
 * ordered/unordered lists, dividers, and paragraphs.
 */
function bodyToBlocks(body: string): Block[] {
	// Strip the script block if present
	const cleanBody = body.replace(/<script[\s\S]*?<\/script>/g, '').trim();

	const blocks: Block[] = [];
	const lines = cleanBody.split('\n');
	let i = 0;

	while (i < lines.length) {
		const line = lines[i];

		// Skip empty lines between blocks
		if (line.trim() === '') {
			i++;
			continue;
		}

		// Fenced code block: ```lang
		if (line.startsWith('```')) {
			const lang = line.slice(3).trim() || 'text';
			const codeLines: string[] = [];
			i++;
			while (i < lines.length && !lines[i].startsWith('```')) {
				codeLines.push(lines[i]);
				i++;
			}
			i++; // skip closing ```
			blocks.push(createBlock('code', codeLines.join('\n'), { language: lang }));
			continue;
		}

		// Heading: # / ## / ###
		const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
		if (headingMatch) {
			const level = headingMatch[1].length as 1 | 2 | 3;
			blocks.push(createBlock('heading', headingMatch[2].trim(), { level }));
			i++;
			continue;
		}

		// Horizontal rule (only if not frontmatter)
		if (line.trim() === '---' || line.trim() === '***' || line.trim() === '___') {
			blocks.push(createBlock('divider', ''));
			i++;
			continue;
		}

		// Blockquote: > text
		if (line.startsWith('> ')) {
			const quoteLines: string[] = [];
			while (i < lines.length && lines[i].startsWith('> ')) {
				quoteLines.push(lines[i].slice(2));
				i++;
			}
			blocks.push(createBlock('quote', quoteLines.join('\n')));
			continue;
		}

		// Image: ![alt](url)
		const imageMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/);
		if (imageMatch) {
			blocks.push(createBlock('image', imageMatch[2].trim(), { alt: imageMatch[1] }));
			i++;
			continue;
		}

		// Youtube component: <Youtube id="..." title="..." />
		if (line.includes('<Youtube')) {
			const videoId = extractVideoId(line);
			const videoTitle = extractVideoTitle(line);
			blocks.push(createBlock('video', videoId, { videoTitle }));
			i++;
			continue;
		}

		// Unordered list: - item
		if (line.match(/^[-*]\s+/)) {
			const items: string[] = [];
			while (i < lines.length && lines[i].match(/^[-*]\s+/)) {
				items.push(lines[i].replace(/^[-*]\s+/, '').trim());
				i++;
			}
			blocks.push(createBlock('list', items[0], { ordered: false, items }));
			continue;
		}

		// Ordered list: 1. item
		if (line.match(/^\d+\.\s+/)) {
			const items: string[] = [];
			while (i < lines.length && lines[i].match(/^\d+\.\s+/)) {
				items.push(lines[i].replace(/^\d+\.\s+/, '').trim());
				i++;
			}
			blocks.push(createBlock('list', items[0], { ordered: true, items }));
			continue;
		}

		// Paragraph: collect consecutive non-empty, non-special lines
		const paraLines: string[] = [];
		while (
			i < lines.length &&
			lines[i].trim() !== '' &&
			!lines[i].startsWith('#') &&
			!lines[i].startsWith('```') &&
			!lines[i].startsWith('> ') &&
			!lines[i].startsWith('- ') &&
			!lines[i].startsWith('* ') &&
			!lines[i].match(/^\d+\.\s+/) &&
			!lines[i].match(/^!\[/) &&
			!lines[i].includes('<Youtube') &&
			lines[i].trim() !== '---'
		) {
			paraLines.push(lines[i]);
			i++;
		}
		if (paraLines.length > 0) {
			blocks.push(createBlock('paragraph', paraLines.join('\n')));
		}
	}

	return blocks;
}

/**
 * Main deserializer: raw .md file string → { frontmatter, blocks }
 * Used to pre-populate the editor when editing an existing post.
 */
export function markdownToBlocks(raw: string): { frontmatter: Frontmatter; blocks: Block[] } {
	const { yamlBlock, body } = splitFrontmatterAndBody(raw);
	const frontmatter = parseFrontmatter(yamlBlock);
	const blocks = bodyToBlocks(body);
	return { frontmatter, blocks };
}
