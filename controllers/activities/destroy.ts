import type { Request, Response } from "express";
import Activity from "../../models/Activity.js";

export default async function destroy(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const deletedActivity = await Activity.findByIdAndDelete(req.params.d_id);
    if (!deletedActivity) {
      res.status(404).json({
        success: false,
        message: "Activity not found",
        response: null,
      });
      return;
    }
    res.status(200).json({
      success: true,
      message: "Activity deleted!",
      response: deletedActivity._id,
    });
  } catch {
    res.status(400).json({
      success: false,
      message: "Activity not deleted",
    });
  }
}
