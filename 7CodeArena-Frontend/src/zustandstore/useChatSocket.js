import { useEffect, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = "http://localhost:3000"; 
const socket = io(SOCKET_URL, { 
  autoConnect: false,
  withCredentials: true 
});

export const useChatSocket = (
  guildId, 
  user, 
  onMessageReceived, 
  onReactionReceived, 
  onHistoryReceived, 
  onTypingUpdate,
  onCountUpdate,
  onOnlineUsersUpdate
) => {
  
  const userRef = useRef(user);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  /**
   * 1. Send Message
   */
  const sendMessage = useCallback((content, type = 'text', senderAvatar, senderLevel) => {
    if (!content.trim() || !guildId || !userRef.current?._id) return;

    const tempId = Date.now();
    const payload = {
      id: tempId, 
      guildId,
      senderName: userRef.current.username || "Recruit",
      senderId: userRef.current._id,
      senderAvatar: senderAvatar, // <--- ADDED
    senderLevel: senderLevel,
      text: content,
      type: type,
      timestamp: new Date().toISOString(),
      reactions: [],
      status: 'sending' 
    };

    onMessageReceived(payload);

    socket.emit("send_message", payload, (response) => {
      if (response.status === "ok") {
        onMessageReceived({ 
          ...payload, 
          _id: response.dbId, 
          status: 'saved' 
        });
      } else {
        onMessageReceived({ 
      ...payload, 
      status: 'error' 
    });
        console.error("Message failed:", response.message);
      }
    });
  }, [guildId, onMessageReceived]);

  /**
   * 2. Typing Indicators
   */
  const sendTyping = useCallback((isTyping) => {
    if (!guildId || !userRef.current) return;
    socket.emit(isTyping ? "typing_start" : "typing_stop", { 
      guildId, 
      userName: userRef.current.username 
    });
  }, [guildId]);

  /**
   * 3. Reactions (Updated for Unique Reaction logic)
   */
  const sendReaction = useCallback((messageId, emoji) => {
    if (!guildId || !userRef.current) return;
    
    const payload = { 
      messageId, 
      emoji, 
      guildId, 
      userId: userRef.current._id,
      userName: userRef.current.username // Added so backend can store who reacted
    };

    // Optimistically update local UI:
    onReactionReceived(payload);
    
    // Notify server
    socket.emit("send_reaction", payload);
  }, [guildId, onReactionReceived]);

  /**
   * 4. Lifecycle & Listeners
   */
  useEffect(() => {
    if (!guildId || !userRef.current?._id) return;

    if (!socket.connected) {
      socket.connect();
    }

    // FIX: Passing userId here solves the "0 Online" issue
    socket.emit("join_arena", { 
      guildId, 
      userName: userRef.current.username,
      userId: userRef.current._id  // <--- CRITICAL FIX
    });

    socket.on("chat_history", onHistoryReceived);
    socket.on("receive_message", onMessageReceived);
    socket.on("receive_reaction", onReactionReceived);
    socket.on("user_typing", onTypingUpdate);
    socket.on("guild_online_count", (data) => {
      if (onCountUpdate) onCountUpdate(data.count);
    });
    socket.on("guild_online_list", (data) => {
      if (onOnlineUsersUpdate) onOnlineUsersUpdate(data.userIds);
    });

    return () => {
      socket.off("chat_history");
      socket.off("receive_message");
      socket.off("receive_reaction");
      socket.off("user_typing");
      socket.off("guild_online_count");
      socket.off("guild_online_list");
    };
  }, [guildId, userRef.current?._id, onMessageReceived, onReactionReceived, onHistoryReceived, onTypingUpdate,onOnlineUsersUpdate, onCountUpdate]);

  return { sendMessage, sendReaction, sendTyping };
};