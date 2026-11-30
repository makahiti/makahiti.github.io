import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from './content-pipeline.mjs';

const dist = path.resolve('dist');
if (!fs.existsSync(dist)) throw new Error('dist is missing; run the production build first');
const markers = (process.env.FORBIDDEN_BUILD_MARKERS ?? '').split(',').map((item) => item.trim()).filter(Boolean);
const source = process.env.CONTENT_SOURCE ? path.resolve(process.env.CONTENT_SOURCE) : undefined;
const files = [];
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
	const full = path.join(dir, entry.name);
	entry.isDirectory() ? walk(full) : files.push(full);
});
walk(dist);
if (source && fs.existsSync(source)) {
	const sourceFiles = [];
	const walkSource = (dir) => { if (!fs.existsSync(dir)) return; fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => { const full = path.join(dir, entry.name); entry.isDirectory() ? walkSource(full) : sourceFiles.push(full); }); };
	walkSource(path.join(source, 'content'));
	for (const file of sourceFiles.filter((item) => /\.mdx?$/.test(item))) {
		const data = parseFrontmatter(fs.readFileSync(file, 'utf8'), file);
		if (data.draft !== false || data.approved !== true) markers.push(data.title, data.slug, data.heroImage, data.cover);
	}
}
for (const marker of markers) {
	if (typeof marker !== 'string' || marker.length < 4) continue;
	const leaked = files.find((file) => fs.readFileSync(file).includes(Buffer.from(marker)));
	if (leaked) throw new Error(`Forbidden marker found in build output: ${path.relative(dist, leaked)}`);
}
if (!fs.existsSync(path.join(dist, 'pagefind'))) throw new Error('Pagefind index is missing');
console.log(`Build audit passed for ${files.length} files and ${markers.length} forbidden markers.`);
