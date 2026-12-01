/**
 * Site-wide configuration.
 * Update SITE_URL to your actual deployed domain before going live.
 */
export const SITE_URL = 'https://austinaviv.vercel.app';
export const SITE_NAME = 'Abhishek Kumar';
export const SITE_DESCRIPTION =
	'A premium personal knowledge base and blog covering cybersecurity, security research, Windows internals, Android security, Linux, and AI.';
export const SITE_AUTHOR = SITE_NAME;
export const SITE_TWITTER = ''; // e.g. '@yourtwitterhandle'
export const SITE_OG_IMAGE = `${SITE_URL}/og-image.png`;
export const SITE_GITHUB = 'https://github.com/AustinAviv';
export const SITE_YOUTUBE = 'https://www.youtube.com/@NativeNtdll';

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
