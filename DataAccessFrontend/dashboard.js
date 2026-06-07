import express from "express";
import { BuildAnalysis } from "../DB/db_log_analysis.js";

const router = express.Router();

function formatDuration(seconds = 0) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

function getSeverity(status) {
  if (status === "FAILURE") return "HIGH";
  if (status === "UNSTABLE") return "MEDIUM";
  return "LOW";
}

router.get("/dashboard", async (req, res) => {
  try {
    const { email } = req.query;

    const docs = await BuildAnalysis.find({ email }).sort({ createdAt: -1 });

    const totalBuilds = docs.length;
    const successBuilds = docs.filter(d => d.buildOverview?.status === "SUCCESS").length;
    const failedBuilds = docs.filter(d => d.buildOverview?.status === "FAILURE").length;
    const unstableBuilds = docs.filter(d => d.buildOverview?.status === "UNSTABLE").length;

    const monitors = [...new Set(docs.map(d => d.keyPrefix))];

    const latestPerMonitor = monitors.map(key => {
      return docs.find(d => d.keyPrefix === key);
    });

    const failedMonitors = latestPerMonitor.filter(
      d => d?.buildOverview?.status === "FAILURE"
    ).length;

    const activeMonitors = monitors.length - failedMonitors;

    const healthScore = monitors.length
      ? Math.round((activeMonitors / monitors.length) * 100)
      : 0;

    const recentBuilds = docs.slice(0, 6).map(d => ({
      number: d.build,
      job: d.job,
      status: d.buildOverview?.status || "UNKNOWN",
      duration: formatDuration(d.buildDuration || 0),
      time: new Date(d.createdAt).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      severity: d.aiSeverity || getSeverity(d.buildOverview?.status),
    }));

    const automationHealth = latestPerMonitor.map(d => {
      const monitorBuilds = docs.filter(x => x.keyPrefix === d.keyPrefix);
      const success = monitorBuilds.filter(
        x => x.buildOverview?.status === "SUCCESS"
      ).length;

      const rate = monitorBuilds.length
        ? Math.round((success / monitorBuilds.length) * 100)
        : 0;

      return {
        id: d.keyPrefix,
        keyPrefix: d.keyPrefix,
        total: monitorBuilds.length,
        rate,
        status: d.buildOverview?.status || "UNKNOWN",
        health: rate,
      };
    });

    res.json({
      metrics: {
        totalMonitors: monitors.length,
        activeMonitors,
        failedMonitors,
        healthScore,
        totalBuilds,
        successBuilds,
        failedBuilds,
        unstableBuilds,
      },
      builds: recentBuilds,
      automationHealth,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;