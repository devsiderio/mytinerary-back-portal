import type { Request, Response, NextFunction } from "express";
import City from "../../models/City.js";

export default async function carousel(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const all = await City.find({}, "city photo")
      .sort({ foundation: -1 })
      .limit(16);

    const count = await City.countDocuments();
    res.status(200).json({
      success: true,
      message: "Cities to show on carousel!",
      data_carousel: all,
      count,
    });
  } catch (error) {
    next(error);
  }
}
