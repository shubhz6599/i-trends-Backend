import type { Model } from "mongoose";

interface LegacyDocumentRepository<T> {
  model: Model<T>;
}

export function legacyModelRepository<T>(modelPath: string): LegacyDocumentRepository<T> {
  const model = require(modelPath) as Model<T>;
  return { model };
}
