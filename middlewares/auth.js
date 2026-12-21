import passport from "./passport.js";

// Verifica el token JWT (Bearer) y deja el usuario en req.user.
export function requireAuth(req, res, next) {
  return passport.authenticate("jwt", { session: false }, (error, user) => {
    if (error) {
      return next(error);
    }
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
        response: null,
      });
    }
    req.user = user;
    return next();
  })(req, res, next);
}

// Permite el paso solo a usuarios con rol admin.
export function requireAdmin(req, res, next) {
  if (req.user?.role === "admin") {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: "Admin access required",
    response: null,
  });
}
