import type { RequestHandler } from "express";
import path from "node:path";

interface LegacyFeedbackController {
  submitFeedback: RequestHandler;
  getMyFeedback: RequestHandler;
}

export const feedbackController = require(
  path.join(process.cwd(), "controllers/feedbackController"),
) as LegacyFeedbackController;
