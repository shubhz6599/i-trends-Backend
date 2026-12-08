import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodType } from "zod";

export type ValidationSchemas = {
  body?: ZodType<unknown>;
  query?: ZodType<unknown>;
  params?: ZodType<unknown>;
};

export function validate(schemas: ValidationSchemas): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        request.body = schemas.body.parse(request.body ?? {});
      }
      if (schemas.query) {
        Object.defineProperty(request, "query", {
          value: schemas.query.parse(request.query),
          writable: true,
          configurable: true,
        });
      }
      if (schemas.params) {
        Object.defineProperty(request, "params", {
          value: schemas.params.parse(request.params),
          writable: true,
          configurable: true,
        });
      }
      next();
    } catch (error: unknown) {
      next(error);
    }
  };
}
