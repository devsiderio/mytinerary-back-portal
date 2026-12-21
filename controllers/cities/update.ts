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

export default async function update(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const updates = pickFields<ICity>(
      req.body as Record<string, unknown>,
      ALLOWED_FIELDS
    );
    if (Object.keys(updates).length === 0) {
      res.status(400).json({
        success: false,
        message: "No hay campos válidos para actualizar",
        response: null,
      });
      return;
    }
    const updatedCity = await City.findByIdAndUpdate(
      req.params.u_id,
      updates,
      { returnDocument: "after", runValidators: true }
    ).select(
      "country city photo description smalldescription foundation population featuredLocation admin_id"
    );
    if (updatedCity) {
      res.status(200).json({
        success: true,
        message: "City updated!",
        response: updatedCity,
      });
      return;
    }
    res.status(404).json({
      success: false,
      message: "City not updated",
      response: null,
    });
  } catch (error) {
    next(error);
  }
}
