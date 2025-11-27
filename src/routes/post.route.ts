import { Router } from "express";
import {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
} from "../controllers/post.controllers.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../validation/validate.js";
import {
  createPostSchema,
  updatePostSchema,
  getPostSchema,
  deletePostSchema,
} from "../validation/schemas.js";

const router = Router();

// Public routes
router.get("/", getAllPosts);
router.get("/:identifier", validate(getPostSchema), getPostById);

// Protected routes - require authentication
router.post("/", authenticate, validate(createPostSchema), createPost);
router.put("/:id", authenticate, validate(updatePostSchema), updatePost);
router.delete("/:id", authenticate, validate(deletePostSchema), deletePost);

// Admin only route example
// router.delete("/:id", authenticate, authorize("ADMIN"), validate(deletePostSchema), deletePost);

export default router;
