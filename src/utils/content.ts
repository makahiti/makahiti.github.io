import { getCollection, type CollectionEntry } from 'astro:content';
import { POSTS_PER_PAGE, localePrefix, type SiteLocale } from '../config/site';

export function isPublishedBlogPost(entry: CollectionEntry<'blog'>): boolean {
	return entry.data.draft === false && entry.data.approved === true;
}

export function isPublishedProject(entry: CollectionEntry<'projects'>): boolean {
	return entry.data.draft === false && entry.data.approved === true;
}

export function sortPosts(posts: CollectionEntry<'blog'>[]): CollectionEntry<'blog'>[] {
	return posts.toSorted((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function normalizeTaxonomy(value: string): string {
	return value.trim().toLocaleLowerCase('en-US').replace(/\s+/g, '-');
}

export { POSTS_PER_PAGE };

export async function getPublishedPosts(locale: SiteLocale): Promise<CollectionEntry<'blog'>[]> {
	return sortPosts(await getCollection('blog', (entry) => isPublishedBlogPost(entry) && entry.data.lang === locale));
}

export async function getPublishedProjects(locale: SiteLocale): Promise<CollectionEntry<'projects'>[]> {
	return getCollection('projects', (entry) => isPublishedProject(entry) && entry.data.lang === locale);
}

export function blogPath(locale: SiteLocale, slug = ''): string {
	return `${localePrefix(locale)}/blog/${slug ? `${slug}/` : ''}`;
}

export function projectPath(locale: SiteLocale, slug = ''): string {
	return `${localePrefix(locale)}/portfolio/${slug ? `projects/${slug}/` : ''}`;
}

export function findTranslation<T extends CollectionEntry<'blog'> | CollectionEntry<'projects'>>(entry: T, entries: T[]): T | undefined {
	const key = entry.data.translationKey;
	return key ? entries.find((candidate) => {
		const published = candidate.collection === 'blog'
			? isPublishedBlogPost(candidate as CollectionEntry<'blog'>)
			: isPublishedProject(candidate as CollectionEntry<'projects'>);
		return published && candidate.data.translationKey === key && candidate.data.lang !== entry.data.lang;
	}) : undefined;
}
