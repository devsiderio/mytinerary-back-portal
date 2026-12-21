import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";

const TEST_MONGO_URL = process.env.TEST_MONGO_URL;
const skip = TEST_MONGO_URL ? false : "TEST_MONGO_URL no está definida";

process.env.SECRET_KEY = process.env.SECRET_KEY || "test-secret-key";
process.env.NODE_ENV = "test";

let server: Server | undefined;
let baseUrl = "";

interface ApiResult<T = unknown> {
  status: number;
  data: {
    success?: boolean;
    message?: string;
    messages?: string[];
    response?: T;
    data_carousel?: T;
    count?: number;
  };
}

async function api<T = unknown>(
  method: string,
  path: string,
  body?: unknown,
  token?: string
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await fetch(baseUrl + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data: ApiResult<T>["data"] = {};
  try {
    data = JSON.parse(text) as ApiResult<T>["data"];
  } catch {
    data = {};
  }
  return { status: res.status, data };
}

const ctx: {
  userToken?: string;
  adminToken?: string;
  cityId?: string;
  itineraryId?: string;
  activityId?: string;
} = {};

const userBody = {
  name: "Ana",
  lastName: "Prueba",
  country: "Argentina",
  photo: "https://example.com/ana.png",
  mail: "ana.integracion@example.com",
  password: "12345678",
};

before(async () => {
  if (!TEST_MONGO_URL) return;
  await mongoose.connect(TEST_MONGO_URL);
  await mongoose.connection.dropDatabase();
  const { default: app } = await import("../app.js");
  const listener = await new Promise<Server>((resolve, reject) => {
    const created = app.listen(0, "127.0.0.1", (error?: Error) =>
      error ? reject(error) : resolve(created)
    );
  });
  server = listener;
  const address = listener.address();
  if (!address || typeof address === "string") {
    throw new Error("No se pudo obtener el puerto de integración");
  }
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (!TEST_MONGO_URL) return;
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server!.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("registro, login con JWT de 1 día y perfil sin datos sensibles", { skip }, async () => {
  const signup = await api<{ _id?: string }>("POST", "/api/auth/signup", userBody);
  assert.equal(signup.status, 201);
  assert.ok(signup.data.success);

  const users = mongoose.connection.collection("users");
  const stored = await users.findOne({ mail: userBody.mail });
  assert.ok(stored);
  assert.notEqual(stored.password, userBody.password);
  assert.equal(stored.role, "user");

  const duplicate = await api("POST", "/api/auth/signup", userBody);
  assert.equal(duplicate.status, 400);

  const badPassword = await api("POST", "/api/auth/signin", {
    mail: userBody.mail,
    password: "incorrecta",
  });
  assert.equal(badPassword.status, 401);

  const signin = await api<{
    token?: string;
    user?: Record<string, unknown>;
  }>("POST", "/api/auth/signin", {
    mail: userBody.mail,
    password: userBody.password,
  });
  assert.equal(signin.status, 200);
  const token = signin.data.response?.token;
  assert.ok(token);
  ctx.userToken = token;
  const serializedUser = JSON.stringify(signin.data.response?.user ?? {});
  assert.equal(serializedUser.includes("password"), false);

  const decoded = jwt.decode(token) as { exp?: number; iat?: number } | null;
  assert.ok(decoded?.exp && decoded.iat);
  assert.equal(decoded.exp - decoded.iat, 60 * 60 * 24);

  const tokenCheck = await api<{ user?: { mail?: string } }>(
    "POST",
    "/api/auth/token",
    undefined,
    token
  );
  assert.equal(tokenCheck.status, 200);
  assert.equal(tokenCheck.data.response?.user?.mail, userBody.mail);
});

test("un usuario común no puede escribir y un admin sí", { skip }, async () => {
  const forbidden = await api<string>(
    "POST",
    "/api/cities",
    {
      country: "Argentina",
      foundation: "1900-01-01",
      photo: "https://example.com/ciudad.jpg",
      city: "Ciudad Prueba",
    },
    ctx.userToken
  );
  assert.equal(forbidden.status, 403);

  await mongoose.connection
    .collection("users")
    .updateOne({ mail: userBody.mail }, { $set: { role: "admin" } });

  const signin = await api<{ token?: string }>("POST", "/api/auth/signin", {
    mail: userBody.mail,
    password: userBody.password,
  });
  assert.equal(signin.status, 200);
  const adminToken = signin.data.response?.token;
  assert.ok(adminToken);
  ctx.adminToken = adminToken;

  const created = await api<string>(
    "POST",
    "/api/cities",
    {
      country: "Argentina",
      foundation: "1900-01-01",
      population: 1234,
      photo: "https://example.com/ciudad.jpg",
      city: "Ciudad Prueba",
      description: "descripcion inicial",
      smalldescription: "corta",
      featuredLocation: "plaza",
    },
    adminToken
  );
  assert.equal(created.status, 201);
  const cityId = created.data.response;
  assert.ok(typeof cityId === "string" && cityId.length > 0);
  ctx.cityId = cityId;

  const updated = await api("PUT", `/api/cities/${cityId}`, {
    description: "descripcion actualizada",
  }, adminToken);
  assert.equal(updated.status, 200);

  const detail = await api<{ description?: string; city?: string }>(
    "GET",
    `/api/cities/${cityId}`
  );
  assert.equal(detail.status, 200);
  assert.equal(detail.data.response?.city, "Ciudad Prueba");
  assert.equal(detail.data.response?.description, "descripcion actualizada");

  const search = await api<Array<{ city?: string }>>(
    "GET",
    "/api/cities?city=Ciudad"
  );
  assert.equal(search.status, 200);
  assert.equal(search.data.response?.[0]?.city, "Ciudad Prueba");
});

test("itinerarios y actividades: crear como admin y leer en público", { skip }, async () => {
  const cityId = ctx.cityId;
  assert.ok(cityId);

  const itinerary = await api<string>(
    "POST",
    "/api/itineraries",
    {
      name: "Tour de prueba",
      city_id: cityId,
      price: 100,
      duration: 90,
      tags: ["#test"],
      photo: "https://example.com/tour.jpg",
    },
    ctx.adminToken
  );
  assert.equal(itinerary.status, 201);
  const itineraryId = itinerary.data.response;
  assert.ok(typeof itineraryId === "string" && itineraryId.length > 0);
  ctx.itineraryId = itineraryId;

  const activity = await api<string>(
    "POST",
    "/api/activities",
    {
      name: "Actividad de prueba",
      photo: "https://example.com/actividad.jpg",
      itinerary_id: itineraryId,
    },
    ctx.adminToken
  );
  assert.equal(activity.status, 201);
  const activityId = activity.data.response;
  assert.ok(typeof activityId === "string" && activityId.length > 0);
  ctx.activityId = activityId;

  const itineraries = await api<Array<{ name?: string; city_id?: { city?: string } }>>(
    "GET",
    `/api/itineraries?city_id=${cityId}`
  );
  assert.equal(itineraries.status, 200);
  assert.equal(itineraries.data.response?.length, 1);
  assert.equal(itineraries.data.response?.[0]?.name, "Tour de prueba");
  assert.equal(itineraries.data.response?.[0]?.city_id?.city, "Ciudad Prueba");

  const activities = await api<Array<{ name?: string }>>(
    "GET",
    `/api/activities?itinerary_id=${itineraryId}`
  );
  assert.equal(activities.status, 200);
  assert.equal(activities.data.response?.length, 1);
  assert.equal(activities.data.response?.[0]?.name, "Actividad de prueba");

  const publicUsers = await api<Array<Record<string, unknown>>>("GET", "/api/users");
  assert.equal(publicUsers.status, 200);
  assert.ok((publicUsers.data.response?.length ?? 0) >= 1);
  const usersJson = JSON.stringify(publicUsers.data.response);
  assert.equal(usersJson.includes("password"), false);
  assert.equal(usersJson.includes("mail"), false);
});

test("borrar requiere admin y limpia los recursos", { skip }, async () => {
  assert.ok(ctx.cityId);
  assert.ok(ctx.itineraryId);
  assert.ok(ctx.activityId);

  const withoutToken = await api("DELETE", `/api/cities/${ctx.cityId}`);
  assert.equal(withoutToken.status, 401);

  const deleteCity = await api("DELETE", `/api/cities/${ctx.cityId}`, undefined, ctx.adminToken);
  assert.equal(deleteCity.status, 200);
  const deleteItinerary = await api(
    "DELETE",
    `/api/itineraries/${ctx.itineraryId}`,
    undefined,
    ctx.adminToken
  );
  assert.equal(deleteItinerary.status, 200);
  const deleteActivity = await api(
    "DELETE",
    `/api/activities/${ctx.activityId}`,
    undefined,
    ctx.adminToken
  );
  assert.equal(deleteActivity.status, 200);

  const missing = await api("DELETE", `/api/cities/${ctx.cityId}`, undefined, ctx.adminToken);
  assert.equal(missing.status, 404);

  const signout = await api("POST", "/api/auth/signout", undefined, ctx.adminToken);
  assert.equal(signout.status, 200);
});

test("editar y borrar usuarios: solo admin, sin cambiar rol ni contraseña", { skip }, async () => {
  const signup = await api<string>("POST", "/api/auth/signup", {
    name: "Otro",
    lastName: "Usuario",
    country: "Argentina",
    photo: "https://example.com/otro.png",
    mail: "otro.integracion@example.com",
    password: "12345678",
  });
  assert.equal(signup.status, 201);

  const regularSignin = await api<{ token?: string }>("POST", "/api/auth/signin", {
    mail: "otro.integracion@example.com",
    password: "12345678",
  });
  assert.equal(regularSignin.status, 200);
  const regularToken = regularSignin.data.response?.token;
  assert.ok(regularToken);

  const users = mongoose.connection.collection("users");
  const target = await users.findOne({ mail: "otro.integracion@example.com" });
  assert.ok(target);
  const userId = String(target._id);
  const originalHash = target.password;

  const asUser = await api(
    "PUT",
    `/api/users/${userId}`,
    { name: "No permitido" },
    regularToken
  );
  assert.equal(asUser.status, 403);

  const updated = await api<{ name?: string; role?: string }>(
    "PUT",
    `/api/users/${userId}`,
    {
      name: "Nombre Nuevo",
      role: "admin",
      password: "texto-plano",
    },
    ctx.adminToken
  );
  assert.equal(updated.status, 200);
  assert.equal(updated.data.response?.name, "Nombre Nuevo");

  const stored = await users.findOne({ mail: "otro.integracion@example.com" });
  assert.ok(stored);
  assert.equal(stored.role, "user");
  assert.equal(stored.password, originalHash);
  assert.notEqual(stored.password, "texto-plano");

  const deleteAsUser = await api(
    "DELETE",
    `/api/users/${userId}`,
    undefined,
    regularToken
  );
  assert.equal(deleteAsUser.status, 403);

  const deleted = await api("DELETE", `/api/users/${userId}`, undefined, ctx.adminToken);
  assert.equal(deleted.status, 200);

  const afterDelete = await api("GET", `/api/users/${userId}`);
  assert.equal(afterDelete.status, 404);

  const missing = await api(
    "DELETE",
    "/api/users/000000000000000000000000",
    undefined,
    ctx.adminToken
  );
  assert.equal(missing.status, 404);
});

test("los errores de validación de Mongoose responden genérico", { skip }, async () => {
  const originalError = console.error;
  console.error = () => {};
  try {
    const res = await api("POST", "/api/cities", { country: "Solo país" }, ctx.adminToken);
    assert.equal(res.status, 500);
    assert.equal(res.data.message, "Internal server error");
    const json = JSON.stringify(res.data);
    assert.equal(json.includes("validation"), false);
    assert.equal(json.includes("foundation"), false);
  } finally {
    console.error = originalError;
  }
});
