const matches = new Map(); // matchRoom → { status, players }
const matchmakingQueues = new Map();
const processingQueues = new Set();

module.exports = {
  matches,
  matchmakingQueues,
  processingQueues,
};
