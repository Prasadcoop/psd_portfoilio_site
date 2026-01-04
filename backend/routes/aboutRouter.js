import express from "express";
import { getAbout, updateAbout } from "../controller/aboutController.js";
import { isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.get("/get", getAbout);
router.put("/update", isAuthenticated, updateAbout);

export default router;
