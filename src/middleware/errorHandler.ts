import { Request, Response, NextFunction } from "express";
import { sendResponse } from "../utils/ApiResponse.js";

/**
 * Global error handling middleware
 */
export const errorHandler = (err: any, req: Request, res: Response, _next: NextFunction) => {
  console.error("Error:", err);

  // Prisma errors
  if (err.code === "P2002") {
    return sendResponse(res, 409, null, "Resource already exists");
  }

  if (err.code === "P2025") {
    return sendResponse(res, 404, null, "Resource not found");
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return sendResponse(res, 401, null, "Invalid token");
  }

  if (err.name === "TokenExpiredError") {
    return sendResponse(res, 401, null, "Token expired");
  }

  // Default error
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error";

  return sendResponse(res, statusCode, null, message);
};

/**
 * 404 Not Found handler
 */
export const notFound = (req: Request, res: Response) => {
  return sendResponse(res, 404, null, `Route ${req.originalUrl} not found`);
};
