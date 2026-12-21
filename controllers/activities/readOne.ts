import type { Request, Response } from "express";
import Activity from "../../models/Activity.js";

export default async function readOne(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const oneActivity = await Activity.findOne({
      _id: req.params.id,
    }).select("name photo itinerary_id");
    if (!oneActivity) {
      res.status(404).json({
        success: false,
        message: "Activity not found",
        response: null,
      });
      return;
    }
    res.status(200).json({
      success: true,
      message: "Activity found!",
      response: oneActivity,
    });
  } catch {
    res.status(400).json({
      success: false,
      message: "Activity not found",
      response: null,
    });
  }
}
