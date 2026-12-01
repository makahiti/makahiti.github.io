import fs from 'node:fs';
import path from 'node:path';
import type { SiteLocale } from '../config/site';

export interface ProfileData {
	name?: string;
	image?: string;
	imageAlt?: string;
	introduction?: string;
	contacts?: { label: string; url: string }[];
	skills?: string[];
	education?: { name: string; period?: string }[];
	certifications?: { name: string; date?: string }[];
}

export function loadProfile(locale: SiteLocale): ProfileData {
	const file = path.resolve('src/generated-content/data/profile.json');
	if (!fs.existsSync(file)) return {};
	const parsed = JSON.parse(fs.readFileSync(file, 'utf8')) as Partial<Record<SiteLocale, ProfileData>>;
	return parsed[locale] ?? {};
}
