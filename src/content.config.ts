import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { brandify } from './data/site';

const branded = () => z.string().transform(brandify);

const docs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/docs' }),
  schema: z.object({
    title: branded(),
    description: branded(),
    section: branded().default('Documentação'),
    order: z.number(),
    readingTime: z.string().default('5 min'),
    updatedAt: z.string().default('2026-11-24'),
    keywords: z.array(branded()).default([]),
  }),
});

export const collections = { docs };
