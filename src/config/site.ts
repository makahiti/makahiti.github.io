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

export type SiteLocale = (typeof siteConfig.supportedLocales)[number];
export type BlogCategory = (typeof siteConfig.blogCategories)[number];
