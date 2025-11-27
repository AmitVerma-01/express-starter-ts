import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { formatError } from "./helper.js";
import { ApiResponse } from "./ApiResponse.js";
type AsyncRequestHandler = (req: Request, res: Response, next: NextFunction) => Promise<any>;

const asyncHandler = (fn: AsyncRequestHandler) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await fn(req, res, next);
    } catch (error) {
      console.log(error);
      if (error instanceof ZodError) {
        const errors = formatError(error);
        res.status(422).json(new ApiResponse(422, null, "Validation Error", errors));
      } else {
        res.status(500).json(new ApiResponse(500, null, "Internal Server Error", [error]));
      }
    }
  };
};

export default asyncHandler;
