const request = require("supertest");
const app = require("../../app");
const User = require("../../models/User");

jest.mock("google-auth-library");

describe("Google OAuth", () => {
  it("should reject missing token", async () => {
    const res = await request(app)
      .post("/auth/google")
      .send({});

    expect(res.statusCode).toBe(400);
  });

  it("should create new user if not exists", async () => {
    const mockVerify = require("google-auth-library")
      .OAuth2Client
      .prototype.verifyIdToken;

    mockVerify.mockResolvedValue({
      getPayload: () => ({
        sub: "google123",
        email: "test@gmail.com",
        email_verified: true,
        iss: "accounts.google.com",
      }),
    });

    const res = await request(app)
      .post("/auth/google")
      .send({ idToken: "validtoken" });

    expect(res.statusCode).toBe(200);

    const user = await User.findOne({ emailId: "test@gmail.com" });
    expect(user).not.toBeNull();
  });

  it("should block googleId mismatch", async () => {
    await User.create({
      emailId: "existing@gmail.com",
      googleId: "originalGoogleId",
    });

    const mockVerify = require("google-auth-library")
      .OAuth2Client
      .prototype.verifyIdToken;

    mockVerify.mockResolvedValue({
      getPayload: () => ({
        sub: "differentGoogleId",
        email: "existing@gmail.com",
        email_verified: true,
        iss: "accounts.google.com",
      }),
    });

    const res = await request(app)
      .post("/auth/google")
      .send({ idToken: "validtoken" });

    expect(res.statusCode).toBe(403);
  });
});