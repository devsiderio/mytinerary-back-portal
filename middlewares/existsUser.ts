import type { Request, Response, NextFunction } from "express";
import User from "../models/User.js";

export default async function existsUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const one = await User.findOne({ mail: req.body.mail });
    if (one) {
      res.status(400).json({
        success: false,
        message: "User has already been registered!",
        response: one._id,
      });
      return;
    }
    next();
  } catch (error) {
    next(error);
  }
}
