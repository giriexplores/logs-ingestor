import { Router } from "express";

const router = Router();

/**
 * @api {get} /health Health check
 * @apiDescription Returns service uptime and timestamp.
 */
router.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

export default router;
