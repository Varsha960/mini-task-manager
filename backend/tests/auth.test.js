const request = require("supertest");
const app = require("../src/app");

describe("auth", () => {
  it("signs up and returns a JWT", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ name: "Test User", email: "test@example.com", password: "Secret123!" })
      .expect(201);

    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe("test@example.com");
  });

  it("rejects weak signup passwords", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ name: "Weak User", email: "weak@example.com", password: "weakpass" })
      .expect(400);

    expect(res.body.message).toMatch(/password/i);
  });

  it("rejects invalid login credentials", async () => {
    await request(app)
      .post("/api/auth/login")
      .send({ email: "missing@example.com", password: "wrongpass" })
      .expect(401);
  });
});