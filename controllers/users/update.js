import User from "../../models/User.js";

const ALLOWED_FIELDS = ["name", "lastName", "country", "photo", "mail"];

export default async (req, res) => {
  try {
    // Solo se actualizan campos permitidos: no se puede cambiar el rol ni la contraseña por esta vía.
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
    let updatedUser = await User.findByIdAndUpdate(req.params.u_id, updates, {
      new: true,
      runValidators: true,
    }).select("name lastName photo country mail role");
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
        response: null,
      });
    }
    return res.status(200).json({
      success: true,
      message: "User updated!",
      response: updatedUser,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "User not updated",
      response: null,
    });
  }
};
