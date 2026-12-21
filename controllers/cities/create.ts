import type { Request, Response, NextFunction } from "express";
import City, { type ICity } from "../../models/City.js";
import { pickFields } from "../../utils/pickFields.js";

const ALLOWED_FIELDS = [
  "country",
  "foundation",
  "population",
  "photo",
  "city",
  "description",
  "smalldescription",
  "featuredLocation",
  "admin_id",
] as const satisfies readonly (keyof ICity & string)[];

export default async function create(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = pickFields<ICity>(
      req.body as Record<string, unknown>,
      ALLOWED_FIELDS
    );
    if (!data.admin_id && req.user) {
      data.admin_id = req.user._id;
    }
    const newCity = await City.create(data);
    res.status(201).json({
      success: true,
      message: "City created!",
      response: newCity._id,
    });
  } catch (error) {
    next(error);
  }
}
