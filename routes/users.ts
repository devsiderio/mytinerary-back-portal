import express from "express";
import read from "../controllers/users/read.js";
import readOne from "../controllers/users/readOne.js";
import update from "../controllers/users/update.js";
import destroy from "../controllers/users/destroy.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";

let router = express.Router();

//READ
router.get("/", read);
router.get("/:user_id", readOne);

//UPDATE (solo admin)
router.put("/:u_id", requireAuth, requireAdmin, update);

//DESTROY (solo admin)
router.delete("/:id", requireAuth, requireAdmin, destroy);

export default router;
