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
const linkDb = process.env.LINK_DB as string;

// Se importa la app después de validar las variables de entorno.
const { default: app } = await import("../app.js");

// PORT
const port = normalizePort(process.env.PORT ?? "8080");
app.set("port", port);

// START SERVING
const server = http.createServer(app);
server.on("error", onError);
server.on("listening", onListening);

async function start(): Promise<void> {
  try {
    await connect(linkDb);
    console.log("Database connected successfully");
    server.listen(port, () => console.log("Server ready on port " + port));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Database connection failed:", message);
    process.exit(1);
  }
}

void start();

function normalizePort(val: string): number | string {
  const portNumber = parseInt(val, 10);

  if (isNaN(portNumber)) {
    // named pipe
    return val;
  }

  if (portNumber >= 0) {
    // port number
    return portNumber;
  }

  return 8080;
}
function onError(error: NodeJS.ErrnoException): void {
  if (error.syscall !== "listen") {
    throw error;
  }

  const bind = typeof port === "string" ? "Pipe " + port : "Port " + port;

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
function onListening(): void {
  const addr = server.address();
  if (!addr) return;
  const bind = typeof addr === "string" ? "pipe " + addr : "port " + addr.port;
  debug("Listening on " + bind);
}
