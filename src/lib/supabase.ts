import { createBrowserClient } from '@supabase/ssr';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';

/**
 * Creates a Supabase browser client.
 * The SSR package stores the session in cookies (not localStorage),
 * so the session persists across page reloads and tabs.
 * Refresh tokens are handled automatically — you stay logged in
 * until you explicitly sign out.
 */
export function createSupabaseBrowserClient() {
	return createBrowserClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY);
}
