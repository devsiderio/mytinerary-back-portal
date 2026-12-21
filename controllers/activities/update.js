import Activity from "../../models/Activity.js";

const ALLOWED_FIELDS = ["name", "photo", "itinerary_id"];

export default async (req, res) => {
  try {
    let updates = {};
    for (const field of ALLOWED_FIELDS) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No hay campos válidos para actualizar",
        response: null,
      });
    }
    let updatedActivity = await Activity.findByIdAndUpdate(
      req.params.u_id,
      updates,
      { new: true, runValidators: true }
    ).select("name photo");
    if (!updatedActivity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found",
        response: null,
      });
    }
    return res.status(200).json({
      success: true,
      message: "Activity updated!",
      response: updatedActivity,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Activity not updated",
      response: null,
    });
  }
};
