import {
    getBattleProgress,
    getNextBattleBundle,
    completeBattleBundle,
} from "../../services/battleProgressService";

const createBundleActions = (set, get) => ({
    /* ============================================================
       📦 SET BUNDLE
    ============================================================ */

    setBundle: (bundle) => {
        if (!bundle) {
            return;
        }

        const questions =
            Array.isArray(
                bundle.questions
            )
                ? [
                    ...bundle.questions,
                ].sort(
                    (a, b) =>
                        Number(
                            a.order || 0
                        ) -
                        Number(
                            b.order || 0
                        )
                )
                : [];

        set({
            bundle: {
                ...bundle,
                questions,
            },

            bundleId:
                bundle._id ??
                bundle.id ??
                null,

            bundleNumber:
                bundle.bundleNumber ??
                null,

            bundleStage:
                bundle.stage ??
                null,

            questions,

            questionIndex: 0,

            totalQuestions:
                questions.length,
        });
    },

    /* ============================================================
       📊 LOAD BATTLE PROGRESS
    ============================================================ */

    loadBattleProgress: async ({
        roomId,
        stage = 1,
    }) => {
        if (!roomId) {
            console.error(
                "❌ Cannot load battle progress: roomId missing"
            );

            return null;
        }

        try {
            const response =
                await getBattleProgress({
                    roomId,
                    stage,
                });

            const progress =
                response?.data ??
                null;

            set({
                battleProgress:
                    progress,
            });

            return progress;
        } catch (error) {
            console.error(
                "❌ Failed to load battle progress:",
                error
            );

            set({
                error:
                    error?.response?.data?.message ||
                    error?.message ||
                    "Failed to load battle progress.",
            });

            return null;
        }
    },

    /* ============================================================
       📦 LOAD NEXT BATTLE BUNDLE
    ============================================================ */

    loadNextBundle: async ({
        roomId,
        stage = 1,
    }) => {
        if (!roomId) {
            console.error(
                "❌ Cannot load next bundle: roomId missing"
            );

            return null;
        }

        try {
            set({
                loading: true,
                error: null,
            });

            const response =
                await getNextBattleBundle({
                    roomId,
                    stage,
                });

            const data =
                response?.data ??
                {};

            const bundle =
                data.bundle ??
                null;

            const battleProgress =
                data.battleProgress ??
                null;

            const bundleSelectionReason =
                data.bundleSelectionReason ??
                data.reason ??
                null;

            const progress =
                data.progress ??
                null;

            const reason =
                data.reason ??
                null;

            if (!bundle) {
                throw new Error(
                    "No bundle returned from server."
                );
            }

            const questions =
                Array.isArray(
                    bundle.questions
                )
                    ? [
                        ...bundle.questions,
                    ].sort(
                        (a, b) =>
                            Number(
                                a.order || 0
                            ) -
                            Number(
                                b.order || 0
                            )
                    )
                    : [];

            set({
                loading: false,

                battleProgress:
                    progress,

                bundle: {
                    ...bundle,
                    questions,
                },

                bundleId:
                    bundle._id ??
                    bundle.id ??
                    null,

                bundleNumber:
                    bundle.bundleNumber ??
                    null,

                bundleStage:
                    bundle.stage ??
                    stage,

                bundleSelectionReason:
                    reason,

                questions,

                questionIndex: 0,

                totalQuestions:
                    questions.length,

                currentQuestion:
                    null,

                selectedAnswer:
                    null,

                submittedCode:
                    "",

                hasAnswered:
                    false,

                opponentAnswered:
                    false,

                correctAnswer:
                    null,

                questionResult:
                    null,
            });

            console.log(
                "📦 NEXT BUNDLE:",
                bundle.bundleNumber
            );

            console.log(
                "🎯 SELECTION:",
                reason
            );

            console.log(
                "📍 NORMAL CURSOR:",
                progress?.currentBundle
            );

            console.log(
                "📈 KNOWN MAX:",
                progress?.knownMaxBundle
            );

            console.log(
                "⏳ PENDING:",
                progress?.pendingBundles
            );

            return bundle;
        } catch (error) {
            console.error(
                "❌ Failed to load next bundle:",
                error
            );

            set({
                loading: false,

                error:
                    error?.response?.data?.message ||
                    error?.message ||
                    "Failed to load next bundle.",
            });

            return null;
        }
    },

    /* ============================================================
       ✅ COMPLETE CURRENT BUNDLE
    ============================================================ */

    completeCurrentBundle: async () => {
        const {
            roomId,
            bundleId,
            matchId,
            bundleNumber,
        } = get();

        if (!roomId) {
            console.error(
                "❌ Cannot complete bundle: roomId missing"
            );

            return null;
        }

        if (!bundleId) {
            console.error(
                "❌ Cannot complete bundle: bundleId missing"
            );

            return null;
        }

        try {
            const response =
                await completeBattleBundle({
                    roomId,
                    bundleId,
                    matchId,
                });

            const progress =
                response?.data ??
                null;

            set({
                battleProgress:
                    progress,
            });

            console.log(
                `✅ Bundle ${bundleNumber} completed`
            );

            console.log(
                "📍 Next normal cursor:",
                progress?.currentBundle
            );

            console.log(
                "📈 Known max:",
                progress?.knownMaxBundle
            );

            console.log(
                "⏳ Pending:",
                progress?.pendingBundles
            );

            return progress;
        } catch (error) {
            console.error(
                "❌ Failed to complete bundle:",
                error
            );

            set({
                error:
                    error?.response?.data?.message ||
                    error?.message ||
                    "Failed to complete bundle.",
            });

            return null;
        }
    },
});

export default createBundleActions;