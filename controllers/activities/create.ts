import type { Request, Response } from "express";
import Activity, { type IActivity } from "../../models/Activity.js";
import { pickFields } from "../../utils/pickFields.js";

const ALLOWED_FIELDS = [
  "name",
  "photo",
  "itinerary_id",
] as const satisfies readonly (keyof IActivity & string)[];

export default async function create(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const data = pickFields<IActivity>(
      req.body as Record<string, unknown>,
      ALLOWED_FIELDS
    );
    const newActivity = await Activity.create(data);
    res.status(201).json({
      success: true,
      message: "Activity created!",
      response: newActivity._id,
    });
  } catch {
    res.status(400).json({
      success: false,
      message: "Activity not created",
      response: null,
    });
  }
}
