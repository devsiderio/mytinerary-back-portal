import type { Request, Response, NextFunction } from "express";
import type { QueryFilter } from "mongoose";
import Itinerary, { type IItinerary } from "../../models/Itinerary.js";

export default async function read(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const queries: QueryFilter<IItinerary> = {};
    if (typeof req.query.city_id === "string") {
      queries.city_id = req.query.city_id as unknown as IItinerary["city_id"];
    }
    const all = await Itinerary.find(
      queries,
      "-__v -createdAt -updatedAt"
    ).populate({
      path: "city_id",
      select: "city photo admin_id",
      populate: {
        path: "admin_id",
        select: "name photo",
      },
    });
    res.status(200).json({
      success: true,
      message: "Itineraries found!",
      response: all,
    });
  } catch (error) {
    next(error);
  }
}
