import { Request, Response } from "express";
import { fetchCollegesFromAPI } from "../services/collegeService.js";

export const checkHealth = async (req: Request, res: Response) => {
  res.status(200).json({ status: "ok", message: "College API is running" });
};

export const searchColleges = async (req: Request, res: Response) => {
  try {
    const query = String(req.query.query || req.query.q || "");
    const state = req.query.state ? String(req.query.state) : undefined;
    const type = req.query.type ? String(req.query.type) : undefined;
    const stream = req.query.stream ? String(req.query.stream) : undefined;

    const data = await fetchCollegesFromAPI(query, state, type, stream);
    res.json(data);
  } catch (error: any) {
    console.error("CollegeDB Error:", error.response?.data || error.message);
    const status = error.response?.status || 500;
    res.status(status).json({
      error: status === 429
        ? "College search is temporarily rate-limited by our data provider. Please try again in a minute."
        : error.response?.data || error.message,
    });
  }
};
