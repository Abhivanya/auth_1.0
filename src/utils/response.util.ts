import { Response } from "express";

export const sendResponse = (
  res: Response,
  statusCode: number,
  success: boolean,
  message: string,
  data: object | null = null
) => {
  res.status(statusCode).json({
    success,
    message,
    data,
  });
};
