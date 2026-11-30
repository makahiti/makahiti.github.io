import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const language = z.enum(['ko', 'en']);
const category = z.enum(['infra', 'ai', 'dev', 'cs', 'free']);

const blog = defineCollection({
	// Load Markdown and MDX files in the `src/content/blog/` directory.
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			slug: z.string(),
			description: z.string(),
			category,
			tags: z.array(z.string()).default([]),
			// Transform string to Date object
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			lang: language.default('ko'),
			translationKey: z.string().optional(),
			heroImage: z.optional(image()),
			cover: z.optional(image()),
			series: z.string().optional(),
			draft: z.boolean().default(true),
			featured: z.boolean().default(false),
		}),
});

const projects = defineCollection({
	loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			slug: z.string(),
			description: z.string(),
			role: z.string(),
			techStack: z.array(z.string()),
			type: z.enum(['personal', 'team']),
			status: z.enum(['in-progress', 'completed', 'maintained', 'archived']),
			startDate: z.coerce.date(),
			endDate: z.coerce.date().optional(),
			lang: language,
			draft: z.boolean().default(true),
			github: z.string().url().optional(),
			demo: z.string().url().optional(),
			cover: z.optional(image()),
			featured: z.boolean().default(false),
			translationKey: z.string().optional(),
			relatedPosts: z.array(z.string()).default([]),
			achievements: z.array(z.string()).default([]),
		}),
});

export const collections = { blog, projects };
