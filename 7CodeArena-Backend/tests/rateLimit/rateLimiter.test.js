const { signupRateLimit } = require("../../src/middlewares/rateLimit");

it("should block after limit exceeded", async () => {
  const req = { ip: "1.1.1.1" };
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  const next = jest.fn();

  for (let i = 0; i < 6; i++) {
    await signupRateLimit(req, res, next);
  }

  expect(res.status).toHaveBeenCalledWith(429);
});