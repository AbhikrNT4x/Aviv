import type { Handle } from '@sveltejs/kit';

/**
 * SvelteKit server hook - runs before EVERY request.
 */

function applySecurityHeaders(res: Response): Response {
	res.headers.set('X-Content-Type-Options', 'nosniff');
	res.headers.set('X-Frame-Options', 'SAMEORIGIN');
	res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
	return res;
}

export const handle: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	return applySecurityHeaders(response);
};
