import express from "express";
import { BuildAnalysis } from "../DB/db_log_analysis.js";

const router = express.Router();

router.post("/build-log-access", async (req, res) => {
  try {
    const { email, log_name } = req.body;
    const keyPrefix=log_name;

    const builds = await BuildAnalysis
      .find({ email, keyPrefix })
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: builds.length,
      data: builds,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;