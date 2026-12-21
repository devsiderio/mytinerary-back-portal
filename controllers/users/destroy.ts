import type { Request, Response } from "express";
import User from "../../models/User.js";

export default async function destroy(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) {
      res.status(404).json({
        success: false,
        message: "User not found",
        response: null,
      });
      return;
    }
    res.status(200).json({
      success: true,
      message: "User deleted!",
      response: deletedUser._id,
    });
  } catch {
    res.status(400).json({
      success: false,
      message: "User not deleted",
      response: null,
    });
  }
}
