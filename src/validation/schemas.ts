import { z } from "zod";

// Post Validation Schemas
export const createPostSchema = z.object({
  body: z.object({
    title: z.string().min(3, "Title must be at least 3 characters").max(255),
    content: z.string().min(10, "Content must be at least 10 characters"),
    excerpt: z.string().max(500).optional(),
    coverImage: z.string().url().optional().or(z.literal("")),
    published: z.boolean().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

export const updatePostSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid post ID"),
  }),
  body: z.object({
    title: z.string().min(3).max(255).optional(),
    content: z.string().min(10).optional(),
    excerpt: z.string().max(500).optional(),
    coverImage: z.string().url().optional().or(z.literal("")),
    published: z.boolean().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

export const getPostSchema = z.object({
  params: z.object({
    identifier: z.string().min(1, "Post identifier is required"),
  }),
});

export const deletePostSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid post ID"),
  }),
});

// Comment Validation Schemas
export const createCommentSchema = z.object({
  params: z.object({
    postId: z.string().uuid("Invalid post ID"),
  }),
  body: z.object({
    content: z.string().min(1, "Comment content is required").max(1000),
    parentId: z.string().uuid().optional(),
  }),
});

export const updateCommentSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid comment ID"),
  }),
  body: z.object({
    content: z.string().min(1, "Comment content is required").max(1000),
  }),
});

export const deleteCommentSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid comment ID"),
  }),
});

export const getCommentsByPostSchema = z.object({
  params: z.object({
    postId: z.string().uuid("Invalid post ID"),
  }),
});
