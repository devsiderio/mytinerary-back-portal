import type { Request, Response, NextFunction } from "express";
import Itinerary from "../../models/Itinerary.js";

export default async function destroy(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const one = await Itinerary.findByIdAndDelete(req.params.id);
    if (!one) {
      res.status(404).json({
        success: false,
        message: "Itinerary not found",
        response: null,
      });
      return;
    }
    res.status(200).json({
      success: true,
      message: "Itinerary deleted!",
      response: one._id,
    });
  } catch (error) {
    next(error);
  }
}
