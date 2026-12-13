import { useEffect } from "react";

import useGameStore from "../../zustandstore/useGameStore";

import Countdown from "./Countdown";
import BattleQuestion from "./BattleQuestion";
import ResultScreen from "./ResultScreen";

export default function BattleArena() {
    const phase = useGameStore((state) => state.phase);

    const currentQuestion = useGameStore(
        (state) => state.currentQuestion
    );

    const bundle = useGameStore(
        (state) => state.bundle
    );

    const bundleNumber = useGameStore(
        (state) => state.bundleNumber
    );

    /*
    |--------------------------------------------------------------------------
    | DEBUG
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        console.log(
            "⚔️ BattleArena phase:",
            phase
        );

        console.log(
            "📦 Current Bundle:",
            bundleNumber,
            bundle
        );

        console.log(
            "❓ Current Question:",
            currentQuestion
        );
    }, [
        phase,
        bundle,
        bundleNumber,
        currentQuestion,
    ]);

    /*
    |--------------------------------------------------------------------------
    | IDLE
    |--------------------------------------------------------------------------
    */

    if (phase === "idle") {
        return (
            <div
                className="h-screen flex items-center justify-center bg-black text-white"
            >
                <div className="text-center">
                    <div className="text-5xl mb-5">
                        ⚔️
                    </div>

                    <h2 className="text-2xl font-bold">
                        Waiting for match...
                    </h2>

                    <p className="text-gray-500 mt-2">
                        Searching for an opponent
                    </p>
                </div>
            </div>
        );
    }

    /*
    |--------------------------------------------------------------------------
    | COUNTDOWN
    |--------------------------------------------------------------------------
    */

    if (phase === "countdown") {
        return <Countdown />;
    }

    /*
    |--------------------------------------------------------------------------
    | QUESTION
    |--------------------------------------------------------------------------
    */

    if (phase === "question") {
        return <BattleQuestion />;
    }

    /*
    |--------------------------------------------------------------------------
    | RESULT
    |--------------------------------------------------------------------------
    */

    if (phase === "result") {
        return <ResultScreen />;
    }

    /*
    |--------------------------------------------------------------------------
    | FINISHED
    |--------------------------------------------------------------------------
    */

    if (phase === "finished") {
        return (
            <div
                className="h-screen flex items-center justify-center bg-black text-white"
            >
                <div className="text-center">
                    <div className="text-5xl mb-5">
                        🏆
                    </div>

                    <h2 className="text-3xl font-bold">
                        Match Finished
                    </h2>

                    <p className="text-gray-400 mt-2">
                        Calculating final result...
                    </p>
                </div>
            </div>
        );
    }

    /*
    |--------------------------------------------------------------------------
    | DEFAULT
    |--------------------------------------------------------------------------
    */

    return (
        <div
            className="h-screen flex items-center justify-center bg-black text-white"
        >
            <div className="text-center">
                <div className="text-5xl mb-5 animate-pulse">
                    ⚡
                </div>

                <h2 className="text-2xl font-bold">
                    Loading Battle...
                </h2>

                <p className="text-gray-500 mt-2">
                    Preparing your arena
                </p>
            </div>
        </div>
    );
}