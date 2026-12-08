import pino, { type Logger } from "pino";
import { env } from "../config/env";

export const logger: Logger = pino({
  level:
    env.LOG_LEVEL ??
    (env.NODE_ENV === "production" ? "info" : env.NODE_ENV === "test" ? "silent" : "debug"),
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "req.body.password",
      "req.body.newPassword",
      "req.body.token",
      "req.body.refreshToken",
      "req.body.razorpay_signature",
      "req.body.razorpay_payment_id",
      "password",
      "newPassword",
      "token",
      "refreshToken",
      "authorization",
      "cookie",
    ],
    censor: "[Redacted]",
  },
  base: {
    service: "itrendss-backend",
    environment: env.NODE_ENV,
  },
});
