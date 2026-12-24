import fs from 'node:fs';
import path from 'node:path';
import { markdownToHast, mdxToHast } from 'satteri';
import { parse } from 'yaml';

const categories = new Set(['infra', 'ai', 'dev', 'cs', 'free']);
const languages = new Set(['ko', 'en']);
const extensions = new Set(['.md', '.mdx']);

function parseEntry(text, file) {
	const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
	if (!match) throw new Error(`${file}: YAML frontmatter is required`);
	const data = parse(match[1]);
	if (!data || typeof data !== 'object') throw new Error(`${file}: invalid frontmatter`);
	return { data, body: text.slice(match[0].length) };
}

export function parseFrontmatter(text, file) {
	return parseEntry(text, file).data;
}

function requiredString(data, key, file) {
	if (typeof data[key] !== 'string' || !data[key].trim()) throw new Error(`${file}: ${key} is required`);
}

function assertSafeRelative(value, file, field) {
	if (typeof value !== 'string') return;
	const normalized = value.replaceAll('\\', '/');
	if (path.isAbsolute(value) || /[:?#\x00-\x1f]/.test(normalized) || normalized.split('/').some((part) => !part || /[. ]$/.test(part))) {
		throw new Error(`${file}: unsafe ${field} path`);
	}
	if (!normalized.startsWith('media/')) throw new Error(`${file}: ${field} must be under media/`);
}

function collectBodyMedia(body, file, media) {
	const parseBody = path.extname(file) === '.mdx' ? mdxToHast : markdownToHast;
	const publicPrefix = '/content-media/';
	function addReference(src, field) {
		if (typeof src !== 'string' || !src.startsWith(publicPrefix)) return;
		let segments;
		try { segments = src.slice(publicPrefix.length).split(/[?#]/, 1)[0].split('/').map(decodeURIComponent); }
		catch { throw new Error(`${file}: unsafe ${field} path`); }
		if (segments.some((part) => /[/\\%]/.test(part))) throw new Error(`${file}: unsafe ${field} path`);
		const reference = `media/${segments.join('/')}`;
		assertSafeRelative(reference, file, field);
		media.add(reference);
	}
	function visit(node, inVideo = false) {
		const isJsx = node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement';
		const tag = node.type === 'element' ? node.tagName : isJsx ? node.name : undefined;
		const attribute = (name) => node.type === 'element'
			? node.properties[name]
			: node.attributes?.find((attr) => attr.type === 'mdxJsxAttribute' && attr.name === name)?.value;
		if (tag === 'img') addReference(attribute('src'), 'body image');
		if (tag === 'a') addReference(attribute('href'), 'body media link');
		if (tag === 'video') addReference(attribute('poster'), 'body video poster');
		if (tag === 'video' || (tag === 'source' && inVideo)) addReference(attribute('src'), 'body video');
		for (const child of node.children ?? []) visit(child, inVideo || tag === 'video');
	}
	visit(parseBody(body, { features: { rawHtml: true } }));
}

function sourceStat(source, relative) {
	let current = source;
	let stat;
	for (const part of relative.split('/')) {
		current = path.join(current, part);
		stat = fs.lstatSync(current, { throwIfNoEntry: false });
		if (!stat) return undefined;
		if (stat.isSymbolicLink()) throw new Error(`unsafe source symlink: ${relative}`);
	}
	return stat;
}

function assertHttps(value, file, field) {
	if (value === undefined) return;
	try { if (new URL(value).protocol !== 'https:') throw new Error(); }
	catch { throw new Error(`${file}: ${field} must be an https URL`); }
}

export function validateEntry(file, data, kind) {
	for (const field of ['title', 'slug', 'description', 'lang']) requiredString(data, field, file);
	if (!languages.has(data.lang)) throw new Error(`${file}: unsupported lang`);
	if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)) throw new Error(`${file}: invalid slug`);
	if (data.draft !== false || data.approved !== true) return { publish: false };
	if (path.extname(file) === '.mdx' && data.trusted !== true) throw new Error(`${file}: published MDX must be trusted`);
	if (kind === 'blog') {
		if (!categories.has(data.category)) throw new Error(`${file}: invalid category`);
		requiredString(data, 'pubDate', file);
		assertSafeRelative(data.heroImage ?? data.cover, file, 'image');
	} else {
		for (const field of ['role', 'type', 'status', 'startDate']) requiredString(data, field, file);
		if (!Array.isArray(data.techStack)) throw new Error(`${file}: techStack must be an array`);
		assertSafeRelative(data.cover, file, 'cover');
		assertSafeRelative(data.cardCover, file, 'cardCover');
		if (data.gallery !== undefined && !Array.isArray(data.gallery)) throw new Error(`${file}: gallery must be an array`);
		for (const image of data.gallery ?? []) assertSafeRelative(image, file, 'gallery image');
		assertHttps(data.github, file, 'github');
		assertHttps(data.demo, file, 'demo');
		if (Array.isArray(data.relatedPosts) && data.relatedPosts.some((href) => typeof href !== 'string' || !/^\/(?:en\/)?blog\/[a-z0-9-]+\/$/.test(href))) throw new Error(`${file}: invalid relatedPosts path`);
	}
	return { publish: true };
}

function walk(directory) {
	return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
		const full = path.join(directory, entry.name);
		if (entry.isSymbolicLink()) throw new Error(`unsafe content symlink: ${full}`);
		return entry.isDirectory() ? walk(full) : entry.isFile() ? [full] : [];
	});
}

