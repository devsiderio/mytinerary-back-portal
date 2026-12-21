import type { Request, Response, NextFunction } from "express";
import { hash } from "bcrypt";

export default async function isValidPass(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const hashPassword = await hash(req.body.password, 10);
    req.body.password = hashPassword;
    next();
  } catch (error) {
    next(error);
  }
}
