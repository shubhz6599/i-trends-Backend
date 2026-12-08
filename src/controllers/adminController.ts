import type { RequestHandler } from "express";
import path from "node:path";

interface LegacyAdminController {
  getAllOrders: RequestHandler;
  getAllFeedback: RequestHandler;
  exportOrdersToExcel: RequestHandler;
  updateOrderStatus: RequestHandler;
}

export const adminController = require(
  path.join(process.cwd(), "controllers/adminController"),
) as LegacyAdminController;
