// tests/__mocks__/auditLogger.js
module.exports = {
  logSignup: jest.fn(),
  logLogin: jest.fn(),
  logLogout: jest.fn(),
  logRateLimit: jest.fn(),
};

//activate mocks
// jest.mock("../src/utils/redis");
// jest.mock("../src/utils/sendEmail");
// jest.mock("../src/utils/auditLogger");