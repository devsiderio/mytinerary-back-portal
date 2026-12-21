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

export default async function update(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = pickFields<IItinerary>(
      req.body as Record<string, unknown>,
      ALLOWED_FIELDS
    );
    if (Object.keys(data).length === 0) {
      res.status(400).json({
        success: false,
        message: "No hay campos válidos para actualizar",
        response: null,
      });
      return;
    }
    const one = await Itinerary.findOneAndUpdate(
      { _id: req.params.id },
      data,
      { returnDocument: "after", runValidators: true }
    );
    if (one) {
      res.status(200).json({
        success: true,
        message: "Itinerary updated!",
        response: one._id,
      });
      return;
    }
    res.status(404).json({
      success: false,
      message: "Itinerary not found",
      response: null,
    });
  } catch (error) {
    next(error);
  }
}
