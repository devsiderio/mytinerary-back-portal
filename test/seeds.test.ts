import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import mongoose from "mongoose";

const TEST_MONGO_URL = process.env.TEST_MONGO_URL;
const skip = TEST_MONGO_URL ? false : "TEST_MONGO_URL no está definida";
const projectRoot = path.resolve(import.meta.dirname, "..");

function runScript(args: string[]): void {
  const result = spawnSync(process.execPath, ["--import", "tsx", ...args], {
    cwd: projectRoot,
    env: {
      ...process.env,
      LINK_DB: TEST_MONGO_URL,
      SECRET_KEY: process.env.SECRET_KEY || "test-secret-key",
    },
    encoding: "utf8",
    timeout: 60000,
  });
  assert.equal(
    result.status,
    0,
    `${args.join(" ")} falló (status ${result.status}): ${result.stderr || result.stdout}`
  );
}

test("los seeds cargan los datos de ejemplo y make-admin promueve al usuario", { skip }, async () => {
  await mongoose.connect(TEST_MONGO_URL as string);
  try {
    await mongoose.connection.dropDatabase();
    const scripts = [
      "models/data/users.ts",
      "models/data/cities.ts",
      "models/data/itineraries.ts",
      "models/data/activities.ts",
    ];
    for (const script of scripts) {
      runScript([script]);
    }

    const db = mongoose.connection.db;
    assert.ok(db);
    const counts = {
      users: await db.collection("users").countDocuments(),
      cities: await db.collection("cities").countDocuments(),
      itineraries: await db.collection("itineraries").countDocuments(),
      activities: await db.collection("activities").countDocuments(),
    };
    assert.deepEqual(counts, {
      users: 3,
      cities: 16,
      itineraries: 18,
      activities: 54,
    });

    const before = await db.collection("users").findOne({ mail: "cin@mh.com" });
    assert.equal(before?.role, "user");
    runScript(["scripts/make-admin.ts", "cin@mh.com"]);
    const afterAdmin = await db.collection("users").findOne({ mail: "cin@mh.com" });
    assert.equal(afterAdmin?.role, "admin");
    const other = await db.collection("users").findOne({ mail: "igna@mh.com" });
    assert.equal(other?.role, "user");
  } finally {
    await mongoose.connection.dropDatabase().catch(() => {});
    await mongoose.disconnect();
  }
});
