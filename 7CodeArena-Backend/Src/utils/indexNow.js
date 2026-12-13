require('dotenv').config();

const axios = require('axios');

const CONFIG = {
  host: "7codearena.com",
  key: process.env.INDEXNOW_KEY, // Replace with your actual key
  keyLocation: `https://7codearena.com/${process.env.INDEXNOW_KEY}.txt`,
  urlList: [
    "https://7codearena.com/",
    "https://7codearena.com/7problem",
    "https://7codearena.com/explore7",
    "https://7codearena.com/battleArena"
  ]
};

async function notifyIndexNow() {
  try {
    const response = await axios.post('https://api.indexnow.org/indexnow', {
      host: CONFIG.host,
      key: CONFIG.key,
      keyLocation: CONFIG.keyLocation,
      urlList: CONFIG.urlList
    }, {
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });

    if (response.status === 200) {
      console.log("✅ IndexNow: URLs submitted successfully!");
    } else if (response.status === 202) {
      console.log("Empty Response: Key is being verified by the search engine.");
    }
  } catch (error) {
    console.error("❌ IndexNow Error:", error.response ? error.response.status : error.message);
  }
}

notifyIndexNow();