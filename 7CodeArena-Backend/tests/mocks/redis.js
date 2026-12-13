// tests/__mocks__/redis.js
module.exports = {
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
  expireAt: jest.fn(),
};