export function prepareContent({ source, destination, requireSource = false }) {
	if (!source || !fs.existsSync(source)) {
		if (requireSource) throw new Error('CONTENT_SOURCE is required and must exist');
		fs.rmSync(destination, { recursive: true, force: true });
		fs.mkdirSync(path.join(destination, 'blog'), { recursive: true });
		fs.mkdirSync(path.join(destination, 'projects'), { recursive: true });
		return { published: 0, media: 0 };
	}

	const pending = [];
	const slugs = new Set();
	const media = new Set();
	for (const kind of ['blog', 'projects']) {
		if (!sourceStat(source, `content/${kind}`)?.isDirectory()) continue;
		const root = path.join(source, 'content', kind);
		for (const file of walk(root).filter((item) => extensions.has(path.extname(item)))) {
			const { data, body } = parseEntry(fs.readFileSync(file, 'utf8'), file);
			if (!validateEntry(file, data, kind === 'projects' ? 'project' : 'blog').publish) continue;
			const key = `${kind}:${data.lang}:${data.slug}`;
			if (slugs.has(key)) throw new Error(`${file}: duplicate slug ${data.lang}/${data.slug}`);
			slugs.add(key);
			const project = kind === 'projects' ? data : undefined;
			const diagram = project?.overview?.diagram;
			const serviceScreens = Array.isArray(project?.serviceGallery?.screens)
				? project.serviceGallery.screens.map((screen) => screen?.image)
				: [];
			const caseFigures = Array.isArray(project?.caseStudies)
				? project.caseStudies.map((item) => item?.figure?.image)
				: [];
			const references = [data.heroImage, data.cover, project?.cardCover, project?.service?.screen?.image, diagram?.image, diagram?.mobile, ...serviceScreens, ...caseFigures, ...(data.gallery ?? [])];
			for (const reference of references.filter((value) => typeof value === 'string')) {
				assertSafeRelative(reference, file, 'image');
				media.add(reference.replaceAll('\\', '/'));
			}
			collectBodyMedia(body, file, media);
			pending.push({ kind, file, relative: path.relative(root, file) });
		}
	}
	const profile = path.join(source, 'data', 'profile.json');
	let profileData;
	if (sourceStat(source, 'data/profile.json')?.isFile()) {
		profileData = JSON.parse(fs.readFileSync(profile, 'utf8'));
		if (profileData.approved !== true) throw new Error('profile.json: approved must be true');
		for (const locale of ['ko', 'en']) {
			const localized = profileData[locale] ?? {};
			const contacts = localized.contacts ?? [];
			if (!Array.isArray(contacts)) throw new Error(`profile.json: ${locale}.contacts must be an array`);
			for (const contact of contacts) assertHttps(contact?.url, 'profile.json', `${locale} contact`);
			assertSafeRelative(localized.image, 'profile.json', `${locale} image`);
			if (typeof localized.image === 'string') media.add(localized.image.replaceAll('\\', '/'));
		}
	}

	const sourceMedia = path.resolve(source, 'media');
	for (const reference of media) {
		if (!sourceStat(source, reference)?.isFile()) throw new Error(`missing or unsafe media: ${reference}`);
	}

	const staging = `${destination}.staging-${process.pid}-${Date.now()}`;
	fs.rmSync(staging, { recursive: true, force: true });
	fs.mkdirSync(staging, { recursive: true });
	for (const item of pending) {
		const target = path.join(staging, item.kind, item.relative);
		fs.mkdirSync(path.dirname(target), { recursive: true });
		fs.copyFileSync(item.file, target);
	}
	for (const reference of media) {
		const clean = reference.replace(/^media\//, '');
		const target = path.join(staging, 'media', clean);
		fs.mkdirSync(path.dirname(target), { recursive: true });
		fs.copyFileSync(path.join(sourceMedia, clean), target);
	}
	if (profileData) {
		const target = path.join(staging, 'data', 'profile.json');
		fs.mkdirSync(path.dirname(target), { recursive: true });
		fs.copyFileSync(profile, target);
	}
	fs.rmSync(destination, { recursive: true, force: true });
	fs.renameSync(staging, destination);
	return { published: pending.length, media: media.size };
}
