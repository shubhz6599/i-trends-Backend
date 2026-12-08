import { randomUUID } from "node:crypto";
import type { RequestHandler } from "express";

export type RequestWithId = import("express").Request & {
  requestId: string;
};

export const requestId: RequestHandler = (request, response, next) => {
  const incomingId = request.get("X-Request-Id");
  const requestIdValue = incomingId?.trim() || randomUUID();
  (request as RequestWithId).requestId = requestIdValue;
  response.setHeader("X-Request-Id", requestIdValue);
  next();
};
