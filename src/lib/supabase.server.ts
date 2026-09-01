import { createServerClient } from '@supabase/ssr';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';
import type { Cookies } from '@sveltejs/kit';

/**
 * Creates a server-side Supabase client that reads/writes the session cookie.
 * This is used in hooks.server.ts, +page.server.ts, and +server.ts files.
 *
 * The cookie adapter ensures:
 * - The session is stored as HttpOnly, Secure, SameSite=Lax cookies
 * - Refresh tokens are automatically used to renew expired access tokens
 * - The renewed token is set back into the response cookie
 */
export function createSupabaseServerClient(cookies: Cookies) {
	return createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
		cookies: {
			getAll: () => cookies.getAll(),
			setAll: (cookiesToSet) => {
				cookiesToSet.forEach(({ name, value, options }) => {
					cookies.set(name, value, {
						...options,
						// Security hardening
						httpOnly: true,
						secure: true,
						sameSite: 'lax',
						path: '/'
					});
				});
			}
		}
	});
}
