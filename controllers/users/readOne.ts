import type { Request, Response, NextFunction } from "express";
import User from "../../models/User.js";

export default async function readOne(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const oneUser = await User.findOne({ _id: req.params.user_id }).select(
      "name lastName photo country -_id"
    );

    if (oneUser) {
      res.status(200).json({
        success: true,
        message: "User found!",
        response: oneUser,
      });
      return;
    }
    res.status(404).json({
      success: false,
      message: "User not found",
      response: null,
    });
  } catch (error) {
    next(error);
  }
}
