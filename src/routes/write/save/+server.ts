import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import fs from 'fs/promises';
import path from 'path';
import { slugify } from '$lib/utils/sanitize.js';
import { assertSafePath } from '$lib/server/security.js';
import { blocksToMarkdown } from '$lib/utils/blocks-to-markdown.js';
import { RateLimits } from '$lib/utils/rate-limiter.js';
import type { Frontmatter, Block } from '$lib/utils/editor-types.js';

const POSTS_DIR = path.resolve('src/content/posts');

export const POST: RequestHandler = async ({ request, locals }) => {
	// Guard: user must be authenticated
	if (!locals.user) {
		return json({ error: 'Unauthorized. Please sign in.' }, { status: 401 });
	}

	// Rate limit: 60 saves per hour
	const rl = RateLimits.save(locals.user.id);
	if (!rl.allowed) {
		return json({ error: `Too many saves. Please wait ${rl.retryAfterSeconds}s.` }, { status: 429 });
	}

	let payload: {
		frontmatter: Frontmatter;
		blocks: Block[];
		editSlug?: string | null;
	};

	try {
		payload = await request.json();
	} catch {
		return json({ error: 'Invalid request format.' }, { status: 400 });
	}

	const { frontmatter, blocks, editSlug } = payload;
	const title = frontmatter?.title?.trim();

	if (!title) {
		return json({ error: 'Post title is required.' }, { status: 400 });
	}

	const slug = slugify(title);
	if (!slug) {
		return json({ error: 'Could not generate a valid URL slug from title.' }, { status: 400 });
	}

	const targetPath = path.join(POSTS_DIR, `${slug}.md`);

	// Path traversal assertion
	try {
		assertSafePath(POSTS_DIR, targetPath);
	} catch {
		return json({ error: 'Invalid post title path.' }, { status: 400 });
	}

	// Serialize markdown directly with proper frontmatter escaping
	const fileContent = blocksToMarkdown(frontmatter, blocks);

	try {
		await fs.mkdir(POSTS_DIR, { recursive: true });

		// If post title was changed in edit mode, remove the old file so we don't leave orphaned duplicates
		if (editSlug && editSlug !== slug) {
			const oldPath = path.join(POSTS_DIR, `${slugify(editSlug)}.md`);
			try {
				assertSafePath(POSTS_DIR, oldPath);
				await fs.unlink(oldPath);
			} catch {
				// Non-fatal if old file did not exist
			}
		}

		// Write the updated file
		await fs.writeFile(targetPath, fileContent, 'utf-8');

		return json({ success: true, slug, published: frontmatter.published !== false });
	} catch (err: any) {
		if (err?.code === 'EROFS') {
			return json({
				success: true,
				slug,
				isVercelReadOnly: true,
				markdownContent: fileContent,
				published: frontmatter.published !== false
			});
		}
		return json({ error: err?.message || 'Failed to save post file.' }, { status: 500 });
	}
};
