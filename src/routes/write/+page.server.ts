import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import fs from 'fs/promises';
import path from 'path';
import { slugify } from '$lib/utils/sanitize.js';
import { assertSafePath } from '$lib/server/security.js';
import { blocksToMarkdown } from '$lib/utils/blocks-to-markdown.js';
import { markdownToBlocks } from '$lib/utils/markdown-to-blocks.js';
import { RateLimits } from '$lib/utils/rate-limiter.js';
import type { Frontmatter } from '$lib/utils/editor-types.js';
import { SITE_AUTHOR } from '$lib/config.js';

const POSTS_DIR = path.resolve('src/content/posts');

export const load: PageServerLoad = async ({ locals, url }) => {
	// Auth guard is handled by hooks.server.ts - locals.user is guaranteed here
	const editSlug = url.searchParams.get('edit');

	// Read all stories (both drafts and published) for the Stories library
	let stories: Array<{
		slug: string;
		title: string;
		date: string;
		category: string;
		published: boolean;
	}> = [];

	try {
		const files = await fs.readdir(POSTS_DIR);
		stories = await Promise.all(
			files
				.filter((f) => f.endsWith('.md'))
				.map(async (filename) => {
					const slug = filename.replace(/\.md$/, '');
					try {
						const raw = await fs.readFile(path.join(POSTS_DIR, filename), 'utf-8');
						const parsed = markdownToBlocks(raw);
						return {
							slug,
							title: parsed.frontmatter.title || slug,
							date: parsed.frontmatter.date || '',
							category: parsed.frontmatter.category || 'Notes',
							published: parsed.frontmatter.published !== false
						};
					} catch {
						return { slug, title: slug, date: '', category: 'Notes', published: true };
					}
				})
		);
		stories.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
	} catch {
		stories = [];
	}

	if (!editSlug) {
		return { editSlug: null, rawMarkdown: null, stories, session: locals.session };
	}

	// Sanitize the slug before reading
	const safeSlug = slugify(editSlug);
	const filePath = path.join(POSTS_DIR, `${safeSlug}.md`);

	try {
		assertSafePath(POSTS_DIR, filePath);
		const rawMarkdown = await fs.readFile(filePath, 'utf-8');
		return { editSlug: safeSlug, rawMarkdown, stories, session: locals.session };
	} catch {
		return { editSlug: safeSlug, rawMarkdown: null, stories, error: 'Post not found', session: locals.session };
	}
};

export const actions: Actions = {
	/**
	 * Save (create or overwrite) a post.
	 * Receives the assembled markdown body + frontmatter fields from the editor.
	 */
	save: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/write/login');

		// Rate limit by user ID
		const rl = RateLimits.save(locals.user.id);
		if (!rl.allowed) {
			return fail(429, { error: `Too many saves. Try again in ${rl.retryAfterSeconds}s.` });
		}

		const data = await request.formData();

		// ── Frontmatter fields ──
		const title = (data.get('title') as string | null)?.trim() ?? '';
		const description = (data.get('description') as string | null)?.trim() ?? '';
		const date = (data.get('date') as string | null)?.trim() ?? new Date().toISOString().split('T')[0];
		const updatedDate = (data.get('updatedDate') as string | null)?.trim() || undefined;
		const category = (data.get('category') as string | null)?.trim() ?? 'Notes';
		const author = (data.get('author') as string | null)?.trim() || SITE_AUTHOR;
		const tagsRaw = (data.get('tags') as string | null) ?? '';
		const tags = tagsRaw.split(',').map((t) => t.trim()).filter(Boolean);
		const image = (data.get('image') as string | null)?.trim() ?? '';
		const imageAlt = (data.get('imageAlt') as string | null)?.trim() ?? '';
		const published = data.get('published') === 'true';
		const featured = data.get('featured') === 'true';
		const overwrite = data.get('overwrite') === 'true';

		// ── Markdown body ──
		const markdownBody = (data.get('markdownBody') as string | null) ?? '';

		if (!title) {
			return fail(400, { error: 'Title is required.' });
		}

		// Generate slug server-side - never trust client-submitted slug
		const slug = slugify(title);
		if (!slug) {
			return fail(400, { error: 'Could not generate a valid slug from the title.' });
		}

		const filePath = path.join(POSTS_DIR, `${slug}.md`);

		// Path traversal check
		try {
			assertSafePath(POSTS_DIR, filePath);
		} catch {
			return fail(400, { error: 'Invalid post title.' });
		}

		// Check for conflicts on new posts
		if (!overwrite) {
			try {
				await fs.access(filePath);
				// File exists - conflict
				return fail(409, {
					error: `A post with slug "${slug}" already exists. Enable overwrite to update it.`,
					slug
				});
			} catch {
				// File doesn't exist - good, proceed
			}
		}

		// Parse the markdown body back to blocks and re-serialize with safe frontmatter.
		// This ensures frontmatter is always server-generated and properly escaped,
		// even if the client sends a raw markdown body.
		const { blocks } = markdownToBlocks(`---\ntitle: "x"\n---\n${markdownBody}`);

		const frontmatter: Frontmatter = {
			title, description, date, updatedDate, category,
			author, tags, image, imageAlt, published, featured
		};

		const fileContent = blocksToMarkdown(frontmatter, blocks);

		// Ensure posts directory exists
		await fs.mkdir(POSTS_DIR, { recursive: true });

		// Write the file
		await fs.writeFile(filePath, fileContent, 'utf-8');

		return { success: true, slug };
	},

	/**
	 * Delete an existing post by slug.
	 */
	delete: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/write/login');

		const data = await request.formData();
		const slug = slugify((data.get('slug') as string | null) ?? '');

		if (!slug) return fail(400, { error: 'No slug provided.' });

		const filePath = path.join(POSTS_DIR, `${slug}.md`);

		try {
			assertSafePath(POSTS_DIR, filePath);
			await fs.unlink(filePath);
			return { success: true, deleted: slug };
		} catch {
			return fail(404, { error: `Post "${slug}" not found.` });
		}
	}
};
