import Itinerary from "../../models/Itinerary.js";

const ALLOWED_FIELDS = ["name", "city_id", "price", "duration", "tags", "photo"];

export default async (req, res, next) => {
  try {
    let { id } = req.params;
    let data = {};
    for (const field of ALLOWED_FIELDS) {
      if (req.body[field] !== undefined) {
        data[field] = req.body[field];
      }
    }
    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No hay campos válidos para actualizar",
        response: null,
      });
    }
    let one = await Itinerary.findOneAndUpdate({ _id: id }, data, {
      new: true,
      runValidators: true,
    });
    if (one) {
      return res.status(200).json({
        success: true,
        message: "Itinerary updated!",
        response: one._id,
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "Itinerary not found",
        response: null,
      });
    }
  } catch (error) {
    next(error);
  }
};
