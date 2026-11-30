import rss from '@astrojs/rss';
import { getPublishedPosts } from '../../utils/content';
export async function GET(context) {
	const posts = await getPublishedPosts('en');
	return rss({ title: 'MAKAHITI', description: 'MAKAHITI technology blog', site: context.site, items: posts.map((post) => ({ ...post.data, link: `/en/blog/${post.data.slug}/` })) });
}
