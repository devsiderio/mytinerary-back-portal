import { compare } from "bcrypt";
import User from "../models/User.js";

export default async (req, res, next) => {
  try {
    const formPass = req.body.password;
    const user = await User.findOne({ mail: req.body.mail });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
        response: null,
      });
    }
    const verified = await compare(formPass, user.password);
    if (verified) {
      return next();
    }
    return res.status(401).json({
      success: false,
      message: "Invalid credentials",
      response: null,
    });
  } catch (error) {
    return next(error);
  }
};
