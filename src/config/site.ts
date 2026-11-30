export const siteConfig = {
	name: 'MAKAHITI',
	url: 'https://makahiti.github.io',
	defaultLocale: 'ko',
	supportedLocales: ['ko', 'en'],
	localePrefixes: { ko: '', en: '/en' },
	routes: {
		blog: '/blog/',
		portfolio: '/portfolio/',
		project: '/portfolio/projects/[slug]/',
	},
	themeStorageKey: 'makahiti-theme',
	blogCategories: ['infra', 'ai', 'dev', 'cs', 'free'],
} as const;

export const BLOG_CATEGORIES = siteConfig.blogCategories;
export const POSTS_PER_PAGE = 10;
export const SITE_TITLE = siteConfig.name;
export const SITE_DESCRIPTION = '개발, 인프라, AI와 컴퓨터 과학을 기록하는 기술 블로그';

export type SiteLocale = (typeof siteConfig.supportedLocales)[number];
export type BlogCategory = (typeof siteConfig.blogCategories)[number];

export function localePrefix(locale: SiteLocale): string {
	return locale === 'en' ? '/en' : '';
}
