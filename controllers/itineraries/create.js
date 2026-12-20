import Itinerary from "../../models/Itinerary.js";

const ALLOWED_FIELDS = ["name", "city_id", "price", "duration", "tags", "photo"];

export default async (req, res, next) => {
  try {
    let data = {};
    for (const field of ALLOWED_FIELDS) {
      if (req.body[field] !== undefined) {
        data[field] = req.body[field];
      }
    }
    let one = await Itinerary.create(data);
    return res.status(201).json({
      success: true,
      message: "Itinerary created!",
      response: one._id,
    });
  } catch (error) {
    next(error);
  }
};
