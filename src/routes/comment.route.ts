import { Router } from "express";
import {
  getCommentsByPost,
  createComment,
  updateComment,
  deleteComment,
} from "../controllers/comment.controllers.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../validation/validate.js";
import {
  createCommentSchema,
  updateCommentSchema,
  deleteCommentSchema,
  getCommentsByPostSchema,
} from "../validation/schemas.js";

const router = Router();

// Public route
router.get("/posts/:postId/comments", validate(getCommentsByPostSchema), getCommentsByPost);

// Protected routes
router.post("/posts/:postId/comments", authenticate, validate(createCommentSchema), createComment);
router.put("/comments/:id", authenticate, validate(updateCommentSchema), updateComment);
router.delete("/comments/:id", authenticate, validate(deleteCommentSchema), deleteComment);

export default router;
