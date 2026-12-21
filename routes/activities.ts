import express from "express";
import create from "../controllers/activities/create.js";
import read from "../controllers/activities/read.js";
import readOne from "../controllers/activities/readOne.js";
import update from "../controllers/activities/update.js";
import destroy from "../controllers/activities/destroy.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";

let router = express.Router();

//CREATE (solo admin)
router.post("/", requireAuth, requireAdmin, create);

//READ
router.get("/", read);
router.get("/:id", readOne);

//UPDATE (solo admin)
router.put("/:u_id", requireAuth, requireAdmin, update);

//DESTROY (solo admin)
router.delete("/:d_id", requireAuth, requireAdmin, destroy);

export default router;
