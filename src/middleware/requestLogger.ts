import pinoHttp from "pino-http";
import { randomUUID } from "node:crypto";
import type { RequestHandler } from "express";
import { logger } from "../logging/logger";
import type { RequestWithId } from "./requestId";

export const requestLogger: RequestHandler = pinoHttp({
  logger,
  genReqId(request, response) {
    const existing = (request as RequestWithId).requestId;
    if (existing) {
      response.setHeader("X-Request-Id", existing);
      return existing;
    }
    return randomUUID();
  },
  customLogLevel(_request, response, error) {
    if (error || response.statusCode >= 500) {
      return "error";
    }
    if (response.statusCode >= 400) {
      return "warn";
    }
    return "info";
  },
  serializers: {
    req(request) {
      return {
        id: (request as RequestWithId).requestId,
        method: request.method,
        url: request.url,
        remoteAddress: request.remoteAddress,
      };
    },
  },
}) as RequestHandler;
