import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { prepareContent, validateEntry } from '../tools/content-pipeline.mjs';

const fixture = path.resolve('tests/fixtures/content');

test('copies only approved, non-draft content', () => {
	const destination = fs.mkdtempSync(path.join(os.tmpdir(), 'makahiti-content-'));
	fs.rmSync(destination, { recursive: true });
	const result = prepareContent({ source: fixture, destination });
	assert.equal(result.published, 24);
	assert.equal(result.media, 1);
	assert.equal(fs.existsSync(path.join(destination, 'blog', 'private-draft.md')), false);
	assert.equal(fs.readFileSync(path.join(destination, 'blog', 'ko-post.md'), 'utf8').includes('한국어 테스트 글'), true);
	assert.equal(fs.existsSync(path.join(destination, 'media', 'fixture-image.svg')), true);
	fs.rmSync(destination, { recursive: true });
});

test('draft defaults to private', () => {
	assert.deepEqual(validateEntry('post.md', { title: 'T', slug: 'post', description: 'D', lang: 'ko' }, 'blog'), { publish: false });
});

test('rejects invalid language and unsafe image paths', () => {
	assert.throws(() => validateEntry('post.md', { title: 'T', slug: 'post', description: 'D', lang: 'jp', draft: false, approved: true }, 'blog'), /unsupported lang/);
	assert.throws(() => validateEntry('post.md', { title: 'T', slug: 'post', description: 'D', lang: 'ko', category: 'dev', pubDate: '2026-01-01', heroImage: '../secret.png', draft: false, approved: true }, 'blog'), /unsafe image path/);
});

test('rejects duplicate slugs per language and collection', () => {
	const source = fs.mkdtempSync(path.join(os.tmpdir(), 'makahiti-source-'));
	const blog = path.join(source, 'content', 'blog'); fs.mkdirSync(blog, { recursive: true });
	const body = `---\ntitle: T\nslug: duplicate\ndescription: D\ncategory: dev\npubDate: 2026-01-01\nlang: ko\ndraft: false\napproved: true\n---\nbody`;
	fs.writeFileSync(path.join(blog, 'a.md'), body); fs.writeFileSync(path.join(blog, 'b.md'), body);
	assert.throws(() => prepareContent({ source, destination: path.join(source, 'out') }), /duplicate slug/);
	fs.rmSync(source, { recursive: true });
});

test('rejects missing allow-listed media', () => {
	const source = fs.mkdtempSync(path.join(os.tmpdir(), 'makahiti-media-'));
	const blog = path.join(source, 'content', 'blog'); fs.mkdirSync(blog, { recursive: true });
	fs.writeFileSync(path.join(blog, 'post.md'), `---\ntitle: T\nslug: post\ndescription: D\ncategory: dev\npubDate: 2026-01-01\nlang: ko\nheroImage: media/missing.png\ndraft: false\napproved: true\n---\nbody`);
	assert.throws(() => prepareContent({ source, destination: path.join(source, 'out') }), /missing or unsafe media/);
	fs.rmSync(source, { recursive: true });
});

function bodyImageFixture(t) {
	const root = fs.mkdtempSync(path.join(os.tmpdir(), 'makahiti-body-images-'));
	t.after(() => fs.rmSync(root, { recursive: true, force: true }));
	const source = path.join(root, 'source');
	const blog = path.join(source, 'content', 'blog');
	const media = path.join(source, 'media');
	const destination = path.join(root, 'out');
	fs.mkdirSync(blog, { recursive: true });
	fs.mkdirSync(media);
	return {
		root, source, media, destination,
		post(file, body, { draft = false, approved = true } = {}) {
			const slug = path.basename(file, path.extname(file));
			fs.writeFileSync(path.join(blog, file), `---\ntitle: T\nslug: ${slug}\ndescription: D\ncategory: dev\npubDate: 2026-01-01\nlang: ko\ndraft: ${draft}\napproved: ${approved}\ntrusted: true\n---\n${body}`);
		},
	};
}

