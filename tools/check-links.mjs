import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
const html = [];
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
	const full = path.join(dir, entry.name);
	entry.isDirectory() ? walk(full) : entry.name.endsWith('.html') && html.push(full);
});
walk(dist);
const failures = [];
for (const file of html) {
	const text = fs.readFileSync(file, 'utf8');
	for (const match of text.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
		const url = match[1].split(/[?#]/)[0];
		if (!url || url.startsWith('/_astro/') || url.startsWith('/pagefind/')) continue;
		const target = path.join(dist, url.replace(/^\//, ''));
		const candidates = [target, `${target}.html`, path.join(target, 'index.html')];
		if (!candidates.some((candidate) => fs.existsSync(candidate))) failures.push(`${path.relative(dist, file)} -> ${url}`);
	}
}
if (failures.length) throw new Error(`Broken internal links:\n${[...new Set(failures)].join('\n')}`);
console.log(`Internal link check passed for ${html.length} HTML files.`);
