import type { Request, Response, NextFunction } from "express";
import City from "../../models/City.js";

export default async function readOne(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const oneCity = await City.findById(req.params.city_id).select(
      "country city photo description smalldescription admin_id"
    );
    if (oneCity) {
      res.status(200).json({
        success: true,
        message: "City found!",
        response: oneCity,
      });
      return;
    }
    res.status(404).json({
      success: false,
      message: "City not found",
      response: null,
    });
  } catch (error) {
    next(error);
  }
}
