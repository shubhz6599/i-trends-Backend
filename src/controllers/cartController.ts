import type { RequestHandler } from "express";
import path from "node:path";

interface LegacyCartController {
  getCart: RequestHandler;
  addToCart: RequestHandler;
  removeFromCart: RequestHandler;
}

export const cartController = require(
  path.join(process.cwd(), "controllers/cartController"),
) as LegacyCartController;
