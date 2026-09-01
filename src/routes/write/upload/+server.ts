import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { assertSafePath } from '$lib/server/security.js';
import {
	validateImageMagicBytes,
	ALLOWED_IMAGE_TYPES,
	MIME_TO_EXT
} from '$lib/utils/sanitize.js';
import { RateLimits } from '$lib/utils/rate-limiter.js';

const UPLOAD_DIR = path.resolve('static/uploads');
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export const POST: RequestHandler = async ({ request, locals, url }) => {
	// ── 1. Auth guard ──
	if (!locals.user) {
		error(401, 'Unauthorized');
	}

	// ── 2. CSRF check — must come from same origin ──
	const origin = request.headers.get('origin');
	const host = url.host;
	if (!origin || !origin.includes(host)) {
		error(403, 'Forbidden');
	}

	// ── 3. Rate limit ──
	const rl = RateLimits.upload(locals.user.id);
	if (!rl.allowed) {
		error(429, `Too many uploads. Try again in ${rl.retryAfterSeconds}s.`);
	}

	// ── 4. Parse multipart form data ──
	let formData: FormData;
	try {
		formData = await request.formData();
	} catch {
		error(400, 'Invalid form data');
	}

	const file = formData.get('file') as File | null;
	if (!file || !(file instanceof File)) {
		error(400, 'No file provided');
	}

	// ── 5. File size check ──
	if (file.size > MAX_FILE_SIZE) {
		error(413, `File too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024}MB.`);
	}

	// ── 6. Read file buffer ──
	const buffer = await file.arrayBuffer();
	const uint8 = new Uint8Array(buffer);

	// ── 7. Magic byte validation (not just extension/MIME type) ──
	const detectedMime = validateImageMagicBytes(uint8);
	if (!detectedMime || !ALLOWED_IMAGE_TYPES.has(detectedMime)) {
		error(415, 'Unsupported file type. Only JPEG, PNG, GIF, WebP, and AVIF images are allowed.');
	}

	// ── 8. Cross-check declared MIME with detected MIME ──
	if (file.type && ALLOWED_IMAGE_TYPES.has(file.type) && file.type !== detectedMime) {
		// Mismatch between declared and actual type — reject
		error(415, 'File content does not match declared MIME type.');
	}

	// ── 9. Generate safe filename ──
	const ext = MIME_TO_EXT[detectedMime] ?? 'bin';
	const filename = `${crypto.randomUUID()}.${ext}`;
	const filePath = path.join(UPLOAD_DIR, filename);

	// ── 10. Path traversal guard ──
	try {
		assertSafePath(UPLOAD_DIR, filePath);
	} catch {
		error(400, 'Invalid upload path.');
	}

	// ── 11. Try uploading to Supabase Storage first (cloud CDN for Vercel) ──
	try {
		const { data: uploadData, error: uploadErr } = await locals.supabase.storage
			.from('blog-images')
			.upload(filename, uint8, {
				contentType: detectedMime,
				upsert: true
			});

		if (!uploadErr && uploadData) {
			const { data: publicUrlData } = locals.supabase.storage
				.from('blog-images')
				.getPublicUrl(filename);

			if (publicUrlData?.publicUrl) {
				return json({ url: publicUrlData.publicUrl }, { status: 201 });
			}
		}
	} catch {
		// Fallback to local disk if Supabase bucket is not created
	}

	// ── 12. Local disk fallback ──
	try {
		await fs.mkdir(UPLOAD_DIR, { recursive: true });
		await fs.writeFile(filePath, uint8);
		return json({ url: `/uploads/${filename}` }, { status: 201 });
	} catch (err: any) {
		if (err?.code === 'EROFS') {
			return json(
				{
					error:
						'Vercel filesystem is read-only. Please create a public "blog-images" bucket in your Supabase dashboard or paste an image URL.'
				},
				{ status: 500 }
			);
		}
		throw err;
	}
};
