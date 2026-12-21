import type { Request, Response } from "express";
import User, { type IUser } from "../../models/User.js";
import { pickFields } from "../../utils/pickFields.js";

const ALLOWED_FIELDS = [
  "name",
  "lastName",
  "country",
  "photo",
  "mail",
] as const satisfies readonly (keyof IUser & string)[];

export default async function update(
  req: Request,
  res: Response
): Promise<void> {
  try {
    // Solo se actualizan campos permitidos: no se puede cambiar el rol ni la contraseña por esta vía.
    const updates = pickFields<IUser>(
      req.body as Record<string, unknown>,
      ALLOWED_FIELDS
    );
    if (Object.keys(updates).length === 0) {
      res.status(400).json({
        success: false,
        message: "No hay campos válidos para actualizar",
        response: null,
      });
      return;
    }
    const updatedUser = await User.findByIdAndUpdate(
      req.params.u_id,
      updates,
      { returnDocument: "after", runValidators: true }
    ).select("name lastName photo country mail role");
    if (!updatedUser) {
      res.status(404).json({
        success: false,
        message: "User not found",
        response: null,
      });
      return;
    }
    res.status(200).json({
      success: true,
      message: "User updated!",
      response: updatedUser,
    });
  } catch {
    res.status(400).json({
      success: false,
      message: "User not updated",
      response: null,
    });
  }
}
