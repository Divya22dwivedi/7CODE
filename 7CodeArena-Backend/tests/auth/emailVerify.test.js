const crypto = require("crypto");
const request = require("supertest");
const app = require("../../src/app");
const User = require("../../src/models/User");

it("should verify email using token", async () => {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashed = crypto.createHash("sha256").update(rawToken).digest("hex");

  const user = await User.create({
    username: "verifyme",
    emailId: "verify@test.com",
    password: "hash",
    emailVerifyToken: hashed,
    emailVerifyExpiry: Date.now() + 100000,
  });

  const res = await request(app).get(`/api/auth/email/verify/${rawToken}`);

  expect(res.status).toBe(200);

  const updated = await User.findById(user._id);
  expect(updated.emailVerified).toBe(true);
});