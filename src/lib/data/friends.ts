/**
 * Friends & Webring data.
 * Add or edit your friends' names and website URLs below line by line.
 */

export interface Friend {
	name: string;
	website: string;
	description?: string;
	avatar?: string;
	tags?: string[];
}

export const friends: Friend[] = [
	{
		name: 'xyamzw',
		website: 'https://xyamzw.top',
		description: 'Frontend Engineer',
		tags: ['Web', 'TypeScript', 'JavaScript']
	}
];
