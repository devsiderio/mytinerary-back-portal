import type { Request, Response } from "express";

export default function signout(_req: Request, res: Response): void {
  res.status(200).json({
    success: true,
    message: "User logged out!",
    response: null,
  });
}
