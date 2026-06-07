import { BuildAnalysis } from "../DB/db_log_analysis.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import {io} from "./socketConnect.js";

dotenv.config();
export default async function buildAnalysisStore(pipelineInfo, apiKey, keyPrefix,build_number,job_name) {
    const decoded = jwt.verify(apiKey, process.env.JWT_SECRET);
    const email = decoded.email;
    const roomName = (email, keyPrefix) => `build-analysis:${email}:${keyPrefix}`;
    const buildAnalysis = new BuildAnalysis({
        email,
        keyPrefix,
        build:build_number,
        job:job_name,
        buildOverview: pipelineInfo.buildOverview,
        pipelineStages: pipelineInfo.pipelineStages,
        rootCause: pipelineInfo.rootCause,
        possibleSolution: pipelineInfo.possibleSolution,
        improvedPipeline: pipelineInfo.improvedPipeline,
    });
    await buildAnalysis.save();
    io.to(roomName(email, keyPrefix)).emit("build-analysis-created", {
        buildAnalysis,
      });
    return buildAnalysis;
}