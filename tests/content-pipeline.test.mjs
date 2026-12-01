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
