/**
 * Block type definitions shared between editor and server utilities.
 * These are plain serializable objects - no Svelte state here.
 */
import { SITE_AUTHOR } from '$lib/config.js';

export type BlockType =
	| 'paragraph'
	| 'heading'
	| 'code'
	| 'image'
	| 'video'
	| 'quote'
	| 'list'
	| 'divider';

export interface BlockMeta {
	level?: 1 | 2 | 3; // heading
	language?: string; // code block
	alt?: string; // image alt text
	ordered?: boolean; // list type
	items?: string[]; // list items
	videoTitle?: string; // youtube video title
}

export interface Block {
	id: string; // crypto.randomUUID()
	type: BlockType;
	content: string; // main content (text, code, image URL, video ID, etc.)
	meta?: BlockMeta;
}

export interface Frontmatter {
	title: string;
	description: string;
	date: string; // ISO date string: 2026-09-01
	category: string;
	author: string;
	tags: string[];
	image: string;
	imageAlt: string;
	published: boolean;
	featured: boolean;
	updatedDate?: string;
}

export function createBlock(type: BlockType, content = '', meta?: BlockMeta): Block {
	return {
		id: typeof crypto !== 'undefined' ? crypto.randomUUID() : Math.random().toString(36).slice(2),
		type,
		content,
		meta
	};
}

export function defaultFrontmatter(): Frontmatter {
	return {
		title: '',
		description: '',
		date: new Date().toISOString().split('T')[0],
		category: 'Notes',
		author: SITE_AUTHOR,
		tags: [],
		image: '',
		imageAlt: '',
		published: false,
		featured: false
	};
}
