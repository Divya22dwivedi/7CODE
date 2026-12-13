import axiosClient from "../utils/axiosClient";

// ============================================================
// GET PLAYER PROGRESS
// ============================================================

export const getBattleProgress = async ({
  roomId,
  stage = 1,
}) => {
  const response =
    await axiosClient.get(
      "/battle-progress/progress",
      {
        params: {
          roomId,
          stage,
        },
      }
    );

  return response.data;
};

// ============================================================
// GET NEXT BUNDLE
// ============================================================

export const getNextBattleBundle = async ({
  roomId,
  stage = 1,
}) => {
  const response =
    await axiosClient.get(
      "/battle-progress/next",
      {
        params: {
          roomId,
          stage,
        },
      }
    );

  return response.data;
};

// ============================================================
// COMPLETE BUNDLE
// ============================================================

export const completeBattleBundle = async ({
  roomId,
  bundleId,
  matchId,
}) => {
  const response =
    await axiosClient.post(
      "/battle-progress/complete",
      {
        roomId,
        bundleId,
        matchId,
      }
    );

  return response.data;
};