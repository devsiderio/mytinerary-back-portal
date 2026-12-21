import type { Request, Response } from "express";
import Activity, { type IActivity } from "../../models/Activity.js";
import { pickFields } from "../../utils/pickFields.js";

const ALLOWED_FIELDS = [
  "name",
  "photo",
  "itinerary_id",
] as const satisfies readonly (keyof IActivity & string)[];

export default async function update(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const updates = pickFields<IActivity>(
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
    const updatedActivity = await Activity.findByIdAndUpdate(
      req.params.u_id,
      updates,
      { returnDocument: "after", runValidators: true }
    ).select("name photo");
    if (!updatedActivity) {
      res.status(404).json({
        success: false,
        message: "Activity not found",
        response: null,
      });
      return;
    }
    res.status(200).json({
      success: true,
      message: "Activity updated!",
      response: updatedActivity,
    });
  } catch {
    res.status(400).json({
      success: false,
      message: "Activity not updated",
      response: null,
    });
  }
}
