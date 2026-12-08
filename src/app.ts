import express, { type Express } from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import hpp from "hpp";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { env } from "./config/env";
import { authRouter } from "./routes/authRoutes";
import { userRouter } from "./routes/userRoutes";
import { requestId } from "./middleware/requestId";
import { notFound } from "./middleware/notFound";
import { errorHandler } from "./middleware/normalizeError";
import { nosqlSanitize } from "./middleware/nosqlSanitize";
import { Forbidden } from "./errors/AppError";
import { requestLogger } from "./middleware/requestLogger";
import swaggerUi from "swagger-ui-express";
import { openApiDocument } from "./docs/openapi";

const allowedOrigins = env.CORS_ORIGINS
  ? env.CORS_ORIGINS.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  : [
      "http://localhost:4200",
      "http://localhost",
      "https://localhost",
      "capacitor://localhost",
      "https://itrendss.com",
      "https://www.itrendss.com",
    ];

export function createApp(): Express {
  const app = express();

  app.set("trust proxy", env.TRUST_PROXY === "true");
  app.use(requestId);
  app.use(requestLogger);
  app.use(helmet());
  app.use(compression());
  app.use(cookieParser());
  app.use(express.json({ limit: env.BODY_LIMIT }));
  app.use(hpp());
  app.use(nosqlSanitize);
  app.use(
    rateLimit({
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      limit: env.RATE_LIMIT_MAX,
      standardHeaders: "draft-7",
      legacyHeaders: false,
    }),
  );
  app.use(
    cors({
      credentials: true,
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Forbidden("Origin is not allowed by CORS"));
      },
      methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
    }),
  );

  app.get("/health", (_request, response) => {
    response.status(200).json({
      success: true,
      status: "ok",
      uptimeSeconds: Math.floor(process.uptime()),
    });
  });

  app.get("/ready", async (_request, response, next) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        response.status(503).json({
          success: false,
          status: "not_ready",
          database: "disconnected",
        });
        return;
      }
      await mongoose.connection.db?.admin().ping();
      response.status(200).json({
        success: true,
        status: "ready",
        database: "connected",
      });
    } catch (error: unknown) {
      next(error);
    }
  });

  app.use("/api/auth", authRouter);
  app.use("/api/user", userRouter);
  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/user", userRouter);

  if (env.NODE_ENV !== "production") {
    app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));
  }

  app.get("/", (_request, response) => {
    response.send("E-Commerce API Running");
  });

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
