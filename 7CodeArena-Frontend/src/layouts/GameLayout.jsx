import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Smile, Users, Send, ChevronDown } from "lucide-react";
import { useGame } from "../context/GameContext";
import useGuildStore from "../zustandstore/useGuildStore";
import TopBar from "../components/battleArena/TopBar";
import BottomLeftActions from "../components/battleArena/BottomLeftActions";
import { useChatSocket } from "../zustandstore/useChatSocket";

// --- HELPERS ---
const getDayLabel = (dateString) => {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
};

const renderMessageWithMentions = (text, myUsername) => {
  if (!text) return "";
  const parts = text.split(/(@\w+)/g);
  return parts.map((part, i) => {
    if (part === `@${myUsername}`) {
      return <span key={i} style={{ color: '#f9b416', fontWeight: 'bold' }}>{part}</span>;
    } else if (part.startsWith('@')) {
      return <span key={i} style={{ color: '#d4ed91' }}>{part}</span>;
    }
    return part;
  });
};

// --- SUB-COMPONENT: CHAT BUBBLE ---
function ChatBubble({ 
  msg, isMe, onReact, onSendSticker, 
  currentUser, activePopupId, setActivePopupId, onRetry,
  onlineUserIds = [] // Pass this from parent to show online dots
}) {
  // --- ADDED: DATA LOOKUP (Matches MembersView Logic) ---
  const { myGuild: guild } = useGuildStore(); 
  const memberData = guild?.members?.find(m => String(m._id || m.id) === String(msg.senderId));
        const displayUsername = memberData?.username || msg.senderName || "Gladiator";

  const displayLevel = memberData?.level || memberData?.stats?.level || 1;
const getAvatarColor = (name) => {
  const colors = [
    "f44336", "e91e63", "9c27b0", "673ab7", "3f51b5", 
    "2196f3", "03a9f4", "00bcd4", "009688", "4caf50", 
    "8bc34a", "cddc39", "ffeb3b", "ffc107", "ff9800", "ff5722"
  ];
  
  // Simple hash function to pick a color based on the name
  let hash = 0;
  for (let i = 0; i < (name?.length || 0); i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

const getFallbackAvatar = (name) => {
  const bgColor = getAvatarColor(name);
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "G")}&background=${bgColor}&color=fff&bold=true`;
};

const avatarFallback = getFallbackAvatar(displayUsername);

const displayAvatar = isMe 
  ? (currentUser?.avatar?.url || currentUser?.avatar || avatarFallback) 
  : (msg.senderAvatar || avatarFallback);

  const creatorId = guild?.creator?._id || guild?.creator;
  const isLeader = String(creatorId) === String(msg.senderId);
const isOnline = onlineUserIds.some(id => String(id) === String(msg.senderId));

  // --- YOUR UNCHANGED LOGIC ---
  const currentId = msg._id || msg.id;
  const isOpen = activePopupId === currentId;
  const reactions = ["👍", "👎", "❤️", "😂", "😢"];
  const stickers = ["🦁", "🐷", "🐮", "🐔", "🦊"];
  const isMentioned = !isMe && msg.text?.includes(`@${currentUser?.username}`);
  const isSaved = !!msg._id; 
  const isError = msg.status === 'error';
const isSending = isMe && !msg._id && msg.status === 'sending';

  const handleReact = (emoji) => {
    if (!isSaved) return;
    onReact(msg._id, emoji);
    setActivePopupId(null);
  };

  const handleStickerClick = (sticker) => {
    onSendSticker(sticker, 'sticker');
    setActivePopupId(null);
  };

  if (msg.type === 'system' || msg.senderName === "SYSTEM") {
    return (
      <div style={styles.systemContainer}>
        <div style={styles.systemText}>{msg.text}</div>
      </div>
    );
  }

  return (
    <div style={{ ...styles.messageWrapper, alignSelf: isMe ? 'flex-end' : 'flex-start' }}>
      <AnimatePresence>
        {isOpen && isSaved && (
          <motion.div 
            initial={{ scale: 0.8, opacity: 0, y: 10 }} 
            animate={{ scale: 1, opacity: 1, y: 0 }} 
            exit={{ scale: 0.8, opacity: 0, y: 10 }} 
            style={styles.reactionPopup}
          >
            <div style={styles.emojiRow}>
              {reactions.map(e => (
                <button key={e} onClick={(ev) => { ev.stopPropagation(); handleReact(e); }} style={styles.reactionBtn}>{e}</button>
              ))}
            </div>
            <div style={styles.stickerRow}>
              {stickers.map(s => (
                <button key={s} onClick={(ev) => { ev.stopPropagation(); handleStickerClick(s); }} style={styles.stickerBtn}>{s}</button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div 
        style={{ 
          ...styles.chatBubble, 
          display: 'flex', // Added to layout the profile pic next to text
          flexDirection: 'row',
          gap: '10px',
          border: isError ? "2px solid #ff4d4d" : (isMe ? "2px solid #8cc63f" : (isMentioned ? "2px solid #f9b416" : "2px solid #555")),
          background: isMentioned ? "#3d3215" : (isError ? "#2d1a1a" : "#4a4a4e"),
          opacity: isSending ? 0.7 : 1,
          cursor: isSaved ? "pointer" : "default"
        }} 
        onClick={(e) => {
          e.stopPropagation();
          if (isSaved) {
            setActivePopupId(isOpen ? null : currentId);
          }
        }}
      >
        {/* --- ADDED: PROFILE IMAGE & LEVEL (Matches MembersView style) --- */}
        <div style={{ position: 'relative', width: 40, height: 40, flexShrink: 0 }}>
          <img 
            src={displayAvatar} 
            style={{ width: '100%', height: '100%', borderRadius: '6px', objectFit: 'cover' }} 
          />
          <div style={{
            position: 'absolute', bottom: -4, right: -4, background: '#f9b416', 
            color: '#000', fontSize: 10, fontWeight: 'bold', padding: '1px 3px', 
            borderRadius: 4, border: '1px solid #000'
          }}>
            {displayLevel}
          </div>
          {isOnline && (
            <div style={{
              position: 'absolute', top: -2, right: -2, width: 8, height: 8, 
              backgroundColor: '#8cc63f', borderRadius: '50%', border: '1px solid #000'
            }} />
          )}
        </div>

        {/* --- CONTENT AREA --- */}
        <div style={{ flex: 1 }}>
          <div style={styles.bubbleHeader}>
            <span style={styles.playerName}>{displayUsername}</span>
            <span style={{ ...styles.playerRank, color: isLeader ? "#f9b416" : "#8e8e93" }}>
              {isLeader ? "👑 LEADER" : "MEMBER"}
            </span>
          </div>
          
          <div style={styles.msgText}>
            {msg.type === 'sticker' ? 
              <span style={{ fontSize: '40px' }}>{msg.text}</span> : 
              renderMessageWithMentions(msg.text, currentUser?.username)
            }
          </div>

          {/* --- STATUS INDICATORS (Unchanged) --- */}
          {isError && (
            <div onClick={() => onRetry(msg)} style={{ color: '#ff4d4d', fontSize: '10px', marginTop: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
              ⚠️ Failed. Tap to retry.
            </div>
          )}
          
          {isSending && (
            <div style={{ color: '#aaa', fontSize: '9px', marginTop: '5px', fontStyle: 'italic' }}>
              Sending to Arena...
            </div>
          )}
          
          {msg.reactions?.length > 0 && (
            <div style={styles.reactionDisplayBar}>
              {msg.reactions.map((r, i) => (
                <span key={i} title={r.userName} style={{ fontSize: '12px' }}>{r.emoji}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={styles.timeWrapper}>
        <div style={styles.timeLabel}>
          {/* --- ADDED: GREEN ONLINE TEXT --- */}
    {isOnline && (
      <span style={{ color: '#8cc63f', fontWeight: 'bold', marginRight: '6px' }}>
        ● Online
      </span>
    )}
          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
        {isMe && isSaved && <span style={{ color: '#8cc63f', fontSize: '10px', marginLeft: '4px' }}>✓</span>}
      </div>
    </div>
  );
}

// --- MAIN LAYOUT ---
export default function GameLayout({ children }) {
  const { chatOpen, setChatOpen, openOverlay, user } = useGame();
  const { myGuild, fetchMyGuild, loading: guildLoading } = useGuildStore(); 
const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  const [typers, setTypers] = useState([]);
  const [onlineCount, setOnlineCount] = useState(1);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [activePopupId, setActivePopupId] = useState(null); // Track which reaction menu is open
  
  const scrollRef = useRef(null);
  const typingTimeout = useRef(null);

  // 1. Initial Fetch
  useEffect(() => {
    if (user?._id) fetchMyGuild();
  }, [user?._id, fetchMyGuild]);

  // 2. SOCKET CALLBACKS
const onMessageReceived = useCallback((msg) => {
  setMessages(prev => {
    // 1. Try to find if this is a confirmation of a message we just sent (match by temp 'id')
    const existingMsgIndex = prev.findIndex(m => m.id && m.id === msg.id);

    if (existingMsgIndex !== -1) {
      const updatedMessages = [...prev];
      // 2. Overwrite the temp message with the official DB version (which contains the real _id)
      updatedMessages[existingMsgIndex] = { 
        ...updatedMessages[existingMsgIndex], 
        ...msg, 
        status: 'saved' 
      };
      return updatedMessages;
    }

    // 3. If it's a brand new message from someone else, check for duplicates by _id
    const isDuplicate = prev.some(m => m._id === msg._id);
    if (isDuplicate) return prev;

    return [...prev, msg];
  });
}, []);

  const onHistoryReceived = useCallback((history) => {
    setMessages(history.map(m => ({ ...m, id: m._id })));
  }, []);

  // Updated: Replaces old reaction from the same user
  const onReactionReceived = useCallback(({ messageId, emoji, userId, userName }) => {
    setMessages(prev => prev.map(m => {
      if (m.id === messageId || m._id === messageId) {
        const otherReactions = (m.reactions || []).filter(r => r.userId !== userId);
        return { ...m, reactions: [...otherReactions, { emoji, userId, userName }] };
      }
      return m;
    }));
  }, []);

  const onTypingUpdate = useCallback(({ userName, isTyping }) => {
    setTypers(prev => isTyping ? [...new Set([...prev, userName])] : prev.filter(n => n !== userName));
  }, []);

  const { sendMessage, sendReaction, sendTyping } = useChatSocket(
    myGuild?._id || user?.guildId, user, onMessageReceived, onReactionReceived, onHistoryReceived, onTypingUpdate, setOnlineCount, setOnlineUserIds
  );

  // 3. UI Handlers
  const handleSend = () => {
    if (!text.trim()) return;
const myName = user?.username || "Gladiator";
    const currentAvatar = user?.avatar?.url || user?.avatar || getFallbackAvatar(myName) || "/assets/default-gladiator.png"; 
  const currentLevel = level || user?.level || 1;

sendMessage(text, 'text', currentAvatar, currentLevel);

setText("");
    sendTyping(false);
  };

  const scrollToBottom = () => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!showScrollBtn && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, chatOpen, showScrollBtn]);

  return (
    <div style={styles.container} onClick={() => setActivePopupId(null)}>
      <div style={styles.bgImage} />
      <TopBar />
      <div style={styles.content}>{children}</div>
      <BottomLeftActions />

      <AnimatePresence>
        {chatOpen && (
          <motion.div 
            initial={{ x: "-100%" }} 
            animate={{ x: 0 }} 
            exit={{ x: "-100%" }} 
            style={styles.chatSidebar}
            onClick={(e) => e.stopPropagation()} // Stop bubble close when clicking sidebar
          >
            {myGuild ? (
              <div style={styles.guildHeader}>
                <div style={styles.guildLogo}>{myGuild.emblem || "🛡️"}</div>
                <div style={styles.guildInfo}>
                  <div style={styles.guildName}>{myGuild.name}</div>
                  <div style={styles.onlineStatus}><Users size={12} /> {onlineCount} Online</div>
                </div>
              </div>
            ) : (
              <div style={styles.chatHeader}>ARENA CHAT</div>
            )}

            <div 
              style={styles.chatContent} 
              ref={scrollRef} 
              onScroll={(e) => setShowScrollBtn(e.target.scrollHeight - e.target.scrollTop - e.target.clientHeight > 150)}
            >
              {guildLoading ? (
                <div style={styles.systemText}>Syncing...</div>
              ) : myGuild ? (
                messages.map((m, i) => {
                  const showDivider = i === 0 || new Date(m.timestamp).toDateString() !== new Date(messages[i-1].timestamp).toDateString();
                  return (
                    <React.Fragment key={m.id || m._id || i}>
                      {showDivider && (
                        <div style={styles.dateDivider}>
                          <div style={styles.dividerLine} />
                          <span style={styles.dateLabel}>{getDayLabel(m.timestamp)}</span>
                          <div style={styles.dividerLine} />
                        </div>
                      )}
                      <ChatBubble 
                        msg={m} 
                        guild={myGuild}
                        isMe={m.senderId === user?._id} 
                        // String comparison to ensure ID match for Leader badge
                        isLeader={String(m.senderId) === String(myGuild?.creator)} 
                        onReact={sendReaction} 
                        onSendSticker={sendMessage} 
                        currentUser={user}
                        activePopupId={activePopupId}
                        onlineUserIds={onlineUserIds}
                        setActivePopupId={setActivePopupId}
                      />
                    </React.Fragment>
                  );
                })
              ) : (
                <div style={styles.joinCard}>
                  <h4 style={styles.joinTitle}>JOIN A GUILD</h4>
                  <button style={styles.joinSmallBtn} onClick={() => openOverlay("GUILD")}>JOIN</button>
                </div>
              )}
            </div>

            <div style={styles.typingIndicatorArea}>
              {typers.length > 0 && <span style={styles.typingText}>{typers.join(", ")} typing...</span>}
            </div>

            <div style={styles.chatInputBar}>
              <div style={styles.inputWrapper}>
                <input 
                  style={styles.chatInput} 
                  placeholder="Message..." 
                  value={text} 
                  onChange={(e) => { setText(e.target.value); sendTyping(true); }} 
                  onKeyDown={e => e.key === 'Enter' && handleSend()} 
                />
              </div>
              <button style={styles.sendBtn} onClick={handleSend}><Send size={18} color="white" /></button>
            </div>

            <button style={styles.chatCloseBtn} onClick={() => setChatOpen(false)}>
              <div style={styles.leftArrowBox}><ChevronLeft size={20} strokeWidth={4} /></div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div> 
  );
}

const styles = {
  container: { width: "100%", height: "100%", position: "relative", overflow: "hidden", backgroundColor: "#000" },
  bgImage: { position: "absolute", inset: 0, backgroundImage: "url('/arena-overlay.webp')", backgroundSize: "100% 100%", backgroundRepeat: "no-repeat", zIndex: 0 },
  content: { marginTop: "120px", height: "calc(100% - 140px)", position: "relative", zIndex: 5 },
  chatSidebar: { position: "absolute", left: 0, top: 0, bottom: 0, width: "360px", background: "#2d2d30", zIndex: 1500, borderRight: "6px solid #f9b416", display: "flex", flexDirection: "column" },
  guildHeader: { background: "#a67c52", padding: "12px", display: "flex", alignItems: "center", gap: 10, borderBottom: "3px solid #5d3a1a" },
  guildLogo: { background: "#fff", borderRadius: 8, width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  guildInfo: { display: 'flex', flexDirection: 'column' },
  guildName: { color: "white", fontWeight: "bold", fontSize: 14 },
  onlineStatus: { color: "#dfd2a5", fontSize: 11, display: "flex", alignItems: "center", gap: 4 },
  chatContent: { flex: 1, padding: "20px 15px", overflowY: "auto", display: 'flex', flexDirection: 'column', gap: 15 },
  messageWrapper: { position: 'relative', marginBottom: 10, width: '65%', display: 'flex', flexDirection: 'column' },
  chatBubble: { background: "#4a4a4e", borderRadius: 12, padding: "10px", position: "relative", cursor: "pointer", minWidth: '110px' },
  bubbleHeader: { display: "flex", justifyContent: 'space-between', alignItems: "center", gap: 10, marginBottom: 4 },
  playerName: { color: "#d4ed91", fontWeight: "bold", fontSize: 11, textTransform: 'uppercase' },
  playerRank: { fontSize: 10, fontWeight: 'bold' },
  msgText: { color: "#fff", fontSize: 14, wordBreak: 'break-word' },
  timeWrapper: { display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: 2 },
  timeLabel: { fontSize: 10, color: "#8e8e93" },
  reactionPopup: { position: 'absolute', bottom: '110%', left: 0, background: '#1a1a1c', border: '1px solid #f9b416', borderRadius: 12, padding: 8, zIndex: 2000, boxShadow: '0 8px 20px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', gap: 8 },
  emojiRow: { display: 'flex', gap: 6 },
  stickerRow: { display: 'flex', gap: 6, borderTop: '1px solid #333', paddingTop: 8 },
  reactionBtn: { background: 'none', border: 'none', fontSize: 18, cursor: 'pointer' },
  stickerBtn: { background: 'none', border: 'none', fontSize: 24, cursor: 'pointer' },
  reactionDisplayBar: { display: 'flex', gap: 3, marginTop: 6, background: 'rgba(0,0,0,0.3)', padding: '2px 8px', borderRadius: 12, width: 'fit-content' },
  chatInputBar: { background: "#1f2937", padding: "12px", display: "flex", gap: 10, alignItems: "center" },
  inputWrapper: { flex: 1, background: "#000", borderRadius: 20, padding: "6px 16px" },
  chatInput: { background: "#000", border: "none", width: "100%", outline: "none", color: '#fff' },
  sendBtn: { background: "#5cb85c", border: "none", borderRadius: "50%", width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center" },
  chatCloseBtn: { position: "absolute", right: -42, top: "50%", background: "#ffcc00", border: "4px solid #f9b416", borderRadius: "0 20px 20px 0", padding: "14px 10px" },
  leftArrowBox: { background: "#fff", borderRadius: 4, width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f9b416' },
  dateDivider: { display: 'flex', alignItems: 'center', gap: 10, margin: '10px 0' },
  dividerLine: { flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' },
  dateLabel: { fontSize: '10px', color: '#8e8e93' },
  typingIndicatorArea: { padding: '0 15px 5px', minHeight: '18px' },
  typingText: { fontSize: '11px', color: '#8cc63f' },
  systemContainer: { alignSelf: 'center', margin: '10px 0' },
  systemText: { background: 'rgba(0,0,0,0.5)', color: '#dfd2a5', fontSize: 11, padding: '4px 12px', borderRadius: 12 }
};