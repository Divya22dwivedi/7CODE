import axiosClient from "../../utils/axiosClient";
import socket from "../../utils/socket";

const createUserActions = (set, get) => ({
    /* ============================================================
       🪙 ECONOMY
    ============================================================ */

    addCoins: (amount) =>
        set((state) => ({
            coins:
                state.coins +
                Number(amount || 0),

            nextBonusTime:
                Date.now() +
                3600000,
        })),

    /* ============================================================
       ⭐ XP
    ============================================================ */

    addXP: (amount) =>
        set((state) => {
            let xp =
                state.experience +
                Number(amount || 0);

            let level =
                state.level;

            let threshold =
                state.xpToNextLevel;

            while (
                xp >= threshold
            ) {
                xp -= threshold;

                level += 1;

                threshold =
                    level * 15;
            }

            return {
                experience: xp,

                level,

                xpToNextLevel:
                    threshold,
            };
        }),

    /* ============================================================
       🔄 BACKEND USER SYNC
    ============================================================ */

    syncWithBackend: (data) =>
        set((state) => ({
            ...state,

            _id:
                data._id ??
                state._id,

            username:
                data.username ??
                state.username,

            coins:
                Number(
                    data.coins ??
                    state.coins
                ),

            cash:
                Number(
                    data.cash ??
                    state.cash
                ),

            nextBonusTime:
                data.nextBonusTime
                    ? new Date(
                        data.nextBonusTime
                    ).getTime()
                    : state.nextBonusTime,

            videoRewardCount:
                data.videoRewardCount ??
                state.videoRewardCount,

            level:
                data.level ??
                state.level,

            experience:
                data.experience ??
                state.experience,

            xpToNextLevel:
                data.xpToNextLevel ??
                state.xpToNextLevel,
        })),

    /* ============================================================
       👤 FETCH USER
    ============================================================ */

    fetchUserData: async () => {
        set({
            loading: true,
            error: null,
        });

        try {
            const res =
                await axiosClient.get(
                    "/user/stats"
                );

            get().syncWithBackend(
                res.data
            );

            set({
                loading: false,
            });

            if (res.data._id) {
                socket.auth = {
                    userId:
                        res.data._id,
                };

                socket.connect();

                get().setupSocketListeners();
            }

            return res.data;
        } catch (err) {
            console.error(
                "Failed to fetch user game data",
                err
            );

            set({
                loading: false,
                error:
                    err.message,
            });

            throw err;
        }
    },

    /* ============================================================
        🎁 CLAIM UPDATE
    ============================================================ */

    updateAfterClaim: (data) =>
        set((state) => {
            if (!data) return state;

            // ✅ Backend ke `updatedUserInventory` object se data nikalna
            const inventory = data.updatedUserInventory || {};

            return {
                coins: inventory.coins !== undefined ? Number(inventory.coins) : (data.coins ?? state.coins),
                
                eventTickets: inventory.eventTickets !== undefined ? Number(inventory.eventTickets) : state.eventTickets,
                
                vouchers: inventory.vouchers !== undefined ? inventory.vouchers : state.vouchers,
                
                powerUps: inventory.powerUps !== undefined ? inventory.powerUps : state.powerUps,

                nextBonusTime: data.nextBonusTime
                    ? new Date(data.nextBonusTime).getTime()
                    : state.nextBonusTime,

                videoRewardCount:
                    data.videoRewardCount ??
                    state.videoRewardCount,
            };
        }),

    /* ============================================================
       📊 STATS
    ============================================================ */

    updateStats: (won) =>
        set((state) => {
            const totalGames =
                state.totalGames + 1;

            const gamesWon =
                won
                    ? state.gamesWon + 1
                    : state.gamesWon;

            return {
                totalGames,

                gamesWon,

                winStreak: won
                    ? state.winStreak + 1
                    : 0,
            };
        }),

    getWinPercentage: () => {
        const {
            gamesWon,
            totalGames,
        } = get();

        return totalGames === 0
            ? 0
            : Math.round(
                (gamesWon /
                    totalGames) *
                100
            );
    },
});

export default createUserActions;