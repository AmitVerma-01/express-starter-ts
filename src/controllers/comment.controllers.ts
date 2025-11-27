import asyncHandler from "../utils/asyncHandler.js";
import { Request, Response } from "express";
import prisma from "../config/database.js";
import { sendResponse } from "../utils/ApiResponse.js";

/**
 * @desc    Get comments for a post
 * @route   GET /api/v1/posts/:postId/comments
 * @access  Public
 */
export const getCommentsByPost = asyncHandler(async (req: Request, res: Response) => {
  const { postId } = req.params;

  const post = await prisma.post.findUnique({ where: { id: postId } });

  if (!post) {
    return sendResponse(res, 404, null, "Post not found");
  }

  const comments = await prisma.comment.findMany({
    where: {
      postId,
      parentId: null, // Only get top-level comments
    },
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
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return sendResponse(res, 200, comments, "Comments fetched successfully");
});

/**
 * @desc    Create a comment
 * @route   POST /api/v1/posts/:postId/comments
 * @access  Private
 */
export const createComment = asyncHandler(async (req: Request, res: Response) => {
  const { postId } = req.params;
  const { content, parentId } = req.body;
  // @ts-expect-error - userId is attached by auth middleware
  const authorId = req.user?.id;

  // Check if post exists
  const post = await prisma.post.findUnique({ where: { id: postId } });

  if (!post) {
    return sendResponse(res, 404, null, "Post not found");
  }

  // If parentId is provided, check if parent comment exists
  if (parentId) {
    const parentComment = await prisma.comment.findUnique({ where: { id: parentId } });
    if (!parentComment) {
      return sendResponse(res, 404, null, "Parent comment not found");
    }
  }

  const comment = await prisma.comment.create({
    data: {
      content,
      postId,
      authorId,
      parentId: parentId || null,
    },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          avatar: true,
        },
      },
    },
  });

  return sendResponse(res, 201, comment, "Comment created successfully");
});

/**
 * @desc    Update a comment
 * @route   PUT /api/v1/comments/:id
 * @access  Private (Author only)
 */
export const updateComment = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { content } = req.body;
  // @ts-expect-error - userId is attached by auth middleware
  const userId = req.user?.id;

  const existingComment = await prisma.comment.findUnique({ where: { id } });

  if (!existingComment) {
    return sendResponse(res, 404, null, "Comment not found");
  }

  // Check authorization - only author can update
  if (existingComment.authorId !== userId) {
    return sendResponse(res, 403, null, "Not authorized to update this comment");
  }

  const comment = await prisma.comment.update({
    where: { id },
    data: { content },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          avatar: true,
        },
      },
    },
  });

  return sendResponse(res, 200, comment, "Comment updated successfully");
});

/**
 * @desc    Delete a comment
 * @route   DELETE /api/v1/comments/:id
 * @access  Private (Author/Admin)
 */
export const deleteComment = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  // @ts-expect-error - userId is attached by auth middleware
  const userId = req.user?.id;
  // @ts-expect-error - role is attached by auth middleware
  const userRole = req.user?.role;

  const existingComment = await prisma.comment.findUnique({ where: { id } });

  if (!existingComment) {
    return sendResponse(res, 404, null, "Comment not found");
  }

  // Check authorization
  if (existingComment.authorId !== userId && userRole !== "ADMIN") {
    return sendResponse(res, 403, null, "Not authorized to delete this comment");
  }

  await prisma.comment.delete({ where: { id } });

  return sendResponse(res, 200, null, "Comment deleted successfully");
});
