import "dotenv/config.js";
import { connect, disconnect } from "mongoose";
import User from "../models/User.js";

const mail = process.argv[2]?.trim();

if (!mail) {
  console.error("Uso: npm run admin -- correo@ejemplo.com");
  process.exit(1);
}

if (!process.env.LINK_DB) {
  console.error("Falta LINK_DB en el archivo .env");
  process.exit(1);
}

try {
  await connect(process.env.LINK_DB);
  const user = await User.findOneAndUpdate(
    { mail },
    { role: "admin" },
    { returnDocument: "after" }
  ).select("mail role");
  if (!user) {
    console.error(`No existe un usuario registrado con ${mail}`);
    process.exitCode = 1;
  } else {
    console.log(`${user.mail} ahora es admin.`);
  }
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error("No se pudo actualizar el usuario:", message);
  process.exitCode = 1;
} finally {
  await disconnect();
}
