import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { SECRET_KEY } from "../config/env.js";

export default function isValidToken(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  try {
    if (!req.user) {
      next(new Error("Usuario no disponible para firmar el token"));
      return;
    }
    const token = jwt.sign({ mail: req.user.mail }, SECRET_KEY, {
      expiresIn: 60 * 60 * 24,
    });
    req.token = token;
    next();
  } catch (error) {
    next(error);
  }
}
