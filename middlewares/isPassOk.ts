import type { Request, Response, NextFunction } from "express";
import { compare } from "bcrypt";
import User from "../models/User.js";

export default async function isPassOk(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const formPass = req.body.password;
    const user = await User.findOne({ mail: req.body.mail });
    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid credentials",
        response: null,
      });
      return;
    }
    const verified = await compare(formPass, user.password);
    if (verified) {
      next();
      return;
    }
    res.status(401).json({
      success: false,
      message: "Invalid credentials",
      response: null,
    });
  } catch (error) {
    next(error);
  }
}
