import type { Request, Response } from "express";
import User from "../../models/User.js";

export default async function register(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const one = await User.create(req.body);
    res.status(201).json({
      success: true,
      message: "User created!",
      response: one._id,
    });
  } catch {
    res.status(400).json({
      success: false,
      message: "User creation failed.",
      response: null,
    });
  }
}
