import { Router } from "express";
import {
  startWorkSession,
  endWorkSession,
  getCurrentOrLastSession,
  getSessionsHistory,
} from "../controllers/workSession.controller.js";

const router = Router();

// POST /api/work-sessions/start
router.post("/start", startWorkSession);

// POST /api/work-sessions/end
router.post("/end", endWorkSession);

// GET /api/work-sessions/:workerCode
router.get("/:workerCode", getCurrentOrLastSession);

// GET /api/work-sessions/:workerCode/history
router.get("/:workerCode/history", getSessionsHistory);

export default router;


