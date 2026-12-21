import express from "express";
import create from "../controllers/cities/create.js";
import read from "../controllers/cities/read.js";
import readOne from "../controllers/cities/readOne.js";
import update from "../controllers/cities/update.js";
import destroy from "../controllers/cities/destroy.js";
import carousel from "../controllers/cities/carousel.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";

let router = express.Router();

//CREATE (solo admin)
router.post("/", requireAuth, requireAdmin, create);

//READ
router.get("/", read);
router.get("/carousel", carousel);
router.get("/:city_id", readOne);

//UPDATE (solo admin)
router.put("/:u_id", requireAuth, requireAdmin, update);

//DESTROY (solo admin)
router.delete("/:id", requireAuth, requireAdmin, destroy);

export default router;
