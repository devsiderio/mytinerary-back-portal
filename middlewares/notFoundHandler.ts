import type { Request, Response, NextFunction } from "express";

export default function notFoundHandler(
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  res.status(404).json({
    success: false,
    message: "Not found " + req.method + " " + req.url,
    response: null,
  });
}
