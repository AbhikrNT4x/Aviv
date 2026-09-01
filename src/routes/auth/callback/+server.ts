import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createSupabaseServerClient } from '$lib/supabase.server';

/**
 * Auth Callback Route
 *
 * When a user clicks the verification link in their email, Supabase
 * redirects them here with an auth code (?code=...).
 *
 * We exchange that code for an active session (storing the JWT
 * in HttpOnly cookies), and then redirect to the home page (/).
 */
export const GET: RequestHandler = async (event) => {
	const code = event.url.searchParams.get('code');
	const next = event.url.searchParams.get('next') ?? '/';

	if (code) {
		const supabase = createSupabaseServerClient(event.cookies);
		const { error } = await supabase.auth.exchangeCodeForSession(code);
		if (!error) {
			redirect(303, next);
		}
	}

	// If there's an error in the URL (e.g. otp_expired) or code exchange failed
	const errorDesc = event.url.searchParams.get('error_description');
	if (errorDesc) {
		redirect(303, `/write/login?error=${encodeURIComponent(errorDesc)}`);
	}

	redirect(303, '/');
};
