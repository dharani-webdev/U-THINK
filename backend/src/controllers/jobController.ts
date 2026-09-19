import { Request, Response } from "express";
import { searchJSearchJobs } from "../services/jsearchService.js";

export const searchJobs = async (
  req: Request,
  res: Response
) => {
  try {
    const query = String(
      req.query.query || "software developer"
    );

    const location = String(
      req.query.location || "India"
    );

    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);

    const { jobs, totalCount } = await searchJSearchJobs(
      query,
      location,
      page
    );

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
      page,
      totalCount,
    });

  } catch (error: any) {

    console.error(
      "Job fetch error:",
      error.message
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};