<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	// Active tab: 'login' or 'signup'
	let mode = $state<'login' | 'signup'>((data.initialMode as 'login' | 'signup') ?? 'login');
	let loading = $state(false);

	// Form inputs
	let email = $state('');
	let password = $state('');
	let confirmPassword = $state('');
	let showPassword = $state(false);
	let showConfirmPassword = $state(false);

	// Keep mode in sync if action returned a specific mode
	$effect(() => {
		if (form?.mode === 'signup' || form?.mode === 'login') {
			mode = form.mode;
		}
	});

	// Password strength calculation for sign up
	const passwordStrength = $derived.by(() => {
		if (!password) return 0;
		let score = 0;
		if (password.length >= 6) score += 1;
		if (password.length >= 8) score += 1;
		if (/[0-9]/.test(password)) score += 1;
		if (/[^A-Za-z0-9]/.test(password)) score += 1;
		return score; // 0 to 4
	});

	const strengthLabel = $derived.by(() => {
		if (passwordStrength === 0) return '';
		if (passwordStrength === 1) return 'Weak';
		if (passwordStrength === 2) return 'Fair';
		if (passwordStrength === 3) return 'Good';
		return 'Strong';
	});

	const strengthColor = $derived.by(() => {
		if (passwordStrength <= 1) return '#FF453A'; // Apple System Red
		if (passwordStrength === 2) return '#FF9F0A'; // Apple System Orange
		if (passwordStrength === 3) return '#30D158'; // Apple System Green
		return '#30D158';
	});
</script>

