import type { Request, Response } from "express";
import User from "../../models/User.js";

export default async function read(_req: Request, res: Response): Promise<void> {
  try {
    const allUsers = await User.find()
      .sort({ name: 1 })
      .limit(6)
      .select("name lastName photo country -_id");
    res.status(200).json({
      success: true,
      message: "Users found!",
      response: allUsers,
    });
  } catch {
    res.status(400).json({
      success: false,
      message: "Users not found",
      response: null,
    });
  }
}
