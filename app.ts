// IMPORTS
import "dotenv/config.js";
import express from "express";
import logger from "morgan";
import indexRouter from "./routes/index.js";
import notFoundHandler from "./middlewares/notFoundHandler.js";
import errorHandler from "./middlewares/errorHandler.js";
import cors from "cors";

const app = express();
app.disable("x-powered-by");

// Orígenes permitidos para el navegador (separados por coma en CORS_ORIGINS).
const allowedOrigins = (
  process.env.CORS_ORIGINS ||
  "https://mytinerary-portal.vercel.app,http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// MIDDLEWARES (funciones)
if (process.env.NODE_ENV !== "test") {
  app.use(logger(process.env.NODE_ENV === "production" ? "combined" : "dev"));
}
app.use(express.json({ limit: "100kb" }));
app.use(cors({ origin: allowedOrigins }));

// ROUTER
app.use("/api", indexRouter);

// catch 404 and forward to error handler
app.use(notFoundHandler);

// error handler
app.use(errorHandler);

export default app;
