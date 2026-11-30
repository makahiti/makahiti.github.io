import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const language = z.enum(['ko', 'en']);
const category = z.enum(['infra', 'ai', 'dev', 'cs', 'free']);

const blog = defineCollection({
	loader: glob({ base: './src/generated-content/blog', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: () =>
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
			heroImage: z.string().optional(),
			cover: z.string().optional(),
			heroAlt: z.string().default(''),
			series: z.string().optional(),
			draft: z.boolean().default(true),
			approved: z.boolean().default(false),
			trusted: z.boolean().default(false),
			featured: z.boolean().default(false),
		}),
});

const projects = defineCollection({
	loader: glob({ base: './src/generated-content/projects', pattern: '**/*.{md,mdx}' }),
	schema: () =>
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
			approved: z.boolean().default(false),
			trusted: z.boolean().default(false),
			github: z.url().optional(),
			demo: z.url().optional(),
			cover: z.string().optional(),
			featured: z.boolean().default(false),
			translationKey: z.string().optional(),
			relatedPosts: z.array(z.string()).default([]),
			achievements: z.array(z.string()).default([]),
			architecture: z.string().optional(),
			technicalChallenges: z.array(z.string()).default([]),
			solutions: z.array(z.string()).default([]),
			retrospective: z.string().optional(),
		}),
});

export const collections = { blog, projects };
