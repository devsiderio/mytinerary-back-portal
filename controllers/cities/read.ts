import type { Request, Response, NextFunction } from "express";
import type { QueryFilter, SortOrder } from "mongoose";
import City, { type ICity } from "../../models/City.js";

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default async function read(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const objetoDeBusqueda: QueryFilter<ICity> = {};
    const objetoDeOrdenamiento: Record<string, SortOrder> = {};
    if (typeof req.query.admin_id === "string") {
      objetoDeBusqueda.admin_id =
        req.query.admin_id as unknown as ICity["admin_id"];
    }
    if (typeof req.query.city === "string") {
      // Se escapa el texto del usuario para que se busque como texto literal, no como expresión regular.
      const safeCity = escapeRegex(req.query.city.trim());
      objetoDeBusqueda.city = new RegExp("^" + safeCity, "i");
    }
    if (typeof req.query.sort === "string") {
      objetoDeOrdenamiento.city =
        req.query.sort === "desc" || req.query.sort === "-1" ? -1 : 1;
    }
    const allCities = await City.find(
      objetoDeBusqueda,
      "country city photo smalldescription admin_id"
    )
      .populate("admin_id", "photo name -_id")
      .sort(objetoDeOrdenamiento);
    if (allCities.length > 0) {
      res.status(200).json({
        success: true,
        message: "Cities found!",
        response: allCities,
      });
      return;
    }
    res.status(404).json({
      success: false,
      message: "Cities not found",
      response: null,
    });
  } catch (error) {
    next(error);
  }
}
