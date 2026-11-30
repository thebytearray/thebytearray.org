import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const schema = ({ image }: SchemaContext) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      /** Set when a post is revised; search engines read it as the modified date. */
      updated: z.coerce.date().optional(),
      /** Match a name in `team` (src/data/site.ts) to link the author's profile. */
      author: z.string(),
      description: z.string(),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
      cover: image().optional(),
      coverAlt: z.string().optional(),
    });

// Posts: product news and announcements, at /blog/.
const blog = defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/blog' }), schema });
// Guides: how-to articles for the apps, at /guides/.
const guides = defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/guides' }), schema });

export const collections = { blog, guides };
