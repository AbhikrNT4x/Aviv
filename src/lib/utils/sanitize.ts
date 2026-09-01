/**
 * Security utilities for the blog writing system.
 * Pure JavaScript utilities safe for both client and server usage.
 */

/**
 * Converts a post title to a URL-safe slug.
 * Generated server-side — never trusts client-submitted slugs directly.
 *
 * "Hello World: My Post!" → "hello-world-my-post"
 */
export function slugify(title: string): string {
	return title
		.toLowerCase()
		.normalize('NFD') // decompose accented chars
		.replace(/[\u0300-\u036f]/g, '') // strip accent marks
		.replace(/[^a-z0-9\s-]/g, '') // remove non-alphanumeric (except spaces/hyphens)
		.trim()
		.replace(/\s+/g, '-') // collapse whitespace to hyphens
		.replace(/-+/g, '-') // collapse multiple hyphens
		.replace(/^-|-$/g, ''); // strip leading/trailing hyphens
}


/**
 * Escapes a string value for safe embedding in YAML frontmatter.
 * Wraps in double quotes and escapes internal quotes and backslashes.
 */
export function escapeYamlValue(value: string): string {
	const escaped = value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
	return `"${escaped}"`;
}

/**
 * Sanitizes a tag string — allows letters, numbers, spaces, hyphens, dots.
 */
export function sanitizeTag(tag: string): string {
	return tag
		.trim()
		.replace(/[^a-zA-Z0-9\s\-_.]/g, '')
		.slice(0, 64);
}

/**
 * Sanitizes an image URL — only allows relative /uploads/ paths or https:// URLs.
 * Prevents javascript: URIs and other injection vectors.
 */
export function sanitizeImageUrl(url: string): string {
	const trimmed = url.trim();
	if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) {
		// Prevent path traversal
		if (trimmed.includes('..') || trimmed.includes('\\')) {
			return '';
		}
		return trimmed.replace(/\/+/g, '/');
	}
	if (trimmed.startsWith('https://')) {
		try {
			const parsed = new URL(trimmed);
			if (parsed.protocol === 'https:') return parsed.href;
		} catch {
			return '';
		}
	}
	return '';
}

/**
 * Validates that a file's first bytes match known image magic bytes.
 * Prevents disguised non-image files (e.g. HTML with .jpg extension).
 *
 * Returns the validated MIME type or null if not a valid image.
 */
export function validateImageMagicBytes(buffer: Uint8Array): string | null {
	const bytes = buffer;

	// JPEG: FF D8 FF
	if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';

	// PNG: 89 50 4E 47 0D 0A 1A 0A
	if (
		bytes[0] === 0x89 &&
		bytes[1] === 0x50 &&
		bytes[2] === 0x4e &&
		bytes[3] === 0x47 &&
		bytes[4] === 0x0d &&
		bytes[5] === 0x0a &&
		bytes[6] === 0x1a &&
		bytes[7] === 0x0a
	)
		return 'image/png';

	// GIF: 47 49 46 38 (GIF8)
	if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38)
		return 'image/gif';

	// WebP: 52 49 46 46 ?? ?? ?? ?? 57 45 42 50
	if (
		bytes[0] === 0x52 &&
		bytes[1] === 0x49 &&
		bytes[2] === 0x46 &&
		bytes[3] === 0x46 &&
		bytes[8] === 0x57 &&
		bytes[9] === 0x45 &&
		bytes[10] === 0x42 &&
		bytes[11] === 0x50
	)
		return 'image/webp';

	// AVIF / generic ISOBMFF: check ftyp box at offset 4
	// bytes[4..7] === 'ftyp'
	if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70)
		return 'image/avif';

	return null;
}

/** Allowed image MIME types */
export const ALLOWED_IMAGE_TYPES = new Set([
	'image/jpeg',
	'image/png',
	'image/gif',
	'image/webp',
	'image/avif'
]);

/** Map MIME type to file extension */
export const MIME_TO_EXT: Record<string, string> = {
	'image/jpeg': 'jpg',
	'image/png': 'png',
	'image/gif': 'gif',
	'image/webp': 'webp',
	'image/avif': 'avif'
};