test('copies only the images rendered by approved Markdown and trusted MDX bodies', (t) => {
	const { source, media, destination, post } = bodyImageFixture(t);
	post('public.md', [
		'![inline](/content-media/nested/inline.png)',
		'![reference][photo]\n\n[photo]: /content-media/ref.png',
		'<figure><img alt="a > b" src=\'/content-media/raw.png?size=large#image\'></figure>',
		'`![code](/content-media/code.png)`',
		'[unused]: /content-media/unused.png',
		'![external](https://example.com/content-media/external.png)',
	].join('\n\n'));
	post('public-mdx.mdx', '<figure><img src="/content-media/mdx.png" /></figure>');
	post('draft.md', '![draft](/content-media/draft.png)', { draft: true });
	post('unapproved.mdx', '<img src="/content-media/unapproved.png" />', { approved: false });
	fs.mkdirSync(path.join(media, 'nested'));
	const allowed = ['nested/inline.png', 'ref.png', 'raw.png', 'mdx.png'];
	const excluded = ['draft.png', 'unapproved.png', 'code.png', 'unused.png', 'unreferenced.png', 'external.png'];
	for (const file of [...allowed, ...excluded]) fs.writeFileSync(path.join(media, file), file);
	assert.deepEqual(prepareContent({ source, destination }), { published: 2, media: 4 });
	for (const file of allowed) assert.equal(fs.readFileSync(path.join(destination, 'media', file), 'utf8'), file);
	for (const file of excluded) assert.equal(fs.existsSync(path.join(destination, 'media', file)), false, file);
});

test('fails on a missing body image before replacing existing output', (t) => {
	const { source, destination, post } = bodyImageFixture(t);
	post('public.md', '![cover](/content-media/missing.png)');
	fs.mkdirSync(destination);
	fs.writeFileSync(path.join(destination, 'previous.txt'), 'previous output');
	assert.throws(() => prepareContent({ source, destination }), /missing or unsafe media: media\/missing\.png/);
	assert.equal(fs.readFileSync(path.join(destination, 'previous.txt'), 'utf8'), 'previous output');
});

test('copies approved body videos and posters without exposing draft media', (t) => {
	const { source, media, destination, post } = bodyImageFixture(t);
	post('public.md', '<video poster="/content-media/poster.webp"><source src="/content-media/demo.mp4" type="video/mp4"></video>');
	post('draft.md', '<video src="/content-media/draft.mp4"></video>', { draft: true });
	for (const file of ['poster.webp', 'demo.mp4', 'draft.mp4']) fs.writeFileSync(path.join(media, file), file);
	assert.deepEqual(prepareContent({ source, destination }), { published: 1, media: 2 });
	assert.deepEqual(fs.readdirSync(path.join(destination, 'media')).sort(), ['demo.mp4', 'poster.webp']);
	post('public.md', '<video src="/content-media/%2e%2e/demo.mp4"></video>');
	assert.throws(() => prepareContent({ source, destination }), /unsafe body video path/);
});

test('rejects plain and encoded traversal in body image URLs', (t) => {
	const { source, destination, post } = bodyImageFixture(t);
	for (const unsafe of ['../secret.png', '%2e%2e/secret.png', 'folder%2fsecret.png', 'folder%5csecret.png']) {
		post('public.md', `<img src="/content-media/${unsafe}">`);
		assert.throws(() => prepareContent({ source, destination }), /unsafe body image path/, unsafe);
	}
});

test('rejects an image reached through a symlink outside media', (t) => {
	const { root, source, media, destination, post } = bodyImageFixture(t);
	const outside = path.join(root, 'outside');
	fs.mkdirSync(outside);
	fs.writeFileSync(path.join(outside, 'secret.png'), 'must not publish');
	fs.symlinkSync(outside, path.join(media, 'linked'), process.platform === 'win32' ? 'junction' : 'dir');
	post('public.md', '![image](/content-media/linked/secret.png)');
	assert.throws(() => prepareContent({ source, destination }), /unsafe source symlink/);
	assert.equal(fs.existsSync(destination), false);
});

test('requires explicit profile approval', () => {
	const source = fs.mkdtempSync(path.join(os.tmpdir(), 'makahiti-profile-'));
	fs.mkdirSync(path.join(source, 'data'), { recursive: true });
	fs.writeFileSync(path.join(source, 'data', 'profile.json'), JSON.stringify({ approved: false, ko: {}, en: {} }));
	assert.throws(() => prepareContent({ source, destination: path.join(source, 'out') }), /approved must be true/);
	fs.rmSync(source, { recursive: true });
});

test('rejects unsafe profile image paths', () => {
	const source = fs.mkdtempSync(path.join(os.tmpdir(), 'makahiti-profile-image-'));
	fs.mkdirSync(path.join(source, 'data'), { recursive: true });
	fs.writeFileSync(path.join(source, 'data', 'profile.json'), JSON.stringify({ approved: true, ko: { image: '../private.png' }, en: {} }));
	assert.throws(() => prepareContent({ source, destination: path.join(source, 'out') }), /unsafe ko image path/);
	fs.rmSync(source, { recursive: true });
});
