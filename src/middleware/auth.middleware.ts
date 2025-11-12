import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../utils/response.util.js";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  userId?: string;
}

const JWT_SECRET = (process.env.JWT_SECRET || "DEV_JWT_SECRET") as string;
export const protectedRoute = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    sendResponse(res, 401, false, "No Token provided");
    return;
  }
  const token = authHeader?.split(" ")[1];

  try {
    const payload = (await jwt.verify(token, JWT_SECRET)) as {
      sub: string;
      iat?: number;
      exp?: number;
    };
    req.userId = payload.sub;
    next();
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, "Server Error");
  }
};
