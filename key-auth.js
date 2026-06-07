import express from "express";
import bcrypt from "bcrypt";
import { ApiKey } from "./DB/db_token_info.js";
import { LogAccess } from "./config/logAccess.js";
import toGeminiAi from "./config/toGeminiAi.js";
import buildAnalysisStore from "./config/buildAanalysisStore.js";
import { decrypt } from "./test.js";
const router = express.Router();


router.put("/key-auth", async (req, res) => {
  try {
    const email = req.body.email;
    let authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Missing or invalid Authorization header",
      });
    }
    authHeader = authHeader.split(" ")[1];
    const firstDot = authHeader.indexOf(".");
    const keyPrefix = authHeader.substring(0, firstDot);
    const apiKey = authHeader.substring(firstDot + 1);


    const keys = await ApiKey.find({
      keyPrefix,
      isActive: true,
    });

    if (!keys.length) {
      return res.status(401).json({
        success: false,
        message: "Invalid API Key",
      });
    }
    console.log(keyPrefix)
    console.log(authHeader)

    let validKey = null;

    for (const keyDoc of keys) {
      if (authHeader === keyDoc.keyHash) {
           validKey = keyDoc;
           break;
      }
    }


    if (!validKey) {
      return res.status(401).json({
        success: false,
        message: "Invalid API Key",
      });
    }
    console.log(keys)
    const jenkinsToken =decrypt(validKey.jenkinsToken,validKey.iv);
    console.log(jenkinsToken)
    const {
      job_name,
      build_number,
      build_url,
      status
    } = req.body;


    const logData = await LogAccess({
      job_name,
      build_number,
      jenkinsUrl:validKey.jenkinsUrl,
      username:validKey.jenkinsUsername,
      apiToken:jenkinsToken
    });

    const pipelineInfo = await toGeminiAi(logData.script,logData.log);
    const buildAnalysis = await buildAnalysisStore(pipelineInfo, apiKey, keyPrefix,build_number,job_name);
    validKey.lastUsedAt = new Date();
    await validKey.save();


    return res.status(200).json({
      success: true,
      message: "Authentication successful",

      build: {
        job_name,
        build_number,
        status
      },

      logFetched: logData.success,

      user: {
        email: validKey.email,
        name: validKey.name,
      },
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

export default router;