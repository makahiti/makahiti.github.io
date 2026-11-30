import type { CollectionEntry } from 'astro:content';

export function isPublishedBlogPost(entry: CollectionEntry<'blog'>): boolean {
	return entry.data.draft === false;
}

export function isPublishedProject(entry: CollectionEntry<'projects'>): boolean {
	return entry.data.draft === false;
}

export function sortPosts(posts: CollectionEntry<'blog'>[]): CollectionEntry<'blog'>[] {
	return posts.toSorted((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function normalizeTaxonomy(value: string): string {
	return value.trim().toLocaleLowerCase('en-US').replace(/\s+/g, '-');
}

export const POSTS_PER_PAGE = 10;
