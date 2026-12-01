import type { LayoutServerLoad } from './$types';
import { posts } from '$lib/data/posts.js';
import { env } from '$env/dynamic/private';

export const load: LayoutServerLoad = async () => {
	const total = posts.length;
	const published = posts.filter((p) => p.published).length;
	const drafts = posts.filter((p) => !p.published).length;

	return {
		postStats: {
			total,
			published,
			drafts
		},
		// true only when PRIVATE_DEV_MODE=true is set in .env.local (never in production)
		devMode: env.PRIVATE_DEV_MODE === 'true'
	};
};

