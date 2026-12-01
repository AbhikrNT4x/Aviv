/**
 * Site-wide configuration.
 * Update SITE_URL to your actual deployed domain before going live.
 */
export const SITE_URL = 'https://abhikrnt4x.vercel.app';
export const SITE_NAME = 'Abhishek Kumar';
export const SITE_DESCRIPTION =
	'Cybersecurity undergraduate (B.Tech CSE) focused on open-source security engineering, reverse engineering, and Linux systems hardening.';
export const SITE_AUTHOR = 'Abhishek Kumar';
export const SITE_TWITTER = ''; // e.g. '@yourtwitterhandle'
export const SITE_OG_IMAGE = `${SITE_URL}/og-image.png`;
export const SITE_GITHUB = 'https://github.com/AbhikrNT4x';
export const SITE_EMAIL = 'abhikr6714@outlook.com';

/**
 * Optional branding split for the navigation bar:
 * - SITE_BRAND_PREFIX stays visible on small mobile screens.
 * - SITE_BRAND_SUFFIX is hidden on screens under 640px to prevent overflow.
 * If SITE_BRAND_SUFFIX is empty, the entire SITE_NAME is always displayed.
 */
export const SITE_BRAND_PREFIX = 'Abhishek';
export const SITE_BRAND_SUFFIX = 'Kumar';

/**
 * Standard page title formatter:
 * formatTitle('Articles') => "Articles | NativeNtdll"
 */
export function formatTitle(pageTitle?: string): string {
	return pageTitle ? `${pageTitle} | ${SITE_NAME}` : SITE_NAME;
}
