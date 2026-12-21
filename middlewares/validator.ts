import type { Request, Response, NextFunction, RequestHandler } from "express";
import type { ObjectSchema } from "joi";

export default function validator(schema: ObjectSchema): RequestHandler[] {
  return [
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const validation = schema.validate(req.body, { abortEarly: false });
        if (validation.error) {
          res.status(400).json({
            success: false,
            messages: validation.error.details.map((error) => error.message),
          });
          return;
        }
        next();
      } catch (error) {
        next(error);
      }
    },
  ];
}
