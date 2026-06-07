import express from "express";
import { ApiKey } from "../DB/db_token_info.js";
import verifyToken from "../verifyToken.js";

const router = express.Router();

router.get("/ud-keyPrefix", async (req, res) => {
  try {
    const { email } = req.query;

    const automations = await ApiKey.find({ email });

    return res.status(200).json({
      success: true,
      data: automations,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

router.delete("/delete-keyPrefix/:keyPrefix",async (req, res) => {
    try {
      const { keyPrefix } = req.params;
      const deletedKey = await ApiKey.findOneAndDelete({
        keyPrefix
      });
  
      if (!deletedKey) {
        return res.status(404).json({
          success: false,
          message: "Key prefix not found"
        });
      }
  
      return res.status(200).json({
        success: true,
        message: "Key prefix deleted successfully"
      });
  
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  });

  router.put("/update-keyPrefix/:keyPrefix", async (req, res) => {
    const { keyPrefix } = req.params;
  
    const { jenkinsUrl, jenkinsUsername, jenkinsToken } = req.body;
  
    const updatedKey = await ApiKey.findOneAndUpdate(
      { keyPrefix },
      {
        jenkinsUrl,
        jenkinsUsername,
        jenkinsToken
      },
      { new: true }
    );
  
    if (!updatedKey) {
      return res.status(404).json({
        success: false,
        message: "Key prefix not found"
      });
    }
  
    return res.status(200).json({
      success: true,
      data: updatedKey
    });
  });


export default router;