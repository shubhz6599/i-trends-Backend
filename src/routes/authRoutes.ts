import { Router } from "express";
import { authController } from "../controllers/authController";
import { adminController } from "../controllers/adminController";
import { asyncHandler } from "../middleware/asyncHandler";
import path from "node:path";
import rateLimit from "express-rate-limit";
import { env } from "../config/env";
import { validate } from "../middleware/validate";
import { schemas } from "../validation/schemas";

const authenticate = require(
  path.join(process.cwd(), "middleware/authMiddleware"),
) as import("express").RequestHandler;
const isAdmin = require(
  path.join(process.cwd(), "middleware/isAdmin"),
) as import("express").RequestHandler;

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

authRouter.post(
  "/signup",
  authLimiter,
  validate({ body: schemas.signup }),
  asyncHandler(authController.signup),
);
authRouter.post(
  "/login",
  authLimiter,
  validate({ body: schemas.login }),
  asyncHandler(authController.login),
);
authRouter.post(
  "/forgot-password",
  authLimiter,
  validate({ body: schemas.emailOnly }),
  asyncHandler(authController.forgotPassword),
);
authRouter.post(
  "/reset-password",
  authLimiter,
  validate({ body: schemas.resetPassword }),
  asyncHandler(authController.resetPassword),
);
authRouter.post(
  "/verifyOtp",
  authLimiter,
  validate({ body: schemas.verifyOtp }),
  asyncHandler(authController.verifyOtp),
);
authRouter.post(
  "/resendOtp",
  authLimiter,
  validate({ body: schemas.resendOtp }),
  asyncHandler(authController.resendOtp),
);
authRouter.get("/user", authenticate, asyncHandler(authController.getUserDetails));
authRouter.put(
  "/user",
  authenticate,
  validate({ body: schemas.updateUser }),
  asyncHandler(authController.updateUserDetails),
);
authRouter.post(
  "/create-order",
  authenticate,
  authLimiter,
  validate({ body: schemas.createOrder }),
  asyncHandler(authController.createOrder),
);
authRouter.post(
  "/verify-payment",
  authenticate,
  authLimiter,
  validate({ body: schemas.verifyPayment }),
  asyncHandler(authController.verifyPayment),
);
authRouter.post(
  "/refresh",
  authLimiter,
  validate({ body: schemas.refresh }),
  asyncHandler(authController.refreshSession),
);
authRouter.post(
  "/logout",
  validate({ body: schemas.refresh }),
  asyncHandler(authController.logout),
);

authRouter.get(
  "/orders",
  authenticate,
  isAdmin,
  validate({ query: schemas.adminFilters }),
  asyncHandler(adminController.getAllOrders),
);
authRouter.get("/feedback", authenticate, isAdmin, asyncHandler(adminController.getAllFeedback));
authRouter.get(
  "/export",
  authenticate,
  isAdmin,
  validate({ query: schemas.adminFilters }),
  asyncHandler(adminController.exportOrdersToExcel),
);
authRouter.put(
  "/order-status/:orderId",
  authenticate,
  isAdmin,
  validate({ params: schemas.adminOrderParams, body: schemas.updateOrderStatus }),
  asyncHandler(adminController.updateOrderStatus),
);
