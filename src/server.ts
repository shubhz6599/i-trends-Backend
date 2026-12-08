import dns from "node:dns";
import type { Server } from "node:http";
import mongoose from "mongoose";
import { env } from "./config/env";
import { createApp } from "./app";
import { logger } from "./logging/logger";
import "./logging/sentry";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

let httpServer: Server | undefined;
let shuttingDown = false;

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  logger.info({ signal }, "Starting graceful shutdown");

  if (httpServer) {
    await new Promise<void>((resolve, reject) => {
      httpServer?.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  }

  await mongoose.disconnect();
  logger.info("Graceful shutdown complete");
  process.exit(0);
}

async function start(): Promise<void> {
  mongoose.connection.on("connected", () => logger.info("MongoDB connected"));
  mongoose.connection.on("disconnected", () => logger.warn("MongoDB disconnected"));
  mongoose.connection.on("error", (error: unknown) =>
    logger.error({ err: error }, "MongoDB connection error"),
  );
  mongoose.connection.on("reconnected", () => logger.info("MongoDB reconnected"));

  let retryCount = 0;
  while (true) {
    try {
      await mongoose.connect(env.MONGO_URI, {
        serverSelectionTimeoutMS: env.MONGO_SERVER_SELECTION_TIMEOUT_MS,
        socketTimeoutMS: env.MONGO_SOCKET_TIMEOUT_MS,
        maxPoolSize: 20,
        minPoolSize: 2,
        retryWrites: true,
      });
      break;
    } catch (error: unknown) {
      if (retryCount >= env.MONGO_CONNECT_RETRIES) {
        throw error;
      }
      retryCount += 1;
      const delayMs = Math.min(1000 * 2 ** (retryCount - 1), 10000);
      logger.warn({ retryCount, delayMs }, "MongoDB connection retry");
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  const app = createApp();
  httpServer = app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, "Server started");
  });
}

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("unhandledRejection", (reason: unknown) => {
  logger.fatal({ err: reason }, "Unhandled promise rejection");
  void shutdown("unhandledRejection");
});

process.on("uncaughtException", (error: unknown) => {
  logger.fatal({ err: error }, "Uncaught exception");
  void shutdown("uncaughtException");
});

start().catch((error: unknown) => {
  logger.fatal({ err: error }, "MongoDB connection failed");
  process.exitCode = 1;
});
