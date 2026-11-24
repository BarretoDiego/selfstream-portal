import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const docs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/docs' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    section: z.string().default('Documentação'),
    order: z.number(),
    readingTime: z.string().default('5 min'),
    updatedAt: z.string().default('2026-11-24'),
    keywords: z.array(z.string()).default([]),
  }),
});

export const collections = { docs };
