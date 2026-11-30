import { siteConfig, type SiteLocale } from '@/config/site';

export const defaultLocale = siteConfig.defaultLocale;
export const locales = siteConfig.supportedLocales;

export function isSupportedLocale(value: string): value is SiteLocale {
	return locales.some((locale) => locale === value);
}
