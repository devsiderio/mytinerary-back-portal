import User from "../models/User.js";

export default async (req, res, next) => {
  try {
    let one = await User.findOne(
      { mail: req.body.mail },
      "-_id -__v -password"
    );
    if (!one) {
      // Mismo mensaje genérico que una contraseña incorrecta para no revelar si el mail está registrado.
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
        response: null,
      });
    } else {
      req.user = one;
      return next();
    }
  } catch (error) {
    return next(error);
  }
};
