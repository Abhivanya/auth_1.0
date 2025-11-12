import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { Request, Response } from "express";
import { User } from "../models/User.model.js";
import { sendResponse } from "../utils/response.util.js";
import { hashPasword } from "../utils/password.util.js";

const JWT_SECRET = process.env.JWT_SECRET || "DEV_JWT_SECRET";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";

export const signToken = (userId: string) => {
  return jwt.sign({ sub: userId, exp: JWT_EXPIRES_IN }, JWT_SECRET);
};

export const registerUser = async (req: Request, res: Response) => {
  const { email, password, name } = req.body;
  const existingUser = await User.findOne({ email: email });
  if (existingUser) {
    return sendResponse(res, 409, false, "User Already Exist!");
  }

  const hashedPassword = await hashPasword(password);
  const newUser = new User({
    email,
    password: hashedPassword,
    name,
  });
  newUser.save();
  const token = signToken(newUser._id.toString());
  sendResponse(res, 201, true, "User Created Succesfully", {
    token,
    user: newUser,
  });
};
