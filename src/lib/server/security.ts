import path from 'path';

/**
 * Asserts that a resolved file path stays within the allowed base directory.
 * Prevents path traversal attacks (e.g. slug = "../../etc/passwd").
 * Server-only utility.
 *
 * Throws an Error if the path escapes the base.
 */
export function assertSafePath(baseDir: string, targetPath: string): void {
	const resolvedBase = path.resolve(baseDir);
	const resolvedTarget = path.resolve(targetPath);

	if (!resolvedTarget.startsWith(resolvedBase + path.sep) && resolvedTarget !== resolvedBase) {
		throw new Error(`Path traversal detected: "${targetPath}" escapes base "${baseDir}"`);
	}
}
