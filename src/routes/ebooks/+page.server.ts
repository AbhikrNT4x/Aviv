import type { PageServerLoad } from './$types';
import { ebooks as configuredEbooks, type EbookItem } from '$lib/data/ebooks';
import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import fs from 'fs/promises';
import path from 'path';
import bundledMetadata from '../../../static/ebooks/metadata.json';

const EBOOKS_DIR = path.resolve('static/ebooks');
const METADATA_FILE = path.join(EBOOKS_DIR, 'metadata.json');

function formatBytes(bytes: number): string {
	if (bytes === 0) return '0 B';
	const k = 1024;
	const sizes = ['B', 'KB', 'MB', 'GB'];
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function cleanFilenameTitle(filename: string): string {
	const base = filename.replace(/\.pdf$/i, '');
	return base
		.replace(/[-_]+/g, ' ')
		.replace(/\b\w/g, (char) => char.toUpperCase())
		.trim();
}

export const load: PageServerLoad = async ({ locals }) => {
	const isDev = dev || env.PRIVATE_DEV_MODE === 'true' || !!locals.user;
	const items: EbookItem[] = [...configuredEbooks];
	const knownUrls = new Set(items.map((b) => b.fileUrl));

	// 1. Start with static/ebooks/metadata.json bundled at build time (ensures production works seamlessly)
	let savedMeta: Record<string, Partial<EbookItem>> = { ...(bundledMetadata as Record<string, any>) };

	// 2. In dev or local server, read latest metadata from disk
	try {
		const raw = await fs.readFile(METADATA_FILE, 'utf-8');
		savedMeta = { ...savedMeta, ...JSON.parse(raw) };
	} catch {
		// Fallback to bundledMetadata
	}

	// 3. Register all items from metadata
	for (const [filename, custom] of Object.entries(savedMeta)) {
		const fileUrl = custom.fileUrl || `/ebooks/${filename}`;
		if (knownUrls.has(fileUrl)) continue;

		items.push({
			id: custom.id || filename.replace(/\.pdf$/i, ''),
			title: custom.title || cleanFilenameTitle(filename),
			subtitle: custom.subtitle || '',
			description: custom.description || 'Technical guide in your library.',
			category: custom.category || 'General',
			fileUrl,
			fileSize: custom.fileSize || '',
			year: custom.year || new Date().getFullYear().toString(),
			badge: custom.badge || 'PDF'
		});

		knownUrls.add(fileUrl);
	}

	// 4. In dev / local environment, scan static/ebooks directory for any extra dropped PDFs
	try {
		const files = await fs.readdir(EBOOKS_DIR);
		for (const file of files) {
			if (!file.toLowerCase().endsWith('.pdf')) continue;

			const fileUrl = `/ebooks/${file}`;
			if (knownUrls.has(fileUrl)) continue;

			const filePath = path.join(EBOOKS_DIR, file);
			let sizeStr = '';
			let yearStr = new Date().getFullYear().toString();

			try {
				const stat = await fs.stat(filePath);
				sizeStr = formatBytes(stat.size);
				yearStr = new Date(stat.mtime).getFullYear().toString();
			} catch {
				// Stat failed
			}

			items.push({
				id: file.replace(/\.pdf$/i, ''),
				title: cleanFilenameTitle(file),
				subtitle: '',
				description: 'Technical guide in your library.',
				category: 'General',
				fileUrl,
				fileSize: sizeStr,
				year: yearStr,
				badge: 'PDF'
			});

			knownUrls.add(fileUrl);
		}
	} catch {
		// Directory read failed
	}

	return {
		ebooks: items,
		isDev
	};
};
