const axios = require("axios");
const crypto = require("crypto");

const checkPasswordBreach = async (password) => {
  const sha1 = crypto
    .createHash("sha1")
    .update(password)
    .digest("hex")
    .toUpperCase();

  const prefix = sha1.slice(0, 5);
  const suffix = sha1.slice(5);

  const response = await axios.get(
    `https://api.pwnedpasswords.com/range/${prefix}`,
    {
      headers: {
        "Add-Padding": "true",
        "User-Agent": "7CodeArena",
      },
      timeout: 5000,
    }
  );

  return response.data
    .split("\n")
    .some((line) => line.split(":")[0] === suffix);
};

module.exports = checkPasswordBreach;