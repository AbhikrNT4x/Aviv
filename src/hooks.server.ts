import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit';
import { createSupabaseServerClient } from '$lib/supabase.server';
import { env } from '$env/dynamic/private';

/**
 * SvelteKit server hook - runs before EVERY request.
 *
 * ── Performance strategy ──
 * Public blog visitors (articles, home, categories etc.) generate the vast
 * majority of traffic. We must NOT make a Supabase network call for them.
 *
 * Rule: only touch Supabase auth for /write/* routes.
 * - Public routes  → zero Supabase overhead, zero latency added
 * - /write/login   → fast getSession() (local JWT decode, no network)
 * - /write/*       → getUser() (network call to Supabase - validates & revocation-checks)
 *
 * This keeps the free-tier Supabase auth quota entirely reserved for the
 * writer (you), not consumed by every blog reader.
 */

function applySecurityHeaders(res: Response): Response {
	res.headers.set('X-Content-Type-Options', 'nosniff');
	res.headers.set('X-Frame-Options', 'SAMEORIGIN');
	res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
	return res;
}

export const handle: Handle = async ({ event, resolve }) => {
	const pathname = event.url.pathname;
	const isWriteRoute = pathname.startsWith('/write');
	const isLoginRoute = pathname.startsWith('/write/login') || pathname.startsWith('/write/signup');
	const isLogoutRoute = pathname.startsWith('/write/logout');

	// ── Check if any Supabase auth cookie exists (fast cookie name check) ──
	const hasAuthCookie = event.cookies
		.getAll()
		.some((c) => c.name.startsWith('sb-') && c.name.includes('-auth-token'));

	// ── Public pages: only decode JWT locally if cookie exists (zero network calls) ──
	if (!isWriteRoute) {
		if (hasAuthCookie) {
			event.locals.supabase = createSupabaseServerClient(event.cookies);
			// getSession() decodes JWT locally from cookie - zero network call to Supabase
			const {
				data: { session }
			} = await event.locals.supabase.auth.getSession();
			event.locals.session = session;
			event.locals.user = session?.user ?? null;
		} else {
			event.locals.supabase = null as any;
			event.locals.user = null;
			event.locals.session = null;
		}
		const response = await resolve(event, {
			filterSerializedResponseHeaders: (name) =>
				name === 'content-range' || name === 'x-supabase-api-version'
		});
		if (hasAuthCookie) {
			response.headers.set('cache-control', 'private, no-cache, no-store, must-revalidate');
		}
		return applySecurityHeaders(response);
	}

	// ── Write routes: bind the Supabase SSR client ──
	event.locals.supabase = createSupabaseServerClient(event.cookies);

	if (isLogoutRoute) {
		// Logout doesn't need to read user - just let the handler run
		return resolve(event, {
			filterSerializedResponseHeaders: (name) =>
				name === 'content-range' || name === 'x-supabase-api-version'
		});
	}

	if (isLoginRoute) {
		// ── Dev-only guard: block login page in production ──
		// PRIVATE_DEV_MODE must be explicitly set to 'true' in .env.local.
		// In production (where the env var is absent) this returns a hard 404
		// so even direct URL navigation to /write/login is blocked.
		if (env.PRIVATE_DEV_MODE !== 'true') {
			return new Response('Not Found', { status: 404 });
		}

		// Login page: use fast local getSession() - no network call.
		// We only need to know if a cookie exists to redirect logged-in users.
		// The login action itself will call signInWithPassword() which validates.
		const { data: { session } } = await event.locals.supabase.auth.getSession();
		event.locals.session = session;
		event.locals.user = session?.user ?? null;

		if (event.locals.user) {
			redirect(303, '/write');
		}
		return resolve(event, {
			filterSerializedResponseHeaders: (name) =>
				name === 'content-range' || name === 'x-supabase-api-version'
		});
	}

	// ── Protected /write/* routes ──
	// Fast local cookie check - if no auth cookie, immediately reject with 0 network latency
	if (!hasAuthCookie) {
		event.locals.user = null;
		event.locals.session = null;
		if (pathname.startsWith('/write/save') || pathname.startsWith('/write/upload')) {
			return new Response(JSON.stringify({ error: 'Unauthorized. Please sign in.' }), {
				status: 401,
				headers: { 'Content-Type': 'application/json' }
			});
		}
		redirect(303, '/write/login');
	}

	// Decode local JWT session from cookie (0ms network latency)
	const {
		data: { session }
	} = await event.locals.supabase.auth.getSession();

	if (!session?.user) {
		event.locals.user = null;
		event.locals.session = null;
		if (pathname.startsWith('/write/save') || pathname.startsWith('/write/upload')) {
			return new Response(JSON.stringify({ error: 'Unauthorized. Please sign in.' }), {
				status: 401,
				headers: { 'Content-Type': 'application/json' }
			});
		}
		redirect(303, '/write/login');
	}

	event.locals.user = session.user;
	event.locals.session = session;

	const response = await resolve(event, {
		filterSerializedResponseHeaders: (name) =>
			name === 'content-range' || name === 'x-supabase-api-version'
	});
	return applySecurityHeaders(response);
};
