import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import fs from 'fs/promises';
import { createWriteStream } from 'fs';
import { pipeline } from 'stream/promises';
import { Readable } from 'stream';
import path from 'path';

const EBOOKS_DIR = path.resolve('static/ebooks');
const METADATA_FILE = path.join(EBOOKS_DIR, 'metadata.json');
const MAX_PDF_SIZE = 150 * 1024 * 1024; // 150 MB

function formatBytes(bytes: number): string {
	if (bytes === 0) return '0 B';
	const k = 1024;
	const sizes = ['B', 'KB', 'MB', 'GB'];
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function sanitizeFilename(name: string): string {
	const base = name.replace(/\.pdf$/i, '').trim();
	const sanitized = base
		.toLowerCase()
		.replace(/[^a-z0-9-_]/g, '-')
		.replace(/-+/g, '-')
		.replace(/^-|-$/g, '');
	return `${sanitized || 'document'}.pdf`;
}

function checkDevPermission(locals: App.Locals): boolean {
	return dev || env.PRIVATE_DEV_MODE === 'true' || !!locals.user;
}

export const POST: RequestHandler = async ({ request, locals }) => {
	// ── Guard: Only allowed in development mode or for authenticated admin ──
	if (!checkDevPermission(locals)) {
		error(403, 'PDF uploading is only available in development mode.');
	}

	let formData: FormData;
	try {
		formData = await request.formData();
	} catch {
		error(400, 'Invalid form data');
	}

	const file = formData.get('file') as File | null;
	const title = (formData.get('title') as string | null)?.trim();
	const category = (formData.get('category') as string | null)?.trim() || 'General';
	const description = (formData.get('description') as string | null)?.trim();

	if (!file || !(file instanceof File)) {
		error(400, 'No PDF file provided');
	}

	if (file.size > MAX_PDF_SIZE) {
		error(413, `File is too large. Maximum size is ${MAX_PDF_SIZE / 1024 / 1024}MB.`);
	}

	// Validate PDF header (%PDF- => 0x25, 0x50, 0x44, 0x46)
	// Fast check: only read the first 8 bytes instead of buffering 50MB+ in memory!
	const headBuffer = await file.slice(0, 8).arrayBuffer();
	const uint8 = new Uint8Array(headBuffer);

	if (
		uint8.length < 4 ||
		uint8[0] !== 0x25 ||
		uint8[1] !== 0x50 ||
		uint8[2] !== 0x44 ||
		uint8[3] !== 0x46
	) {
		error(415, 'Invalid file format. Only valid PDF files are allowed.');
	}

	await fs.mkdir(EBOOKS_DIR, { recursive: true });

	// Determine unique filename
	let filename = sanitizeFilename(file.name);
	let targetPath = path.join(EBOOKS_DIR, filename);

	// If file already exists and isn't the same, append random suffix
	try {
		await fs.access(targetPath);
		const base = filename.replace(/\.pdf$/, '');
		filename = `${base}-${Date.now().toString(36)}.pdf`;
		targetPath = path.join(EBOOKS_DIR, filename);
	} catch {
		// Does not exist, safe to use
	}

	// Stream write directly to disk without loading entire file into Node heap
	const nodeStream = Readable.fromWeb(file.stream() as any);
	await pipeline(nodeStream, createWriteStream(targetPath));

	// Update metadata.json
	let metadata: Record<string, any> = {};
	try {
		const raw = await fs.readFile(METADATA_FILE, 'utf-8');
		metadata = JSON.parse(raw);
	} catch {
		metadata = {};
	}

	const sizeStr = formatBytes(file.size);
	const yearStr = new Date().getFullYear().toString();
	const cleanTitle =
		title ||
		file.name
			.replace(/\.pdf$/i, '')
			.replace(/[-_]+/g, ' ')
			.replace(/\b\w/g, (c) => c.toUpperCase());

	const item = {
		id: filename.replace(/\.pdf$/i, ''),
		title: cleanTitle,
		category,
		description: description || '',
		fileUrl: `/ebooks/${filename}`,
		fileSize: sizeStr,
		year: yearStr,
		badge: 'PDF'
	};

	metadata[filename] = item;
	await fs.writeFile(METADATA_FILE, JSON.stringify(metadata, null, 2), 'utf-8');

	return json({ success: true, item }, { status: 201 });
};

export const DELETE: RequestHandler = async ({ request, locals }) => {
	// ── Guard: Only allowed in development mode or for authenticated admin ──
	if (!checkDevPermission(locals)) {
		error(403, 'PDF deletion is only available in development mode.');
	}

	let body: { filename?: string; fileUrl?: string };
	try {
		body = await request.json();
	} catch {
		error(400, 'Invalid request body');
	}

	let filename = body.filename;
	if (!filename && body.fileUrl) {
		filename = body.fileUrl.replace(/^\/ebooks\//, '');
	}

	if (!filename) {
		error(400, 'Filename required');
	}

	// Prevent path traversal
	const safeName = path.basename(filename);
	const filePath = path.join(EBOOKS_DIR, safeName);

	try {
		await fs.unlink(filePath);
	} catch {
		// File might not exist
	}

	// Remove from metadata
	try {
		const raw = await fs.readFile(METADATA_FILE, 'utf-8');
		const metadata = JSON.parse(raw);
		delete metadata[safeName];
		await fs.writeFile(METADATA_FILE, JSON.stringify(metadata, null, 2), 'utf-8');
	} catch {
		// Ignore
	}

	return json({ success: true });
};
