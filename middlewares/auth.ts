import type { Request, Response, NextFunction } from "express";
import passport from "./passport.js";

// Verifica el token JWT (Bearer) y deja el usuario en req.user.
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  passport.authenticate(
    "jwt",
    { session: false },
    (error: unknown, user: Express.User | false | null) => {
      if (error) {
        return next(error);
      }
      if (!user) {
        res.status(401).json({
          success: false,
          message: "Unauthorized",
          response: null,
        });
        return;
      }
      req.user = user;
      return next();
    }
  )(req, res, next);
}

// Permite el paso solo a usuarios con rol admin.
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (req.user?.role === "admin") {
    next();
    return;
  }
  res.status(403).json({
    success: false,
    message: "Admin access required",
    response: null,
  });
}
