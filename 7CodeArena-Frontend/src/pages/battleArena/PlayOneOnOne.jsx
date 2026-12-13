import React, { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";

import GameLayout from "../../layouts/GameLayout";
import PageTransition from "../../components/battleArena/PageTransition";
import ThreeDCarouselLayout from "../../components/battleArena/ThreeDCarouselLayout";
import { UniversalGameCard } from "../../components/battleArena/UniversalGameCard";

import { useGame } from "../../context/GameContext";
import useGameStore from "../../zustandstore/useGameStore";
import axiosClient from "../../utils/axiosClient";

export default function PlayOneOnOne() {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);

    const { navigate } = useGame();

    const { user } = useSelector((state) => state.auth);

    /*
    |--------------------------------------------------------------------------
    | BATTLE LEVEL
    |--------------------------------------------------------------------------
    */

    const currentPlayerLevel = Number(
        user?.battleArenaLevel ??
        user?.battleArena?.level ??
        user?.level ??
        1
    );

    /*
    |--------------------------------------------------------------------------
    | LOAD ACTIVE BATTLE ROOMS
    |--------------------------------------------------------------------------
    */

    const loadActiveRooms = useCallback(async () => {
        try {
            setLoading(true);

            const response = await axiosClient.get(
                "/rooms/getallroom?type=battle"
            );

            if (response.data?.success) {
                setRooms(response.data.data || []);
            } else {
                setRooms([]);
            }
        } catch (error) {
            console.error(
                "Failed downloading operational battle rooms:",
                error
            );

            setRooms([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadActiveRooms();
    }, [loadActiveRooms]);

    /*
    |--------------------------------------------------------------------------
    | START MATCHMAKING
    |--------------------------------------------------------------------------
    |
    | IMPORTANT:
    | We DO NOT select bundle here.
    |
    | Backend matchmaking server will decide:
    |
    | 1. Same-level opponent first
    | 2. If unavailable, nearby level
    | 3. Bundle based on both players' progress
    |
    */

    const handleMatchInitialization = useCallback(
        (roomTarget) => {
            if (!user?._id) {
                console.warn("Cannot start matchmaking without user.");
                return;
            }

            /*
            |--------------------------------------------------------------------------
            | STORE MATCHMAKING DATA
            |--------------------------------------------------------------------------
            */

            useGameStore.getState().setMatchData({
                room: roomTarget,

                roomId: roomTarget?._id,

                userId: user._id,

                userName:
                    user?.username ||
                    user?.name ||
                    "Player",

                level: currentPlayerLevel,
            });

            /*
            |--------------------------------------------------------------------------
            | GO TO MATCHMAKING
            |--------------------------------------------------------------------------
            */

            navigate("MATCHMAKING", "down");
        },
        [
            user,
            currentPlayerLevel,
            navigate,
        ]
    );

    /*
    |--------------------------------------------------------------------------
    | EMPTY STATE
    |--------------------------------------------------------------------------
    */

    if (!loading && rooms.length === 0) {
        return (
            <PageTransition>
                <GameLayout>
                    <div
                        style={{
                            minHeight: "70vh",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "white",
                            textAlign: "center",
                            padding: "40px",
                        }}
                    >
                        <div>
                            <div
                                style={{
                                    fontSize: "52px",
                                    marginBottom: "18px",
                                }}
                            >
                                ⚔️
                            </div>

                            <h2
                                style={{
                                    fontSize: "28px",
                                    fontWeight: 800,
                                    marginBottom: "10px",
                                }}
                            >
                                No Match Rooms Online
                            </h2>

                            <p
                                style={{
                                    color: "#9ca3af",
                                    fontSize: "15px",
                                }}
                            >
                                There are currently no active battle rooms.
                                Please try again later.
                            </p>
                        </div>
                    </div>
                </GameLayout>
            </PageTransition>
        );
    }

    /*
    |--------------------------------------------------------------------------
    | UI
    |--------------------------------------------------------------------------
    */

    return (
        <PageTransition>
            <GameLayout>
                <ThreeDCarouselLayout
                    items={rooms}
                    isLoading={loading}
                    emptyMessage="No Match Rooms Online"
                    renderItem={(room, positionProps, index) => (
                        <UniversalGameCard
                            key={room?._id || room?.name || index}
                            item={room}

                            currentStage={
                                room?.levelRequired ||
                                index + 1
                            }

                            totalStages={rooms.length}

                            mode="battle"

                            playerLevel={currentPlayerLevel}

                            positionProps={positionProps}

                            onSelectCenter={
                                handleMatchInitialization
                            }
                        />
                    )}
                />
            </GameLayout>
        </PageTransition>
    );
}