<svelte:head>
	<title>{mode === 'login' ? 'Sign In' : 'Create Account'} — Iris Writer</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="auth-root">
	<!-- Apple Ambient Glow Mesh -->
	<div class="mesh-aura aura-primary" aria-hidden="true"></div>
	<div class="mesh-aura aura-secondary" aria-hidden="true"></div>
	<div class="mesh-aura aura-tertiary" aria-hidden="true"></div>

	<!-- Main Glass Card -->
	<div class="apple-card">
		<!-- Card Top Specular Highlight -->
		<div class="card-specular" aria-hidden="true"></div>

		<!-- Apple Segmented Control (Sign In / Sign Up) -->
		<div class="segmented-control" role="tablist" aria-label="Authentication Options">
			<button
				type="button"
				role="tab"
				class="segment-btn"
				class:active={mode === 'login'}
				aria-selected={mode === 'login'}
				onclick={() => { mode = 'login'; }}
			>
				Sign In
			</button>
			<button
				type="button"
				role="tab"
				class="segment-btn"
				class:active={mode === 'signup'}
				aria-selected={mode === 'signup'}
				onclick={() => { mode = 'signup'; }}
			>
				Create Account
			</button>
		</div>

		<!-- Error Message Banner -->
		{#if form?.error}
			<div class="apple-alert error" role="alert">
				<span class="material-symbols-rounded alert-icon">error</span>
				<div class="alert-text">{form.error}</div>
			</div>
		{/if}

		<!-- Email Verification Notice -->
		{#if form?.success && form?.confirmationRequired}
			<div class="apple-alert success" role="status">
				<span class="material-symbols-rounded alert-icon">mark_email_read</span>
				<div class="alert-text">
					<strong>Verification Link Sent</strong>
					<p>Please check your inbox at <code>{form.email}</code> to confirm your account and sign in.</p>
				</div>
			</div>
		{/if}

		<!-- Form -->
		<form
			method="POST"
			action={mode === 'login' ? '?/login' : '?/signup'}
			class="auth-form"
			use:enhance={() => {
				loading = true;
				return async ({ update }) => {
					await update();
					loading = false;
				};
			}}
		>
			<!-- Email Input -->
			<div class="apple-field">
				<label for="auth-email" class="apple-label">Email Address</label>
				<div class="input-capsule">
					<span class="material-symbols-rounded input-icon" aria-hidden="true">mail</span>
					<input
						id="auth-email"
						name="email"
						type="email"
						class="apple-input"
						placeholder="name@example.com"
						autocomplete="email"
						required
						bind:value={email}
					/>
				</div>
			</div>

			<!-- Password Input -->
			<div class="apple-field">
				<div class="label-row">
					<label for="auth-password" class="apple-label">Password</label>
					{#if mode === 'signup' && password}
						<span class="strength-tag" style="color: {strengthColor}">
							{strengthLabel}
						</span>
					{/if}
				</div>
				<div class="input-capsule">
					<span class="material-symbols-rounded input-icon" aria-hidden="true">lock</span>
					<input
						id="auth-password"
						name="password"
						type={showPassword ? 'text' : 'password'}
						class="apple-input"
						placeholder={mode === 'login' ? '••••••••' : 'Minimum 6 characters'}
						autocomplete={mode === 'login' ? 'current-password' : 'new-password'}
						required
						bind:value={password}
					/>
					<button
						type="button"
						class="icon-toggle"
						onclick={() => (showPassword = !showPassword)}
						aria-label={showPassword ? 'Hide password' : 'Show password'}
					>
						<span class="material-symbols-rounded">
							{showPassword ? 'visibility_off' : 'visibility'}
						</span>
					</button>
				</div>

				<!-- Password Strength Bar (Sign Up Only) -->
				{#if mode === 'signup' && password}
					<div class="strength-track">
						<div
							class="strength-fill"
							style="width: {(passwordStrength / 4) * 100}%; background-color: {strengthColor};"
						></div>
					</div>
				{/if}
			</div>

			<!-- Confirm Password (Sign Up Only) -->
			{#if mode === 'signup'}
				<div class="apple-field">
					<label for="auth-confirm-password" class="apple-label">Confirm Password</label>
					<div class="input-capsule">
						<span class="material-symbols-rounded input-icon" aria-hidden="true">verified_user</span>
						<input
							id="auth-confirm-password"
							name="confirmPassword"
							type={showConfirmPassword ? 'text' : 'password'}
							class="apple-input"
							placeholder="Re-enter password"
							autocomplete="new-password"
							required
							bind:value={confirmPassword}
						/>
						<button
							type="button"
							class="icon-toggle"
							onclick={() => (showConfirmPassword = !showConfirmPassword)}
							aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
						>
							<span class="material-symbols-rounded">
								{showConfirmPassword ? 'visibility_off' : 'visibility'}
							</span>
						</button>
					</div>
				</div>
			{/if}

			<!-- Submit Button -->
			<button
				id="auth-submit-btn"
				type="submit"
				class="apple-submit-btn"
				disabled={loading}
			>
				{#if loading}
					<span class="apple-spinner" aria-hidden="true"></span>
					<span>{mode === 'login' ? 'Signing in…' : 'Creating account…'}</span>
				{:else}
					<span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
					<span class="material-symbols-rounded btn-arrow" aria-hidden="true">arrow_forward</span>
				{/if}
			</button>
		</form>

		<!-- Security / Privacy Footnote -->
		<div class="card-footer">
			<p class="footnote-text">
				{mode === 'login'
					? "Don't have an account yet? "
					: "Already have an account? "}
				<button
					type="button"
					class="switch-link"
					onclick={() => { mode = mode === 'login' ? 'signup' : 'login'; }}
				>
					{mode === 'login' ? 'Create one now' : 'Sign in here'}
				</button>
			</p>
		</div>
	</div>
</div>

<style>
	/* ── Root Canvas ── */
	.auth-root {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		background: #09090b;
		position: relative;
		overflow: hidden;
		padding: var(--space-6) var(--space-4);
		font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;
		-webkit-font-smoothing: antialiased;
		color: #f5f5f7;
	}


	/* ── Apple Ambient Mesh Orbs ── */
	.mesh-aura {
		position: absolute;
		border-radius: 50%;
		filter: blur(90px);
		opacity: 0.35;
		pointer-events: none;
		animation: mesh-drift 14s ease-in-out infinite alternate;
	}
	.aura-primary {
		width: 520px;
		height: 520px;
		top: -100px;
		left: -60px;
		background: radial-gradient(circle, #6c5ce7 0%, rgba(108, 92, 231, 0) 70%);
		animation-delay: 0s;
	}
	.aura-secondary {
		width: 480px;
		height: 480px;
		bottom: -100px;
		right: -60px;
		background: radial-gradient(circle, #0a84ff 0%, rgba(10, 132, 255, 0) 70%);
		animation-delay: -5s;
	}
	.aura-tertiary {
		width: 360px;
		height: 360px;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		background: radial-gradient(circle, #bf5af2 0%, rgba(191, 90, 242, 0) 70%);
		opacity: 0.18;
		animation-delay: -10s;
	}
	@keyframes mesh-drift {
		from { transform: translate(0, 0) scale(1); }
		to   { transform: translate(25px, 20px) scale(1.08); }
	}

	/* ── Apple Glass Card ── */
	.apple-card {
		position: relative;
		z-index: 10;
		width: 100%;
		max-width: 430px;
		padding: 38px 34px 30px;
		border-radius: 28px;
		background: rgba(22, 22, 28, 0.72);
		backdrop-filter: blur(50px) saturate(190%);
		-webkit-backdrop-filter: blur(50px) saturate(190%);
		border: 1px solid rgba(255, 255, 255, 0.14);
		box-shadow:
			0 24px 70px -10px rgba(0, 0, 0, 0.65),
			inset 0 1px 1px 0 rgba(255, 255, 255, 0.18);
		display: flex;
		flex-direction: column;
		gap: 22px;
		animation: card-appear 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
	}
	@keyframes card-appear {
		from { opacity: 0; transform: translateY(22px) scale(0.975); }
		to   { opacity: 1; transform: translateY(0) scale(1); }
	}

	.card-specular {
		position: absolute;
		top: 0;
		left: 15%;
		right: 15%;
		height: 1px;
		background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.4) 50%, transparent 100%);
		pointer-events: none;
	}


	/* ── Apple Segmented Control ── */
	.segmented-control {
		display: flex;
		padding: 3px;
		border-radius: 9999px;
		background: rgba(0, 0, 0, 0.28);
		border: 1px solid rgba(255, 255, 255, 0.09);
		gap: 3px;
	}
	.segment-btn {
		flex: 1;
		padding: 8px 14px;
		border-radius: 9999px;
		border: none;
		background: transparent;
		color: rgba(255, 255, 255, 0.58);
		font-size: 13px;
		font-weight: 500;
		cursor: pointer;
		font-family: inherit;
		transition:
			background 0.22s cubic-bezier(0.16, 1, 0.3, 1),
			color 0.22s ease,
			box-shadow 0.22s ease;
	}
	.segment-btn:hover {
		color: #ffffff;
	}
	.segment-btn.active {
		background: rgba(255, 255, 255, 0.16);
		color: #ffffff;
		font-weight: 600;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
	}

	/* ── Apple Alerts ── */
	.apple-alert {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		padding: 12px 16px;
		border-radius: 14px;
		font-size: 0.85rem;
		line-height: 1.45;
		animation: alert-pop 0.25s ease;
	}
	@keyframes alert-pop {
		from { opacity: 0; transform: scale(0.97); }
		to   { opacity: 1; transform: scale(1); }
	}
	.apple-alert.error {
		background: rgba(255, 69, 58, 0.14);
		border: 1px solid rgba(255, 69, 58, 0.3);
		color: #ffb4ab;
	}
	.apple-alert.success {
		background: rgba(48, 209, 88, 0.14);
		border: 1px solid rgba(48, 209, 88, 0.3);
		color: #7bf59d;
	}
	.alert-icon {
		font-size: 20px;
		flex-shrink: 0;
		margin-top: 1px;
	}
	.alert-text p {
		margin: 4px 0 0;
		font-size: 0.8rem;
		opacity: 0.9;
	}
	.alert-text code {
		background: rgba(0, 0, 0, 0.3);
		padding: 1px 5px;
		border-radius: 4px;
		font-family: monospace;
	}

	/* ── Auth Form ── */
	.auth-form {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.apple-field {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.label-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.apple-label {
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: rgba(255, 255, 255, 0.52);
	}
	.strength-tag {
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.03em;
	}

	/* ── Input Capsule ── */
	.input-capsule {
		position: relative;
		display: flex;
		align-items: center;
		background: rgba(255, 255, 255, 0.05);
		border: 1px solid rgba(255, 255, 255, 0.12);
		border-radius: 14px;
		transition:
			background 0.2s ease,
			border-color 0.2s ease,
			box-shadow 0.2s ease;
	}
	.input-capsule:focus-within {
		background: rgba(255, 255, 255, 0.08);
		border-color: #6c5ce7;
		box-shadow: 0 0 0 3.5px rgba(108, 92, 231, 0.28);
	}
	.input-icon {
		position: absolute;
		left: 14px;
		color: rgba(255, 255, 255, 0.42);
		font-size: 18px;
		pointer-events: none;
	}
	.apple-input {
		width: 100%;
		padding: 13px 44px 13px 44px;
		background: transparent;
		border: none;
		outline: none;
		color: #ffffff;
		font-size: 14.5px;
		font-family: inherit;
	}
	.apple-input::placeholder {
		color: rgba(255, 255, 255, 0.28);
	}
	.icon-toggle {
		position: absolute;
		right: 12px;
		background: none;
		border: none;
		cursor: pointer;
		color: rgba(255, 255, 255, 0.45);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 4px;
		border-radius: 8px;
		transition: color 0.15s ease, background 0.15s ease;
	}
	.icon-toggle:hover {
		color: #ffffff;
		background: rgba(255, 255, 255, 0.08);
	}
	.icon-toggle .material-symbols-rounded {
		font-size: 18px;
	}

	/* ── Strength Bar ── */
	.strength-track {
		height: 3px;
		width: 100%;
		border-radius: 9999px;
		background: rgba(255, 255, 255, 0.08);
		overflow: hidden;
		margin-top: 2px;
	}
	.strength-fill {
		height: 100%;
		transition: width 0.3s ease, background-color 0.3s ease;
		border-radius: 9999px;
	}

	/* ── Apple Primary Submit Button ── */
	.apple-submit-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		width: 100%;
		height: 48px;
		border-radius: 9999px;
		border: none;
		cursor: pointer;
		font-size: 15px;
		font-weight: 600;
		font-family: inherit;
		background: linear-gradient(180deg, #6c5ce7 0%, #5b4ae3 100%);
		color: #ffffff;
		box-shadow:
			0 4px 18px rgba(108, 92, 231, 0.45),
			inset 0 1px 0 rgba(255, 255, 255, 0.32);
		transition:
			opacity 0.2s ease,
			transform 0.15s cubic-bezier(0.16, 1, 0.3, 1),
			box-shadow 0.2s ease;
		margin-top: 4px;
	}
	.apple-submit-btn:hover:not(:disabled) {
		opacity: 0.94;
		transform: translateY(-1px);
		box-shadow:
			0 8px 26px rgba(108, 92, 231, 0.55),
			inset 0 1px 0 rgba(255, 255, 255, 0.35);
	}
	.apple-submit-btn:active:not(:disabled) {
		transform: scale(0.985);
	}
	.apple-submit-btn:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}
	.btn-arrow {
		font-size: 18px;
		transition: transform 0.15s ease;
	}
	.apple-submit-btn:hover:not(:disabled) .btn-arrow {
		transform: translateX(2px);
	}

	/* ── Apple Spinner ── */
	.apple-spinner {
		width: 18px;
		height: 18px;
		border: 2px solid rgba(255, 255, 255, 0.35);
		border-top-color: #ffffff;
		border-radius: 50%;
		animation: apple-spin 0.7s linear infinite;
	}
	@keyframes apple-spin {
		to { transform: rotate(360deg); }
	}

	/* ── Card Footer ── */
	.card-footer {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		border-top: 1px solid rgba(255, 255, 255, 0.08);
		padding-top: 16px;
		text-align: center;
	}
	.footnote-text {
		font-size: 13px;
		color: rgba(255, 255, 255, 0.55);
		margin: 0;
	}
	.switch-link {
		background: none;
		border: none;
		padding: 0;
		color: #a29bfe;
		font-size: inherit;
		font-weight: 600;
		cursor: pointer;
		font-family: inherit;
		text-decoration: underline;
		text-underline-offset: 3px;
		transition: color 0.15s ease;
	}
	.switch-link:hover {
		color: #ffffff;
	}

	/* ── Responsive ── */
	@media (max-width: 480px) {
		.apple-card {
			padding: 28px 20px 24px;
			border-radius: 24px;
		}
	}
</style>
