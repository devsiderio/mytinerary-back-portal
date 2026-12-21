import type { Request, Response, NextFunction } from "express";
import User from "../models/User.js";

export default async function notExistsUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const one = await User.findOne(
      { mail: req.body.mail },
      "-__v -password"
    );
    if (!one) {
      // Mismo mensaje genérico que una contraseña incorrecta para no revelar si el mail está registrado.
      res.status(401).json({
        success: false,
        message: "Invalid credentials",
        response: null,
      });
      return;
    }
    req.user = one;
    next();
  } catch (error) {
    next(error);
  }
}
