import { getCollection } from 'astro:content';
import rss from '@astrojs/rss';
import { SITE_DESCRIPTION, SITE_TITLE } from '../site-constants';
import { isPublishedBlogPost } from '../utils/content';

export async function GET(context) {
	const posts = await getCollection('blog', isPublishedBlogPost);
	return rss({
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		site: context.site,
		items: posts.map((post) => ({
			...post.data,
			link: `/blog/${post.data.slug}/`,
		})),
	});
}
