import type { ErrorRequestHandler, Request } from "express";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { ZodError } from "zod";
import {
  AppError,
  Conflict,
  BadRequest,
  Unauthorized,
  ValidationError,
  ServiceUnavailable,
} from "../errors/AppError";
import type { RequestWithId } from "./requestId";
import { logger } from "../logging/logger";
import { Sentry } from "../logging/sentry";

interface ErrorWithStatus extends Error {
  status?: number;
  statusCode?: number;
  code?: string;
  keyValue?: Record<string, unknown>;
  type?: string;
  details?: unknown;
  name: string;
}

function normalizeError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof ZodError) {
    return new ValidationError("Validation failed", {
      issues: error.issues,
    });
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const fields: Record<string, string> = {};
    for (const [field, fieldError] of Object.entries(error.errors)) {
      fields[field] = fieldError.message;
    }
    return new ValidationError("Validation failed", { fields });
  }

  if (error instanceof mongoose.Error.CastError) {
    return new BadRequest("Invalid identifier", { field: error.path });
  }

  if (error instanceof jwt.TokenExpiredError) {
    return new Unauthorized("Token has expired");
  }

  if (error instanceof jwt.JsonWebTokenError) {
    return new Unauthorized("Invalid token");
  }

  const candidate = error as ErrorWithStatus;
  if (candidate.code === "11000") {
    return new Conflict("A record with this value already exists", {
      fields: candidate.keyValue,
    });
  }

  if (
    candidate.name === "MulterError" ||
    candidate.code === "LIMIT_FILE_SIZE" ||
    candidate.code === "LIMIT_UNEXPECTED_FILE"
  ) {
    return new BadRequest(candidate.message || "Invalid file upload");
  }

  if (candidate.type === "entity.parse.failed" || candidate.type === "entity.too.large") {
    if (candidate.type === "entity.too.large") {
      return new BadRequest("Request payload is too large");
    }
    return new BadRequest("Malformed JSON payload");
  }

  if (candidate.name === "MongoNetworkError" || candidate.name === "MongoServerSelectionError") {
    return new ServiceUnavailable("Database temporarily unavailable");
  }

  if (
    typeof candidate.statusCode === "number" &&
    candidate.statusCode >= 400 &&
    typeof candidate.code === "string"
  ) {
    return new AppError(
      candidate.statusCode,
      candidate.code,
      candidate.message || "Request failed",
    );
  }

  return new AppError(
    typeof candidate.statusCode === "number"
      ? candidate.statusCode
      : typeof candidate.status === "number"
        ? candidate.status
        : 500,
    "INTERNAL_SERVER_ERROR",
    candidate.statusCode === 400 ? candidate.message : "Internal server error",
    {
      isOperational: false,
    },
  );
}

export const errorHandler: ErrorRequestHandler = (error, request, response, _next) => {
  const normalized = normalizeError(error);

  logger.error(
    {
      requestId: (request as RequestWithId).requestId,
      method: (request as Request).method,
      path: (request as Request).originalUrl,
      statusCode: normalized.statusCode,
      code: normalized.code,
      err: error,
    },
    "Request failed",
  );

  if (normalized.statusCode >= 500) {
    Sentry.captureException(error);
  }

  const body: {
    success: false;
    code: string;
    message: string;
    details?: unknown;
    requestId: string;
  } = {
    success: false,
    code: normalized.code,
    message: normalized.message,
    requestId: (request as RequestWithId).requestId,
  };

  if (normalized.details !== undefined) {
    body.details = normalized.details;
  }

  response.status(normalized.statusCode).json(body);
};
