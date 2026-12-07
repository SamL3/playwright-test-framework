import { z } from 'zod';

export const UserResponseSchema = z.object({
  user: z.object({
    email: z.string().email(),
    username: z.string().min(1),
    token: z.string().min(20),
  }),
});

export const ProfileResponseSchema = z.object({
  profile: z.object({
    username: z.string().min(1),
    following: z.boolean(),
  }),
});

export const CommentResponseSchema = z.object({
  comment: z.object({
    id: z.number(),
    body: z.string(),
    author: z.object({ username: z.string() }),
  }),
});

/** Error shapes seen from this API: { errors: {...} } or { status, message } */
export const ErrorResponseSchema = z.union([
  z.object({ errors: z.record(z.string(), z.array(z.string())) }),
  z.object({ status: z.literal('error'), message: z.string() }),
]);
