import type { Request, Response, NextFunction } from "express";
import City from "../../models/City.js";

export default async function destroy(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deletedCity = await City.findByIdAndDelete(req.params.id);
    if (deletedCity) {
      res.status(200).json({
        success: true,
        message: "City deleted!",
        response: deletedCity._id,
      });
      return;
    }
    res.status(404).json({
      success: false,
      message: "City not deleted",
      response: null,
    });
  } catch (error) {
    next(error);
  }
}
