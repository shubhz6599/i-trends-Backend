import type { RequestHandler } from "express";
import path from "node:path";

interface LegacyAuthController {
  signup: RequestHandler;
  login: RequestHandler;
  forgotPassword: RequestHandler;
  resetPassword: RequestHandler;
  verifyOtp: RequestHandler;
  resendOtp: RequestHandler;
  getUserDetails: RequestHandler;
  updateUserDetails: RequestHandler;
  createOrder: RequestHandler;
  verifyPayment: RequestHandler;
  refreshSession: RequestHandler;
  logout: RequestHandler;
}

export const authController = require(
  path.join(process.cwd(), "controllers/authController"),
) as LegacyAuthController;
