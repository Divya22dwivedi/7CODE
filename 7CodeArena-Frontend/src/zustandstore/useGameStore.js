import { create } from "zustand";

import initialGameState from "./game/initialGameState";

import createUserActions
    from "./game/userActions";

import createMatchActions
    from "./game/matchActions";

import createQuestionActions
    from "./game/questionActions";

import createBundleActions
    from "./game/bundleActions";

import createSocketActions
    from "./game/socketListeners";

import createResetActions
    from "./game/resetActions";

const useGameStore = create(
    (set, get) => ({
        /* ========================================================
           INITIAL STATE
        ======================================================== */

        ...initialGameState,

        /* ========================================================
           USER
        ======================================================== */

        ...createUserActions(
            set,
            get
        ),

        /* ========================================================
           MATCH
        ======================================================== */

        ...createMatchActions(
            set,
            get
        ),

        /* ========================================================
           QUESTIONS
        ======================================================== */

        ...createQuestionActions(
            set,
            get
        ),

        /* ========================================================
           BUNDLES
        ======================================================== */

        ...createBundleActions(
            set,
            get
        ),

        /* ========================================================
           SOCKET
        ======================================================== */

        ...createSocketActions(
            set,
            get
        ),

        /* ========================================================
           RESET
        ======================================================== */

        ...createResetActions(
            set,
            get
        ),
    })
);

export default useGameStore;