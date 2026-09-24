/**
 * Ebooks and PDF Guides data configuration.
 *
 * How to add your PDFs:
 * 1. Place your PDF file in `/static/ebooks/` (e.g. `static/ebooks/my-guide.pdf`).
 *    Any PDF in `static/ebooks/` is automatically detected!
 * 2. Or add an entry to the array below to customize its title, description, or external URL.
 */

export interface EbookItem {
	id: string;
	title: string;
	subtitle?: string;
	description?: string;
	category?: string;
	/**
	 * Relative URL (e.g. '/ebooks/my-guide.pdf') or full external URL.
	 */
	fileUrl: string;
	fileSize?: string;
	pages?: number;
	year?: string;
	badge?: string;
}

export const ebooks: EbookItem[] = [
	// Add your custom PDFs here, or drop them directly into static/ebooks/
];
