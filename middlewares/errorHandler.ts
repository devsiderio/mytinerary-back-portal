import type { Request, Response, NextFunction } from "express";

interface HttpError extends Error {
  status?: number;
}

export default function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error(err);
  const status =
    typeof (err as HttpError)?.status === "number" &&
    (err as HttpError).status! < 500
      ? (err as HttpError).status!
      : 500;
  res.status(status).json({
    success: false,
    message: status === 500 ? "Internal server error" : "Invalid request",
    response: null,
  });
}
