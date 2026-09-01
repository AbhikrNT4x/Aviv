import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { RateLimits } from '$lib/utils/rate-limiter.js';

export const load: PageServerLoad = async ({ locals, url }) => {
	// If already logged in, redirect to the home page
	if (locals.user) {
		redirect(303, '/write');
	}
	const mode: 'login' | 'signup' =
		url.searchParams.get('mode') === 'signup' ? 'signup' : 'login';
	return { session: null, initialMode: mode };
};

export const actions: Actions = {
	login: async ({ request, locals, getClientAddress }) => {
		const ip = getClientAddress();

		// ── Rate limit: 5 attempts per IP per 15 minutes ──
		const rl = RateLimits.login(ip);
		if (!rl.allowed) {
			return fail(429, {
				mode: 'login',
				error: `Too many login attempts. Please wait ${rl.retryAfterSeconds} seconds before trying again.`
			});
		}

		const data = await request.formData();
		const email = (data.get('email') as string | null)?.trim() ?? '';
		const password = (data.get('password') as string | null) ?? '';

		if (!email || !password) {
			return fail(400, { mode: 'login', error: 'Email and password are required.' });
		}

		// Basic email format check
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			return fail(400, { mode: 'login', error: 'Please enter a valid email address.' });
		}

		const { error: authError } = await locals.supabase.auth.signInWithPassword({
			email,
			password
		});

		if (authError) {
			// Generic error for security
			return fail(401, {
				mode: 'login',
				error: 'Invalid credentials. Please check your email and password.'
			});
		}

		// Session cookie is set automatically by the Supabase SSR client
		// Send user to home page after login
		redirect(303, '/');
	},

	signup: async ({ request, locals, url, getClientAddress }) => {
		const ip = getClientAddress();

		// ── Rate limit: 5 signups per IP per 30 minutes ──
		const rl = RateLimits.signup(ip);
		if (!rl.allowed) {
			return fail(429, {
				mode: 'signup',
				error: `Too many registration attempts. Please wait ${rl.retryAfterSeconds} seconds.`
			});
		}

		const data = await request.formData();
		const email = (data.get('email') as string | null)?.trim() ?? '';
		const password = (data.get('password') as string | null) ?? '';
		const confirmPassword = (data.get('confirmPassword') as string | null) ?? '';

		if (!email || !password) {
			return fail(400, { mode: 'signup', error: 'Email and password are required.' });
		}

		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			return fail(400, { mode: 'signup', error: 'Please enter a valid email address.' });
		}

		if (password.length < 6) {
			return fail(400, {
				mode: 'signup',
				error: 'Password must be at least 6 characters.'
			});
		}

		if (password !== confirmPassword) {
			return fail(400, {
				mode: 'signup',
				error: 'Passwords do not match.'
			});
		}

		const { data: authData, error: authError } = await locals.supabase.auth.signUp({
			email,
			password,
			options: {
				emailRedirectTo: `${url.origin}/auth/callback`
			}
		});

		if (authError) {
			return fail(400, {
				mode: 'signup',
				error: authError.message
			});
		}

		// If email confirmation is disabled in Supabase, session is created immediately
		if (authData.session) {
			redirect(303, '/');
		}

		// If email confirmation is enabled, inform the user
		return {
			mode: 'signup',
			success: true,
			confirmationRequired: true,
			email
		};
	}
};
