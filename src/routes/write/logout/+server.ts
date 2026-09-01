import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals }) => {
	await locals.supabase.auth.signOut();
	// Cookies are cleared automatically by the Supabase SSR client
	redirect(303, '/write/login');
};
