import fs from 'node:fs';
import path from 'node:path';
import { prepareContent } from './content-pipeline.mjs';

try {
	const result = prepareContent({
		source: process.env.CONTENT_SOURCE ? path.resolve(process.env.CONTENT_SOURCE) : undefined,
		destination: path.resolve('src/generated-content'),
		requireSource: process.env.REQUIRE_CONTENT_SOURCE === '1',
	});
	const generatedMedia = path.resolve('src/generated-content/media');
	const publicMedia = path.resolve('public/content-media');
	fs.rmSync(publicMedia, { recursive: true, force: true });
	if (fs.existsSync(generatedMedia)) fs.cpSync(generatedMedia, publicMedia, { recursive: true });
	console.log(`Prepared ${result.published} approved content entries and ${result.media} media files.`);
} catch (error) {
	console.error(error instanceof Error ? error.message : String(error));
	process.exitCode = 1;
}
