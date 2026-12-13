import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import GameLayout from "../../layouts/GameLayout";
import PageTransition from "../../components/battleArena/PageTransition";
import ThreeDCarouselLayout from "../../components/battleArena/ThreeDCarouselLayout";
import { UniversalGameCard } from "../../components/battleArena/UniversalGameCard";
import { useGame } from "../../context/GameContext";
import useGameStore from "../../zustandstore/useGameStore";
import axiosClient from "../../utils/axiosClient";

export default function WebDevArena() {
  const [rooms, setRooms] = useState(null);
  const [loading, setLoading] = useState(true);
  const { navigate } = useGame();
  
  const { user } = useSelector((state) => state.auth);
  const currentPlayerLevel = user?.level || 1;

  useEffect(() => {
    async function loadActiveRooms() {
      try {
        const response = await axiosClient.get("/rooms/getallroom?type=webDevelopment");
        if (response.data?.success) {
          setRooms(response.data.data || []);
        }
      } catch (error) {
        console.error("Failed downloading operational web development rooms:", error);
      } finally {
        setLoading(false);
      }
    }
    loadActiveRooms();
  }, []);

  const handleMatchInitialization = (roomTarget) => {
    if (!user?._id) return;
    
    useGameStore.getState().setMatchData({
      room: roomTarget,
      userId: user._id,
      userName: user.username,
    });
    
    navigate("MATCHMAKING", "down");
  };

  return (
    <PageTransition>
      <GameLayout>
        <ThreeDCarouselLayout
          items={rooms}
          isLoading={loading}
          emptyMessage="No Build Sandboxes Live"
          renderItem={(room, positionProps) => (
            <UniversalGameCard
              key={room._id || room.name}
              item={room}
              mode="webDevelopment"
              playerLevel={currentPlayerLevel}
              positionProps={positionProps}
              onSelectCenter={handleMatchInitialization}
            />
          )}
        />
      </GameLayout>
    </PageTransition>
  );
}