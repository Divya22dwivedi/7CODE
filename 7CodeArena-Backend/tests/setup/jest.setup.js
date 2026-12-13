jest.setTimeout(30000);

process.env.JWT_SECRET_KEY = "test_secret";
process.env.NODE_ENV = "test";
process.env.FRONTEND_URL = "http://localhost:5174";