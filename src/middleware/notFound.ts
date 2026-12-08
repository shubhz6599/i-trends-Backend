import type { RequestHandler } from "express";
import { NotFound } from "../errors/AppError";

export const notFound: RequestHandler = (request, _response, next) => {
  next(new NotFound(`Route not found: ${request.method} ${request.originalUrl}`));
};
