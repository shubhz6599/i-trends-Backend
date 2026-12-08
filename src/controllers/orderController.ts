import type { RequestHandler } from "express";
import path from "node:path";

interface LegacyOrderController {
  placeOrder: RequestHandler;
  confirmOrder: RequestHandler;
  getOrdersByUser: RequestHandler;
  getOrderDetailsById: RequestHandler;
  getMyOrders: RequestHandler;
  trackOrder: RequestHandler;
}

export const orderController = require(
  path.join(process.cwd(), "controllers/orderController"),
) as LegacyOrderController;
