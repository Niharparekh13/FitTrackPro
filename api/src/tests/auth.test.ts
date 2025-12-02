// api/src/tests/auth.test.ts
import request from "supertest";
import { testApp } from "../test-app"; // 👈 named import
import { AppDataSource } from "../config/data-source";

describe("Auth API", () => {
  const unique = Date.now();
  const email = `testuser+${unique}@example.com`;
  const password = "password123";

  // Initialize DB connection before tests
  beforeAll(async () => {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
  });

  // Close DB connection after tests
  afterAll(async () => {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  });

  it("registers a new user", async () => {
    const res = await request(testApp)
      .post("/api/auth/register")
      .send({
        name: "Test User",
        email,
        password,
        age: 21,
        weight: 68,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(email);
  });

  it("logs in an existing user", async () => {
    const res = await request(testApp)
      .post("/api/auth/login")
      .send({
        email,
        password,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it("blocks invalid login", async () => {
    const res = await request(testApp)
      .post("/api/auth/login")
      .send({
        email,
        password: "wrongpass",
      });

    expect(res.statusCode).toBe(401);
  });

  it("blocks profile access without token", async () => {
    const res = await request(testApp).get("/api/auth/me");
    expect(res.statusCode).toBe(401);
  });
});
