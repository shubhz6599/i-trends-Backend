import type { RequestHandler } from "express";

function sanitizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item));
  }
  if (value && typeof value === "object") {
    const sanitized: Record<string, unknown> = {};
    for (const [key, nestedValue] of Object.entries(value)) {
      if (key.startsWith("$") || key.includes(".")) {
        continue;
      }
      sanitized[key] = sanitizeValue(nestedValue);
    }
    return sanitized;
  }
  return value;
}

export const nosqlSanitize: RequestHandler = (request, _response, next) => {
  if (request.body && typeof request.body === "object") {
    request.body = sanitizeValue(request.body);
  }
  if (request.params && typeof request.params === "object") {
    Object.defineProperty(request, "params", {
      value: sanitizeValue(request.params),
      writable: true,
      configurable: true,
    });
  }

  const query = request.query;
  if (query && typeof query === "object") {
    const sanitizedQuery = sanitizeValue(query);
    if (sanitizedQuery && typeof sanitizedQuery === "object") {
      for (const key of Object.keys(query)) {
        Reflect.deleteProperty(query, key);
      }
      Object.assign(query, sanitizedQuery);
    }
  }
  next();
};
