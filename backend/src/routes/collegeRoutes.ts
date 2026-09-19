import express from "express";
import { checkHealth, searchColleges } from "../controllers/collegeController.js";

const router = express.Router();

router.get("/health", checkHealth);
router.get("/search", searchColleges);

export default router;