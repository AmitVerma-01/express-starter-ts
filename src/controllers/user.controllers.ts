import asyncHandler from "../utils/asyncHandler.js";
import { Request, Response } from "express";

export const loginUser = asyncHandler(async (req: Request, res: Response) => {
  res.json({ message: "Admin logged in successfully" });
});
