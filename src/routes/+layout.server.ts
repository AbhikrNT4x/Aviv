import type { LayoutServerLoad } from './$types';
import { posts } from '$lib/data/posts.js';

export const load: LayoutServerLoad = async ({ locals }) => {
	const total = posts.length;
	const published = posts.filter((p) => p.published).length;
	const drafts = posts.filter((p) => !p.published).length;

	return {
		session: locals.session ?? null,
		user: locals.user ?? null,
		postStats: {
			total,
			published,
			drafts
		}
	};
};

