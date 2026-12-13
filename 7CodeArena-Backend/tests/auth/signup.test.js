const request = require("supertest");
const app = require("../../src/app");
const User = require("../../src/models/User");

describe("Signup Flow", () => {
  beforeEach(async () => {
    await User.deleteMany();
  });

  

  it("should create a new user", async () => {
    const res = await request(app).post("/api/auth/signup").send({
      username: "testuser",
      emailId: "test@test.com",
      password: "StrongPass@123",
      turnstileToken: "test",
    });

    expect(res.status).toBe(201);
    expect(res.body.data.emailId).toBe("test@test.com");

    const user = await User.findOne({ emailId: "test@test.com" });
    expect(user).toBeTruthy();
  });

  it("should reject duplicate email", async () => {
    await User.create({
      username: "u1",
      emailId: "dup@test.com",
      password: "hash",
    });

    const res = await request(app).post("/api/auth/signup").send({
      username: "u2",
      emailId: "dup@test.com",
      password: "StrongPass@123",
      turnstileToken: "test",
    });

    expect(res.status).toBe(409);
  });
});

describe("Signup API", () => {
  it("rejects weak password", async () => {
    const res = await request(app)
      .post("/api/signup")
      .send({
        username: "testuser",
        emailId: "test@test.com",
        password: "123",
        confirmPassword: "123",
        turnstileToken: "dummy",
      });

    expect(res.statusCode).toBe(400);
  });

  it("blocks duplicate email", async () => {
    await request(app).post("/api/signup").send(validPayload);
    const res = await request(app).post("/api/signup").send(validPayload);
    expect(res.body.error).toMatch(/exists/i);
  });

});