import City from "../../models/City.js";

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default async (req, res, next) => {
  try {
    let objetoDeBusqueda = {};
    let objetoDeOrdenamiento = {};
    if (req.query.admin_id) {
      objetoDeBusqueda.admin_id = req.query.admin_id;
    }
    if (req.query.city) {
      // Se escapa el texto del usuario para que se busque como texto literal, no como expresión regular.
      const safeCity = escapeRegex(String(req.query.city).trim());
      objetoDeBusqueda.city = new RegExp("^" + safeCity, "i");
    }
    if (req.query.sort) {
      objetoDeOrdenamiento.city = req.query.sort;
    }
    let allCities = await City.find(
      objetoDeBusqueda,
      "country city photo smalldescription admin_id"
    )
      .populate("admin_id", "photo name -_id")
      .sort(objetoDeOrdenamiento);
    if (allCities.length > 0) {
      return res.status(200).json({
        success: true,
        message: "Cities found!",
        response: allCities,
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "Cities not found",
        response: null,
      });
    }
  } catch (error) {
    next(error);
  }
};
