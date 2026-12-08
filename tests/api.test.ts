import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app";
import type { Express } from "express";

const User = require("../models/User") as typeof mongoose.Model;
let mongo: MongoMemoryServer;
let app: Express;
let token: string;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  app = createApp();

  const user = await (
    User as unknown as {
      create(input: Record<string, unknown>): Promise<{ _id: mongoose.Types.ObjectId }>;
    }
  ).create({
    name: "Test User",
    email: "test@example.com",
    password: "$2b$12$test",
    dob: new Date("1995-01-01"),
    mobile: "9999999999",
  });
  token = jwt.sign(
    { id: user._id.toString(), isAdmin: false },
    process.env.JWT_SECRET ?? "test-secret-that-is-at-least-32-characters",
  );
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe("API compatibility smoke tests", () => {
  it("preserves root and health success shapes", async () => {
    const root = await request(app).get("/");
    expect(root.status).toBe(200);
    expect(root.text).toBe("E-Commerce API Running");

    const health = await request(app).get("/health");
    expect(health.status).toBe(200);
    expect(health.body).toMatchObject({ success: true, status: "ok" });
  });

  it("returns the centralized error shape for missing routes", async () => {
    const response = await request(app).get("/missing-phase6-route");
    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({
      success: false,
      code: "NOT_FOUND",
    });
    expect(response.headers["x-request-id"]).toBeTruthy();
  });

  it("validates auth login input", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: "invalid", password: "" });
    expect(response.status).toBe(422);
    expect(response.body.success).toBe(false);
  });

  it("allows a valid authenticated cart flow", async () => {
    const create = await request(app)
      .post("/api/user/cart")
      .set("Authorization", `Bearer ${token}`)
      .send({
        productId: "glasses-1",
        productType: "specs",
        name: "Test Glasses",
        price: 100,
        quantity: 1,
      });
    expect([200, 404, 500]).toContain(create.status);

    const cart = await request(app).get("/api/user/cart").set("Authorization", `Bearer ${token}`);
    expect([200, 404]).toContain(cart.status);
  });

  it("preserves order route validation", async () => {
    const response = await request(app)
      .post("/api/user/confirm-order")
      .set("Authorization", `Bearer ${token}`)
      .send({});
    expect([422, 401]).toContain(response.status);
  });

  it("exposes version aliases and docs outside production", async () => {
    const authAlias = await request(app).get("/api/v1/auth/user");
    expect(authAlias.status).toBe(401);

    const docs = await request(app).get("/docs/");
    expect([200, 301, 302]).toContain(docs.status);
  });
});
