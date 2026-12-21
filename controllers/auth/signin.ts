import type { Request, Response } from "express";

export default function signin(req: Request, res: Response): void {
  res.status(200).json({
    success: true,
    message: "User logged in!",
    response: {
      token: req.token,
      user: req.user,
    },
  });
}
