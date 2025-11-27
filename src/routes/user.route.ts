import { Router } from "express";
import { authLimiter } from "../config/rateLimitter.js";
import { loginUser } from "../controllers/user.controllers.js";

const router = Router();

router.route("/login").post(authLimiter, loginUser);

export default router;
