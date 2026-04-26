import { Router } from "express";
import { ingestLogsController, searchLogsController } from "../controllers/logController";
import { authMiddleware, requireRole } from "../middleware/authMiddleware";
import { validateLogMiddleware } from "../middleware/validateLogMiddleware";
import { validateSearchMiddleware } from "../middleware/validateSearchMiddleware";

const router = Router();

/**
 * @api {post} /logs Ingest logs
 * @apiDescription Insert one or many log entries. Admin role required via x-role header.
 */
router.post("/logs", authMiddleware, requireRole("admin"), validateLogMiddleware, ingestLogsController);

/**
 * @api {get} /search Search logs
 * @apiDescription Query logs by any combination of filters with pagination.
 */
router.get("/search", authMiddleware, validateSearchMiddleware, searchLogsController);

export default router;
