import City from "../../models/City.js";

const ALLOWED_FIELDS = [
  "country",
  "foundation",
  "population",
  "photo",
  "city",
  "description",
  "smalldescription",
  "featuredLocation",
  "admin_id",
];

export default async (req, res, next) => {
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
    let updatedCity = await City.findByIdAndUpdate(req.params.u_id, updates, {
      new: true,
      runValidators: true,
    }).select(
      "country city photo description smalldescription foundation population featuredLocation admin_id"
    );
    if (updatedCity) {
      return res.status(200).json({
        success: true,
        message: "City updated!",
        response: updatedCity,
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "City not updated",
        response: null,
      });
    }
  } catch (error) {
    next(error);
  }
};
