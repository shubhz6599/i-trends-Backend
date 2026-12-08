export type ErrorDetails = Record<string, unknown> | readonly unknown[] | undefined;

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly isOperational: boolean;
  readonly details: ErrorDetails;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    options?: {
      isOperational?: boolean;
      details?: ErrorDetails;
    },
  ) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = options?.isOperational ?? true;
    this.details = options?.details;
    Error.captureStackTrace(this, new.target);
  }
}

export class BadRequest extends AppError {
  constructor(message = "Bad request", details?: ErrorDetails) {
    super(400, "BAD_REQUEST", message, { details });
  }
}

export class Unauthorized extends AppError {
  constructor(message = "Unauthorized", details?: ErrorDetails) {
    super(401, "UNAUTHORIZED", message, { details });
  }
}

export class Forbidden extends AppError {
  constructor(message = "Forbidden", details?: ErrorDetails) {
    super(403, "FORBIDDEN", message, { details });
  }
}

export class NotFound extends AppError {
  constructor(message = "Resource not found", details?: ErrorDetails) {
    super(404, "NOT_FOUND", message, { details });
  }
}

export class Conflict extends AppError {
  constructor(message = "Conflict", details?: ErrorDetails) {
    super(409, "CONFLICT", message, { details });
  }
}

export class ValidationError extends AppError {
  constructor(message = "Validation failed", details?: ErrorDetails) {
    super(422, "VALIDATION_ERROR", message, { details });
  }
}

export class TooManyRequests extends AppError {
  constructor(message = "Too many requests", details?: ErrorDetails) {
    super(429, "TOO_MANY_REQUESTS", message, { details });
  }
}

export class ServiceUnavailable extends AppError {
  constructor(message = "Service unavailable", details?: ErrorDetails) {
    super(503, "SERVICE_UNAVAILABLE", message, { details });
  }
}
