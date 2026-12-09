import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const blog = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/blog",
    generateId: ({ entry }) =>
      entry.replace(/\/index\.md$/, "").replace(/\.md$/, ""),
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string().optional(),
      date: z.coerce.date(),
      image: image().optional(),
      imageAlt: z.string().optional(),
      // Leave out for team posts.
      authors: z
        .array(
          z
            .object({
              name: z.string(),
              guest: z.boolean().default(false),
              affiliation: z.string().optional(),
            })
            .strict(),
        )
        .min(1)
        .optional(),
    }),
});

export const collections = { blog };
