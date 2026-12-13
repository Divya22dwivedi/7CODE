const validator = require("validator");

// Username regex (same as frontend)
const USERNAME_REGEX = /^(?![-_])[A-Za-z0-9_-]{4,25}(?<![-_])$/;

// Password regex (same as frontend)
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,25}$/;

const validate = (data) => {
  const { username, emailId, password, confirmPassword } = data;

  /* ---------------- REQUIRED FIELDS ---------------- */
  if (!username) throw new Error("Username is required");
  if (!emailId) throw new Error("E-mail address is required");
  if (!password) throw new Error("Please enter your password");
  if (!confirmPassword) throw new Error("Please enter your password again");

  /* ---------------- USERNAME ---------------- */
  if (username.length < 4) {
    throw new Error("Username must be at least 4 characters");
  }

  if (username.length > 25) {
    throw new Error("Username must be less than 25 characters");
  }

  if (!USERNAME_REGEX.test(username)) {
    throw new Error(
      "Username must contain only letters, numbers, hyphens and underscores, and may not start or end with a hyphen or underscore"
    );
  }

  /* ---------------- EMAIL ---------------- */
  if (emailId.length > 35) {
    throw new Error("EmailId must be less than 35 characters");
  }

  if (!validator.isEmail(emailId)) {
    throw new Error("Invalid E-mail address");
  }

  /* ---------------- PASSWORD ---------------- */
  if (password.length < 8) {
    throw new Error("Password must be at least 8 characters");
  }

  if (password.length > 25) {
    throw new Error("Password must be less than 25 characters");
  }

  if (!PASSWORD_REGEX.test(password)) {
    throw new Error(
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (!@#$%^&*)"
    );
  }

  /* ---------------- CONFIRM PASSWORD ---------------- */
  if (password !== confirmPassword) {
    throw new Error("Passwords do not match");
  }
};

module.exports = validate;