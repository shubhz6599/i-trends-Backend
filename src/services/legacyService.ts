import type { RequestHandler } from "express";

export function legacyRequestHandlers(
  modulePath: string,
  handlerNames: readonly string[],
): Readonly<Record<string, RequestHandler>> {
  const moduleExports = require(modulePath) as Record<string, RequestHandler>;
  const handlers: Record<string, RequestHandler> = {};

  for (const name of handlerNames) {
    const handler = moduleExports[name];
    if (!handler) {
      throw new Error(`Missing request handler "${name}" in ${modulePath}`);
    }
    handlers[name] = handler;
  }

  return handlers;
}
