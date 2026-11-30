import type { CollectionEntry } from 'astro:content';

export function isPublishedBlogPost(entry: CollectionEntry<'blog'>): boolean {
	return entry.data.draft === false;
}
