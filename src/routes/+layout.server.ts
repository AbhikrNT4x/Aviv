import type { LayoutServerLoad } from './$types';
import { posts } from '$lib/data/posts.js';

export const prerender = true;

export const load: LayoutServerLoad = async () => {
	const total = posts.length;
	const published = posts.filter((p) => p.published).length;
	const drafts = posts.filter((p) => !p.published).length;

	return {
		postStats: {
			total,
			published,
			drafts
		}
	};
};
