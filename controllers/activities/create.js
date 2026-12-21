import Activity from "../../models/Activity.js";

const ALLOWED_FIELDS = ["name", "photo", "itinerary_id"];

export default async (req, res) => {
  try {
    let data = {};
    for (const field of ALLOWED_FIELDS) {
      if (req.body[field] !== undefined) {
        data[field] = req.body[field];
      }
    }
    let newActivity = await Activity.create(data);
    return res.status(201).json({
      success: true,
      message: "Activity created!",
      response: newActivity._id,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Activity not created",
      response: null,
    });
  }
};
