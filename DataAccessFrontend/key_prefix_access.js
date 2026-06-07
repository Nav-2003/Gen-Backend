import express from "express";
import { ApiKey } from "../DB/db_token_info.js";

const router = express.Router();

router.put("/get-keyPrefix", async (req, res) => {
  try {
    const { email } = req.body;

    const data = await ApiKey.find({ email });

    return res.json({
      success: true,
      data,
    });
  } catch (err) {
    return res.status(500).json({   
      success: false,
      error: err.message,
    });
  }
});

export default router;