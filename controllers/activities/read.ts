import type { Request, Response, NextFunction } from "express";
import type { QueryFilter } from "mongoose";
import Activity, { type IActivity } from "../../models/Activity.js";

export default async function read(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const queries: QueryFilter<IActivity> = {};
    if (typeof req.query.itinerary_id === "string") {
      queries.itinerary_id =
        req.query.itinerary_id as unknown as IActivity["itinerary_id"];
    }
    const allActivities = await Activity.find(queries).populate({
      path: "itinerary_id",
      select: "_id name photo",
    });

    res.status(200).json({
      success: true,
      message: "Activities found!",
      response: allActivities,
    });
  } catch (error) {
    next(error);
  }
}
