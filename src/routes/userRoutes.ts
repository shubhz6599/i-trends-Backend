import { Router } from "express";
import { cartController } from "../controllers/cartController";
import { orderController } from "../controllers/orderController";
import { feedbackController } from "../controllers/feedbackController";
import { asyncHandler } from "../middleware/asyncHandler";
import path from "node:path";
import rateLimit from "express-rate-limit";
import { env } from "../config/env";
import { validate } from "../middleware/validate";
import { schemas } from "../validation/schemas";

const authenticate = require(
  path.join(process.cwd(), "middleware/authMiddleware"),
) as import("express").RequestHandler;

export const userRouter = Router();

const paymentLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

userRouter.get("/cart", authenticate, asyncHandler(cartController.getCart));
userRouter.post(
  "/cart",
  authenticate,
  validate({ body: schemas.cartAdd }),
  asyncHandler(cartController.addToCart),
);
userRouter.delete(
  "/cart",
  authenticate,
  validate({ body: schemas.cartRemove }),
  asyncHandler(cartController.removeFromCart),
);

userRouter.post(
  "/order",
  authenticate,
  paymentLimiter,
  validate({ body: schemas.placeOrder }),
  asyncHandler(orderController.placeOrder),
);
userRouter.post(
  "/confirm-order",
  authenticate,
  paymentLimiter,
  validate({ body: schemas.confirmOrder }),
  asyncHandler(orderController.confirmOrder),
);
userRouter.get("/user-orders", authenticate, asyncHandler(orderController.getOrdersByUser));
userRouter.get("/orders", authenticate, asyncHandler(orderController.getMyOrders));
userRouter.get("/feedback", authenticate, asyncHandler(feedbackController.getMyFeedback));
userRouter.post(
  "/feedback",
  authenticate,
  validate({ body: schemas.feedback }),
  asyncHandler(feedbackController.submitFeedback),
);
userRouter.get(
  "/track/:orderId",
  authenticate,
  validate({ params: schemas.trackParams }),
  asyncHandler(orderController.trackOrder),
);
userRouter.get(
  "/:orderId",
  authenticate,
  validate({ params: schemas.orderParams }),
  asyncHandler(orderController.getOrderDetailsById),
);
