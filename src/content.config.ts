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
			cardCover: z.string().startsWith('media/').optional(),
			gallery: z.array(z.string()).default([]),
			overview: z.object({
				decision: z.string().min(1),
				result: z.string().min(1),
				story: z.object({
					team: z.string().min(1),
					scope: z.string().min(1),
					problem: z.string().min(1),
					brief: z.object({
						problem: z.string().min(1),
						decision: z.string().min(1),
						result: z.object({
							value: z.string().min(1),
							context: z.string().min(1),
							caseLink: z.object({ id: z.string().min(1), label: z.string().min(1) }).optional(),
						}),
						cardResult: z.string().min(1).optional(),
					}).optional(),
					galleryHeading: z.string().min(1).optional(),
				}).optional(),
				detailPreviews: z.object({
					contribution: z.string().min(1),
					technology: z.string().min(1),
					results: z.string().min(1),
				}).optional(),
				diagram: z.object({
					image: z.string().startsWith('media/'),
					mobile: z.string().startsWith('media/').optional(),
					alt: z.string().min(1),
					width: z.number().int().positive(),
					height: z.number().int().positive(),
				}),
			}).optional(),
			serviceGallery: z.object({
				portrait: z.boolean().default(false),
				screens: z.array(z.object({
					image: z.string().startsWith('media/'),
					title: z.string().min(1),
					alt: z.string().min(1),
					caption: z.string().min(1),
				})).min(2),
			}).optional(),
			service: z.object({
				purpose: z.string(),
				journey: z.array(z.string()).min(2),
				screen: z.object({
					image: z.string(),
					alt: z.string(),
					caption: z.string(),
					width: z.number().int().positive().optional(),
					height: z.number().int().positive().optional(),
					portrait: z.boolean().optional(),
				}).optional(),
				system: z.object({
					title: z.string(),
					explanation: z.string(),
					entry: z.string().optional(),
					lanes: z.array(z.object({
						label: z.string(),
						steps: z.array(z.string()).min(2),
						outcome: z.string().optional(),
					})).min(1),
					note: z.string(),
				}),
			}).optional(),
			metrics: z.array(z.object({ value: z.string(), label: z.string(), note: z.string().optional() })).default([]),
			architectureSteps: z.array(z.object({ name: z.string(), detail: z.string() })).default([]),
			ownership: z.object({ owned: z.array(z.string()), collaborated: z.array(z.string()) }).optional(),
			caseStudies: z.array(z.object({
				featured: z.boolean().optional(),
				title: z.string(),
				summary: z.string(),
				problem: z.string(),
				action: z.string(),
				result: z.string(),
				evidence: z.array(z.string()).default([]),
				navigation: z.object({ id: z.string(), label: z.string() }).optional(),
				comparison: z.object({
					caption: z.string(),
					columns: z.array(z.string()).min(2),
					rows: z.array(z.array(z.string())).min(1),
				}).refine(({ columns, rows }) => rows.every((row) => row.length === columns.length), { message: 'Comparison rows must match the columns.' }).optional(),
				figure: z.object({ image: z.string(), alt: z.string(), caption: z.string() }).optional(),
			})).default([]),
			featured: z.boolean().default(false),
			featuredOrder: z.number().int().positive().optional(),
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
