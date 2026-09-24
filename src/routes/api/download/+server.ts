import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import fs from 'fs/promises';
import path from 'path';
import { assertSafePath } from '$lib/server/security';
import { RateLimits } from '$lib/utils/rate-limiter';

const EBOOKS_DIR = path.resolve('static/ebooks');

export const GET: RequestHandler = async ({ url, request, getClientAddress }) => {
	// ── 1. Resolve client IP for rate limiting ──
	const forwarded = request.headers.get('x-forwarded-for');
	const cfIp = request.headers.get('cf-connecting-ip');
	const realIp = request.headers.get('x-real-ip');
	let ip = cfIp || realIp || (forwarded ? forwarded.split(',')[0].trim() : null);

	if (!ip) {
		try {
			ip = getClientAddress();
		} catch {
			ip = '127.0.0.1';
		}
	}

	// ── 2. Enforce abuse protection / rate limit: max 10 downloads per 10 mins ──
	const rl = RateLimits.download(ip);
	if (!rl.allowed) {
		return json(
			{
				error: 'Too Many Requests',
				code: 'DOWNLOAD_LIMIT_EXCEEDED',
				message: `Abuse prevention: You have reached the download limit (10 files per 10 minutes). Please wait ${rl.retryAfterSeconds} seconds before requesting more files.`,
				retryAfterSeconds: rl.retryAfterSeconds
			},
			{
				status: 429,
				headers: {
					'Retry-After': String(rl.retryAfterSeconds),
					'X-RateLimit-Limit': '10',
					'X-RateLimit-Remaining': '0',
					'Cache-Control': 'no-store, no-cache'
				}
			}
		);
	}

	// ── 3. Validate requested file ──
	let requestedFile = url.searchParams.get('file');
	if (!requestedFile) {
		error(400, 'Missing file parameter');
	}

	// Strip URL path prefixes if client sent /ebooks/filename.pdf
	requestedFile = requestedFile.replace(/^\/?ebooks\//, '');

	// Strict filename sanitization - prevent path traversal
	const safeFilename = path.basename(requestedFile);
	if (!safeFilename.toLowerCase().endsWith('.pdf')) {
		error(400, 'Only PDF files can be downloaded from this endpoint');
	}

	const filePath = path.join(EBOOKS_DIR, safeFilename);

	try {
		assertSafePath(EBOOKS_DIR, filePath);
	} catch {
		error(403, 'Forbidden file access');
	}

	// ── 4. Verify file exists ──
	let stat;
	try {
		stat = await fs.stat(filePath);
	} catch {
		error(404, 'The requested PDF was not found on this server');
	}

	// ── 5. Read and stream file ──
	const fileBuffer = await fs.readFile(filePath);
	const mode = url.searchParams.get('mode') === 'view' ? 'inline' : 'attachment';

	return new Response(fileBuffer, {
		status: 200,
		headers: {
			'Content-Type': 'application/pdf',
			'Content-Length': String(stat.size),
			'Content-Disposition': `${mode}; filename="${safeFilename}"`,
			'X-Content-Type-Options': 'nosniff',
			'X-RateLimit-Limit': '10',
			'X-RateLimit-Remaining': String(rl.remaining),
			'Cache-Control': 'private, max-age=1800'
		}
	});
};
