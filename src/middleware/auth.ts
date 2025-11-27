import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { sendResponse } from "../utils/ApiResponse.js";
import prisma from "../config/database.js";

interface JwtPayload {
  id: string;
  email: string;
  role: string;
}

// Extend Express Request type
declare module "express-serve-static-core" {
  interface Request {
    user?: {
      id: string;
      email: string;
      role: string;
    };
  }
}

/**
 * Middleware to verify JWT token and attach user to request
 */
export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
      return sendResponse(res, 401, null, "Authentication required");
    }

    const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

    // Optional: Verify user still exists in database
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true, role: true, isActive: true },
    });

    if (!user || !user.isActive) {
      return sendResponse(res, 401, null, "Invalid or expired token");
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    next();
  } catch {
    return sendResponse(res, 401, null, "Invalid or expired token");
  }
};

/**
 * Middleware to check if user has required role
 */
export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return sendResponse(res, 401, null, "Authentication required");
    }

    if (!roles.includes(req.user.role)) {
      return sendResponse(res, 403, null, "Insufficient permissions");
    }

    next();
  };
};
