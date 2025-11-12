import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { Request, Response } from "express";
import { User } from "../models/User.model.js";
import { sendResponse } from "../utils/response.util.js";
import { comparePassword, hashPasword } from "../utils/password.util.js";

const JWT_SECRET = (process.env.JWT_SECRET || "DEV_JWT_SECRET") as string;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";

export const signToken = (userId: string) => {
  const options: jwt.SignOptions = { expiresIn: JWT_EXPIRES_IN as any };
  return jwt.sign({ sub: userId }, JWT_SECRET, options);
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

export const loginUser = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const userExist = await User.findOne({ email }).lean().select("+password");

  if (!userExist) {
    sendResponse(res, 404, false, "User Does't Exist");
    return;
  }

  const isMatch = await comparePassword(password, userExist?.password);
  if (!isMatch) {
    sendResponse(res, 403, false, "Inccoret Password or Email");
  }
  const token = await signToken(userExist._id.toString());
  sendResponse(res, 200, true, "User Login succssfully", {
    token,
    user: {
      email: userExist.email,
      name: userExist.name,
    },
  });
};
