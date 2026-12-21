// IMPORTS
import "dotenv/config.js";
import debug from "debug";
import http from "http";
import { connect } from "mongoose";

// VARIABLES DE ENTORNO OBLIGATORIAS
const missingEnv = ["LINK_DB", "SECRET_KEY"].filter((name) => !process.env[name]);
if (missingEnv.length > 0) {
  console.error(
    `Faltan variables de entorno: ${missingEnv.join(", ")}. Revisá tu archivo .env.`
  );
  process.exit(1);
}

// Se importa la app después de validar las variables de entorno.
const { default: app } = await import("../app.js");

// PORT
let port = normalizePort(process.env.PORT || "8080");
app.set("port", port);

// START SERVING
let server = http.createServer(app);
server.on("error", onError);
server.on("listening", onListening);

async function start() {
  try {
    await connect(process.env.LINK_DB);
    console.log("Database connected successfully");
    server.listen(port, () => console.log("Server ready on port " + port));
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
}

start();

function normalizePort(val) {
  let port = parseInt(val, 10);

  if (isNaN(port)) {
    // named pipe
    return val;
  }

  if (port >= 0) {
    // port number
    return port;
  }

  return false;
}
function onError(error) {
  if (error.syscall !== "listen") {
    throw error;
  }

  let bind = typeof port === "string" ? "Pipe " + port : "Port " + port;

  // handle specific listen errors with friendly messages
  switch (error.code) {
    case "EACCES":
      console.error(bind + " requires elevated privileges");
      process.exit(1);
      break;
    case "EADDRINUSE":
      console.error(bind + " is already in use");
      process.exit(1);
      break;
    default:
      throw error;
  }
}
function onListening() {
  let addr = server.address();
  let bind = typeof addr === "string" ? "pipe " + addr : "port " + addr.port;
  debug("Listening on " + bind);
}
