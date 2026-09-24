import type { PageServerLoad } from './$types';
import { ebooks as configuredEbooks, type EbookItem } from '$lib/data/ebooks';
import fs from 'fs/promises';
import path from 'path';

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

export const load: PageServerLoad = async () => {
	const items: EbookItem[] = [...configuredEbooks];
	const knownUrls = new Set(items.map((b) => b.fileUrl));

	// 1. Read metadata stored for uploads
	let savedMeta: Record<string, Partial<EbookItem>> = {};
	try {
		const raw = await fs.readFile(METADATA_FILE, 'utf-8');
		savedMeta = JSON.parse(raw);
	} catch {
		// No metadata file yet
	}

	// 2. Scan static/ebooks directory for any PDF files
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

			const custom = savedMeta[file] || {};

			items.push({
				id: custom.id || file.replace(/\.pdf$/i, ''),
				title: custom.title || cleanFilenameTitle(file),
				subtitle: custom.subtitle || '',
				description: custom.description || 'Uploaded PDF guide in your technical library.',
				category: custom.category || 'General',
				fileUrl,
				fileSize: custom.fileSize || sizeStr,
				year: custom.year || yearStr,
				badge: custom.badge || 'PDF'
			});

			knownUrls.add(fileUrl);
		}
	} catch {
		// Directory does not exist or unreadable
	}

	return {
		ebooks: items
	};
};
