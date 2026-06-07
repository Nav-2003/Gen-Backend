import express from "express";
import crypto from "crypto";
import { encrypt } from "./test.js";
import {ApiKey} from "./DB/db_token_info.js";
import verifyToken from "./verifyToken.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

router.put("/gen-key",verifyToken,async (req, res) => {
  try {
    const {email, name,jenkins_username, jenkins_token, jenkins_url,} = req.body;
    
    if (
      !email||
      !name ||
      !jenkins_username ||
      !jenkins_token ||
      !jenkins_url
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const randomPart = crypto.randomBytes(3).toString("hex");
    const rawKey=jwt.sign({email},process.env.JWT_SECRET);
    
    const keyPrefix = name.toLowerCase().replace(/\s+/g, "_") +"_" +randomPart;
    const apiKey = `${keyPrefix}.${rawKey}`;

    const hashedJenkinsToken = encrypt(jenkins_token);

    const savedKey = await ApiKey.create({
      email,
      name,
      keyPrefix,
      keyHash: apiKey,
      jenkinsUsername: jenkins_username,
      jenkinsToken: hashedJenkinsToken.encryptedData,
      iv: hashedJenkinsToken.iv,
      jenkinsUrl: jenkins_url,
      isActive: true,
      lastUsedAt: null,
    });

    return res.status(201).json({
      success: true,
      message:
        "API key generated successfully",
      apiKey,
      data: {
        id: savedKey._id,
        email: savedKey.email,
        name: savedKey.name,
        keyPrefix: savedKey.keyPrefix,
        jenkinsUrl: savedKey.jenkinsUrl,
        createdAt: savedKey.createdAt,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
});

export default router;