import { hash } from "bcrypt";

export default async (req, res, next) => {
  try {
    const hashPassword = await hash(req.body.password, 10);
    req.body.password = hashPassword;
    return next();
  } catch (error) {
    return next(error);
  }
};
