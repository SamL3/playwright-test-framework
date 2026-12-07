import { z } from 'zod';

/** Shape of one article as returned by the API (extra fields are allowed). */
export const ArticleSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  body: z.string(),
  tagList: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
  author: z.object({ username: z.string() }),
});

export const ArticleResponseSchema = z.object({ article: ArticleSchema });

export const ArticleListResponseSchema = z.object({
  articles: z.array(ArticleSchema),
  articlesCount: z.number().int().nonnegative(),
});

export type ArticleDto = z.infer<typeof ArticleSchema>;
