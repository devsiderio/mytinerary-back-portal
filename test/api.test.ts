import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { Request, Response } from "express";
import { hash, compare } from "bcrypt";

process.env.SECRET_KEY = "test-secret-key";
process.env.NODE_ENV = "test";

let server: Server;
let baseUrl: string;
let User: typeof import("../models/User.js").default;
let registerSchema: typeof import("../schemas/register.js").default;
let requireAdmin: typeof import("../middlewares/auth.js").requireAdmin;
let errorHandler: typeof import("../middlewares/errorHandler.js").default;

before(async () => {
  const { default: app } = await import("../app.js");
  ({ default: User } = await import("../models/User.js"));
  ({ default: registerSchema } = await import("../schemas/register.js"));
  ({ requireAdmin } = await import("../middlewares/auth.js"));
  ({ default: errorHandler } = await import("../middlewares/errorHandler.js"));
  await new Promise<void>((resolve, reject) => {
    server = app.listen(0, "127.0.0.1", (error?: Error) =>
      error ? reject(error) : resolve()
    );
  });
  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("No se pudo obtener el puerto de prueba");
  }
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

interface RequestOptions {
  body?: unknown;
  headers?: Record<string, string>;
}

interface TestResponse {
  status: number;
  data: Record<string, unknown>;
  headers: Headers;
}

async function request(
  method: string,
  path: string,
  { body, headers = {} }: RequestOptions = {}
): Promise<TestResponse> {
  const res = await fetch(baseUrl + path, {
    method,
    headers: { "content-type": "application/json", ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(text) as Record<string, unknown>;
  } catch {
    data = { raw: text };
  }
  return { status: res.status, data, headers: res.headers };
}

const protectedRoutes: Array<[string, string]> = [
  ["POST", "/api/cities"],
  ["PUT", "/api/cities/650235a562ea433df3f9bdd3"],
  ["DELETE", "/api/cities/650235a562ea433df3f9bdd3"],
  ["POST", "/api/itineraries"],
  ["PUT", "/api/itineraries/650235a562ea433df3f9bdd3"],
  ["DELETE", "/api/itineraries/650235a562ea433df3f9bdd3"],
  ["POST", "/api/activities"],
  ["PUT", "/api/activities/650235a562ea433df3f9bdd3"],
  ["DELETE", "/api/activities/650235a562ea433df3f9bdd3"],
  ["PUT", "/api/users/650235a562ea433df3f9bdd3"],
  ["DELETE", "/api/users/650235a562ea433df3f9bdd3"],
];

test("las escrituras sin token responden 401", async () => {
  for (const [method, path] of protectedRoutes) {
    const needsBody = method === "POST" || method === "PUT";
    const res = await request(method, path, {
      body: needsBody ? { name: "prueba" } : undefined,
    });
    assert.equal(res.status, 401, `${method} ${path}`);
    assert.equal(res.data.success, false);
  }
});

test("un token inválido responde 401", async () => {
  const res = await request("POST", "/api/cities", {
    body: { name: "prueba" },
    headers: { authorization: "Bearer token-invalido" },
  });
  assert.equal(res.status, 401);
});

test("POST /api/users/signup ya no existe", async () => {
  const res = await request("POST", "/api/users/signup", { body: {} });
  assert.equal(res.status, 404);
});

test("las rutas inexistentes responden 404 en JSON", async () => {
  const res = await request("GET", "/api/no-existe");
  assert.equal(res.status, 404);
  assert.equal(res.data.success, false);
  assert.equal(typeof res.data.message, "string");
});

test("signup rechaza un mail inválido", async () => {
  const res = await request("POST", "/api/auth/signup", {
    body: {
      name: "Ana",
      lastName: "Pérez",
      country: "Argentina",
      photo: "https://example.com/foto.png",
      mail: "no-es-un-mail",
      password: "12345678",
    },
  });
  assert.equal(res.status, 400);
  assert.match(JSON.stringify(res.data), /valid email/i);
});

test("signup exige los campos obligatorios", async () => {
  const res = await request("POST", "/api/auth/signup", { body: {} });
  assert.equal(res.status, 400);
  const messages = JSON.stringify(res.data);
  assert.match(messages, /Name is required/);
  assert.match(messages, /Mail is required/);
});

test("CORS permite el origen del frontend y rechaza uno ajeno", async () => {
  const allowed = await fetch(baseUrl + "/api/cities", {
    method: "OPTIONS",
    headers: {
      origin: "https://mytinerary-portal.vercel.app",
      "access-control-request-method": "POST",
      "access-control-request-headers": "authorization,content-type",
    },
  });
  assert.equal(
    allowed.headers.get("access-control-allow-origin"),
    "https://mytinerary-portal.vercel.app"
  );

  const blocked = await fetch(baseUrl + "/api/cities", {
    method: "OPTIONS",
    headers: {
      origin: "https://sitio-ajeno.example",
      "access-control-request-method": "POST",
    },
  });
  assert.equal(blocked.headers.get("access-control-allow-origin"), null);
});

test("no se expone la cabecera x-powered-by", async () => {
  const res = await request("GET", "/api/no-existe");
  assert.equal(res.headers.get("x-powered-by"), null);
});

test("el manejador de errores no filtra detalles internos", () => {
  const originalError = console.error;
  console.error = () => {};
  try {
    let status: number | undefined;
    let payload: Record<string, unknown> | undefined;
    const res = {
      status(code: number) {
        status = code;
        return this;
      },
      json(body: Record<string, unknown>) {
        payload = body;
        return this;
      },
    } as unknown as Response;
    errorHandler(
      new Error("detalle secreto de Mongo"),
      {} as Request,
      res,
      () => {}
    );
    assert.equal(status, 500);
    assert.equal(payload?.message, "Internal server error");
    assert.equal(JSON.stringify(payload).includes("secreto"), false);
  } finally {
    console.error = originalError;
  }
});

test("requireAdmin deja pasar admin y bloquea al resto", () => {
  const run = (role: string | undefined) => {
    let status: number | undefined;
    let nextCalled = false;
    const res = {
      status(code: number) {
        status = code;
        return this;
      },
      json() {
        return this;
      },
    } as unknown as Response;
    requireAdmin(
      { user: { role } } as unknown as Request,
      res,
      () => {
        nextCalled = true;
      }
    );
    return { status, nextCalled };
  };
  assert.equal(run("admin").nextCalled, true);
  assert.equal(run("user").status, 403);
  assert.equal(run(undefined).status, 403);
});

test("el modelo User asigna rol user por defecto y valida campos", async () => {
  const valid = new User({
    name: "Ana",
    mail: "ana@example.com",
    country: "Argentina",
    password: "hash",
  });
  assert.equal(valid.role, "user");
  const validationError = await new User({})
    .validate()
    .catch((error: unknown) => error);
  assert.ok(validationError instanceof Error);
  const errors = (validationError as Error & { errors?: Record<string, unknown> })
    .errors;
  assert.ok(errors);
  for (const field of ["name", "mail", "password", "country"]) {
    assert.ok(errors[field], `falta el error de ${field}`);
  }
});

test("el esquema de registro acepta datos válidos", () => {
  const { error } = registerSchema.validate({
    name: "Ana",
    lastName: "Pérez",
    country: "Argentina",
    photo: "https://example.com/foto.png",
    mail: "ana@example.com",
    password: "12345678",
  });
  assert.equal(error, undefined);
});

test("bcrypt hashea y compara contraseñas", async () => {
  const hashValue = await hash("12345678", 4);
  assert.notEqual(hashValue, "12345678");
  assert.equal(await compare("12345678", hashValue), true);
  assert.equal(await compare("otra-clave", hashValue), false);
});
