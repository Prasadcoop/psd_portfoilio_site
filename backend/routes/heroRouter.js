import express from "express";
import { getHero, updateHero } from "../controller/heroController.js";
import { isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.get("/get", getHero);
router.put("/update", isAuthenticated, updateHero);

export default router;
