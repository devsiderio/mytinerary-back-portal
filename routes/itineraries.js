import { Router } from "express";
import create from "../controllers/itineraries/create.js";
import read from "../controllers/itineraries/read.js";
import update from "../controllers/itineraries/update.js";
import destroy from "../controllers/itineraries/destroy.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";

const itinerariesRouter = Router();

//CREATE (solo admin)
itinerariesRouter.post("/", requireAuth, requireAdmin, create);

//READ
itinerariesRouter.get("/", read);

//UPDATE (solo admin)
itinerariesRouter.put("/:id", requireAuth, requireAdmin, update);

//DESTROY (solo admin)
itinerariesRouter.delete("/:id", requireAuth, requireAdmin, destroy);

export default itinerariesRouter;
