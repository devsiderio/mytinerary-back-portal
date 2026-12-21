import type { Request, Response, NextFunction } from "express";
import Itinerary, { type IItinerary } from "../../models/Itinerary.js";
import { pickFields } from "../../utils/pickFields.js";

const ALLOWED_FIELDS = [
  "name",
  "city_id",
  "price",
  "duration",
  "tags",
  "photo",
] as const satisfies readonly (keyof IItinerary & string)[];

export default async function create(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = pickFields<IItinerary>(
      req.body as Record<string, unknown>,
      ALLOWED_FIELDS
    );
    const one = await Itinerary.create(data);
    res.status(201).json({
      success: true,
      message: "Itinerary created!",
      response: one._id,
    });
  } catch (error) {
    next(error);
  }
}
