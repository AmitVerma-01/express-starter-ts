import asyncHandler from "../utils/asyncHandler.js";
import { Request, Response } from "express";
import prisma from "../config/database.js";
import { sendResponse } from "../utils/ApiResponse.js";

/**
 * @desc    Get all posts
 * @route   GET /api/v1/posts
 * @access  Public
 */
export const getAllPosts = asyncHandler(async (req: Request, res: Response) => {
  const { page = "1", limit = "10", published = "true" } = req.query;

  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  const skip = (pageNum - 1) * limitNum;

  const where = published === "true" ? { published: true } : {};

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            username: true,
            email: true,
            avatar: true,
          },
        },
        tags: true,
        _count: {
          select: { comments: true },
        },
      },
      skip,
      take: limitNum,
      orderBy: { createdAt: "desc" },
    }),
    prisma.post.count({ where }),
  ]);

  return sendResponse(
    res,
    200,
    { posts, total, page: pageNum, limit: limitNum },
    "Posts fetched successfully"
  );
});

/**
 * @desc    Get single post by ID or slug
 * @route   GET /api/v1/posts/:identifier
 * @access  Public
 */
export const getPostById = asyncHandler(async (req: Request, res: Response) => {
  const { identifier } = req.params;

  const post = await prisma.post.findFirst({
    where: {
      OR: [{ id: identifier }, { slug: identifier }],
    },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          email: true,
          avatar: true,
        },
      },
      tags: true,
      comments: {
        where: { parentId: null },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
          replies: {
            include: {
              author: {
                select: {
                  id: true,
                  username: true,
                  avatar: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!post) {
    return sendResponse(res, 404, null, "Post not found");
  }

  // Increment view count
  await prisma.post.update({
    where: { id: post.id },
    data: { views: { increment: 1 } },
  });

  return sendResponse(res, 200, post, "Post fetched successfully");
});

/**
 * @desc    Create new post
 * @route   POST /api/v1/posts
 * @access  Private (Admin/User)
 */
export const createPost = asyncHandler(async (req: Request, res: Response) => {
  const { title, content, excerpt, coverImage, published, tags } = req.body;
  // @ts-expect-error - userId is attached by auth middleware
  const authorId = req.user?.id;

  // Generate slug from title
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  // Check if slug already exists
  const existingPost = await prisma.post.findUnique({ where: { slug } });
  if (existingPost) {
    return sendResponse(res, 400, null, "Post with this title already exists");
  }

  // Create or connect tags
  const tagData = tags
    ? {
        connectOrCreate: tags.map((tag: string) => ({
          where: { slug: tag.toLowerCase().replace(/\s+/g, "-") },
          create: {
            name: tag,
            slug: tag.toLowerCase().replace(/\s+/g, "-"),
          },
        })),
      }
    : undefined;

  const post = await prisma.post.create({
    data: {
      title,
      slug,
      content,
      excerpt,
      coverImage,
      published: published || false,
      publishedAt: published ? new Date() : null,
      authorId,
      tags: tagData,
    },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          email: true,
        },
      },
      tags: true,
    },
  });

  return sendResponse(res, 201, post, "Post created successfully");
});

/**
 * @desc    Update post
 * @route   PUT /api/v1/posts/:id
 * @access  Private (Author/Admin)
 */
export const updatePost = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, content, excerpt, coverImage, published, tags } = req.body;
  // @ts-expect-error - userId is attached by auth middleware
  const userId = req.user?.id;
  // @ts-expect-error - role is attached by auth middleware
  const userRole = req.user?.role;

  const existingPost = await prisma.post.findUnique({ where: { id } });

  if (!existingPost) {
    return sendResponse(res, 404, null, "Post not found");
  }

  // Check authorization - only author or admin can update
  if (existingPost.authorId !== userId && userRole !== "ADMIN") {
    return sendResponse(res, 403, null, "Not authorized to update this post");
  }

  const updateData: any = {
    title,
    content,
    excerpt,
    coverImage,
    published,
  };

  if (title) {
    updateData.slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }

  if (published && !existingPost.published) {
    updateData.publishedAt = new Date();
  }

  if (tags) {
    updateData.tags = {
      set: [],
      connectOrCreate: tags.map((tag: string) => ({
        where: { slug: tag.toLowerCase().replace(/\s+/g, "-") },
        create: {
          name: tag,
          slug: tag.toLowerCase().replace(/\s+/g, "-"),
        },
      })),
    };
  }

  const post = await prisma.post.update({
    where: { id },
    data: updateData,
    include: {
      author: {
        select: {
          id: true,
          username: true,
          email: true,
        },
      },
      tags: true,
    },
  });

  return sendResponse(res, 200, post, "Post updated successfully");
});

/**
 * @desc    Delete post
 * @route   DELETE /api/v1/posts/:id
 * @access  Private (Author/Admin)
 */
export const deletePost = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  // @ts-expect-error - userId is attached by auth middleware
  const userId = req.user?.id;
  // @ts-expect-error - role is attached by auth middleware
  const userRole = req.user?.role;

  const existingPost = await prisma.post.findUnique({ where: { id } });

  if (!existingPost) {
    return sendResponse(res, 404, null, "Post not found");
  }

  // Check authorization
  if (existingPost.authorId !== userId && userRole !== "ADMIN") {
    return sendResponse(res, 403, null, "Not authorized to delete this post");
  }

  await prisma.post.delete({ where: { id } });

  return sendResponse(res, 200, null, "Post deleted successfully");
});
