import {
  LayoutTemplate,
  Trophy,
  ShoppingCart,
  DollarSign,
  Coins,
  Plus,
  ChevronDown,
  Loader2 // Added for loading state
} from "lucide-react";
import { useState, useEffect } from "react"; // Added useEffect
import { useSelector } from "react-redux"; 
import { useGame } from "../../context/GameContext";
import useGameStore from "../../zustandstore/useGameStore"; 
import LiveFeed from "./LiveFeed";

import LevelUpModal from "./LevelUpModal";

const VoucherCarousel = () => {
  const vouchers = [
    '/blueVoucher2.webp',
    '/redVoucher2.webp',
    '/greenVoucher2.webp',
    '/cosmicVoucher2.webp'
  ];
  
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % vouchers.length);
    }, 4000); // Change every 4 seconds
    return () => clearInterval(interval);
  }, [vouchers.length]);

  return (
    <div className="relative h-18 w-18 overflow-hidden">
      {vouchers.map((src, i) => (
        <img
          key={src}
          src={src}
          alt="Voucher"
          className={`absolute inset-0 w-18 h-18 object-contain transition-all duration-700 ease-in-out ${
            i === index 
              ? "translate-y-0 opacity-100" 
              : "translate-y-full opacity-0"
          }`}
        />
      ))}
    </div>
  );
};

const AssetCarousel = ({ items }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [items.length]);

  return (
    <div className="relative h-18 w-18 overflow-hidden">
      {items.map((src, i) => (
        <img
          key={src}
          src={src}
          alt="Asset"
          className={`absolute inset-0 w-18 h-18 object-contain transition-all duration-700 ease-in-out ${
            i === index 
              ? "translate-y-0 opacity-100" 
              : "translate-y-full opacity-0"
          }`}
        />
      ))}
    </div>
  );
};

const assetGroup = [
  '/power-Ups/power-Ups.png', 
  '/tickets/eventTicket.png'
];

export default function TopBar() {
  const { openOverlay } = useGame();
  const [loading, setLoading] = useState(true); // Track backend sync
  
  // 1. Static User Info (Redux)
  const { user } = useSelector((state) => state.auth);


  // 2. Dynamic Game Stats (Zustand)
const cash = useGameStore((state) => state.cash);
const coins = useGameStore((state) => state.coins);
const level = useGameStore((state) => state.level);
const experience = useGameStore((state) => state.experience);
const xpToNextLevel = useGameStore((state) => state.xpToNextLevel);
const fetchUserData = useGameStore((state) => state.fetchUserData);

const [sparkle, setSparkle] = useState(false);

useEffect(() => {
  const interval = setInterval(() => {
    setSparkle(true);
    // 1 second ke baad sparkle effect hata denge taaki wo dobara 5 sec baad trigger ho sake
    setTimeout(() => setSparkle(false), 1000);
  }, 5000);

  return () => clearInterval(interval);
}, []);

  // 3. Sync with Backend on Mount
useEffect(() => {
  if (!user) return;

  const loadData = async () => {
    try {
      setLoading(true);
      await fetchUserData();
    } catch (error) {
      console.error("Failed to sync game data:", error);
    } finally {
      setLoading(false);
    }
  };

  loadData();
}, [user]); 

  // Safety check for progress percentage
 const progressPercent = useGameStore((state) =>
  state.xpToNextLevel > 0
    ? Math.min((state.experience / state.xpToNextLevel) * 100, 100)
    : 0
);

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        width: "100%",
        display: "flex",
        background: "transparent", 
        overflow: "hidden",
        flexWrap: "nowrap",
        zIndex: 0,
        borderBottom: "1px solid rgba(0, 0, 0, 0.66)"
      }}
    >
                  <LiveFeed />
      
      {/* Listens for level changes and pops up */}

      {/* PROFILE SECTION WITH INTEGRATED EXPERIENCE BAR */}
      <TopIcon
        profile
        onClick={() => openOverlay("PROFILE")}
        icon={
          <img 
            key={user?.avatar?.url}
            src={user?.avatar?.url || "https://via.placeholder.com/60"} 
            alt="avatar"
            style={{
              width: 55,
              height: 55,
              background: "#1a1a1a",
              borderRadius: 12,
              objectFit: "cover",
              border: "2px solid #333"
            }}
          />
        }
        label={
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 120 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {user?.username || "Guest"}
                </span>
                <span style={{ fontSize: 9, background: '#facc15', color: '#000', padding: '1px 4px', borderRadius: 4, fontWeight: 900 }}>
                    L{level}
                </span>
            </div>
            
            {/* THE XP PIPE (PROGRESS BAR) */}
            <div style={{ position: 'relative' }}>
                <div style={{ 
                    width: '100%', 
                    height: 8, 
                    background: "#000", 
                    borderRadius: 10, 
                    border: '1px solid #444',
                    overflow: 'hidden'
                }}>
                    <div style={{ 
                        width: `${progressPercent}%`, 
                        height: '100%', 
                        background: 'linear-gradient(90deg, #00b8a3, #00ffcc)',
                        boxShadow: '0 0 8px rgba(0, 255, 204, 0.4)',
                        transition: 'width 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275)' 
                    }} />
                </div>
                <div style={{ fontSize: 8, color: '#888', textAlign: 'right', marginTop: 2, fontWeight: 600 }}>
                    {experience}/{xpToNextLevel} XP
                </div>
            </div>
          </div>
        }
        badge="2"
      />

      <TopIcon icon={<LayoutTemplate size={24} color="#facc15" />} label="Guild" onClick={() => openOverlay("GUILD")} />

      <TopIcon
        icon={<Trophy size={24} color="#facc15" />}
        label="Leagues"
        onClick={() => openOverlay("LEADERBOARD")}
      />

      <TopIcon icon={<ShoppingCart size={24} color="#facc15" />} label="Shop" onClick={() => openOverlay("SHOP")}/>
      


<TopIcon 
  icon={
    <div className="flex flex-col items-center w-full min-w-[64px]"> 
      {/* Top Section: Loading/Carousel + Number */}
      <div className="flex items-center gap-2 p-2 justify-center w-full">
        {loading ? (
          <Loader2 size={20} className="animate-spin" /> 
        ) : (
          <AssetCarousel items={assetGroup} />
        )}
        <span className="font-bold text-white leading-none">2</span>
      </div>

      {/* Bottom Section: Light green full-width double arrow bar */}
     <div className="w-full bg-gradient-to-r from-green-400 via-green-300 to-green-400 mb-2 flex flex-col justify-center items-center rounded-b">
  <ChevronDown size={10} className="text-white stroke-[5]" />
  <ChevronDown size={10} className="text-white stroke-[5] -mt-1.5" />
</div>
    </div>
  } 
  plus 
  onClick={() => openOverlay("ASSET")}
/>


      {/* CASH & COINS */}
     <TopIcon 
  icon={
    <div className="flex flex-col items-center w-full min-w-[64px]"> 
      {/* Top Section: Carousel + Number */}
      <div className="flex items-center gap-2 p-2 justify-center w-full">
        {loading ? (
          <Loader2 size={20} className="animate-spin" /> 
        ) : (
          <VoucherCarousel />
        )}
        <span className="font-bold text-white leading-none">5</span>
      </div>

      {/* Bottom Section: Light green gradient with vertical double arrows */}
      <div className="w-full bg-gradient-to-r from-green-400 via-green-300 to-green-400 mb-2 flex flex-col justify-center items-center rounded-b">
        <ChevronDown size={10} className="text-white stroke-[5]" />
        <ChevronDown size={10} className="text-white stroke-[5] -mt-1.5" />
      </div>
    </div>
  } 
  plus 
  onClick={() => openOverlay("VOUCHER")}
/>
     
     
      <TopIcon 
  icon={
    loading ? (
      <Loader2 size={20} className="animate-spin" />
    ) : (
      <div className="relative flex flex-col items-center"> 
        {/* Background Yellow Sparkle / Glow Effect (Har 5 second me trigger hoga) */}
        <div 
          className={`absolute inset-0 m-auto w-12 h-12 bg-yellow-400 rounded-full blur-md pointer-events-none transition-all duration-700 ${
            sparkle ? "opacity-90 scale-125" : "opacity-0 scale-75"
          }`} 
        />

        <img 
          src="/coin/coin.svg" 
          alt="Coins" 
          className="relative z-10 w-15 h-11 object-contain"  
        />
        <span className="relative z-10 font-bold text-white text-s">
          {coins.toLocaleString()}
        </span>
      </div>
    )
  } 
  label="" 
  plus 
  onClick={() => openOverlay("COIN")} 
/>


    </div>
    
  );
}

/* ---------------- REUSABLE ICON BUTTON ---------------- */

function TopIcon({ icon, label, plus, badge, profile, onClick }) {
  const [hover, setHover] = useState(false);

  return (
   <button
  onClick={onClick}
  onMouseEnter={() => setHover(true)}
  onMouseLeave={() => setHover(false)}
  style={{
    flex: profile ? "0 0 235px" : "1 1 0",
    minWidth: profile ? 225 : 0,
    height: 85,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "transparent",
    borderRight: "1px solid black",
    color: "white",
    cursor: "pointer",
    position: "relative",
    flexShrink: 0
  }}
>
  {/* CONTENT WRAPPER */}
  <div
    style={{
      display: "flex",
      flexDirection: profile ? "row" : "column",
      alignItems: "center",
      justifyContent: "center",
      gap: profile ? 12 : 6,
      padding: profile ? "0 15px" : "5px",
      transition: "transform 0.2s ease, opacity 0.2s ease",
      transform: hover ? "scale(1.15)" : "scale(1)",
      opacity: hover ? 1 : 0.9
    }}
  >
    <div>{icon}</div>

    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: profile ? "flex-start" : "center",
        gap: 2
      }}
    >
      {typeof label === "string" ? (
        <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.3px" }}>
          {label}
        </span>
      ) : (
        label
      )}
    </div>
  </div>

  {plus && (
    <div
      style={{
        position: "absolute",
        bottom: 6,
        right: 6,
        background: "#22c55e",
        borderRadius: "50%",
        padding: 1,
        boxShadow: "0 0 5px rgba(34, 197, 94, 0.5)"
      }}
    >
      <Plus size={10} style={{ color: "white" }} strokeWidth={4} />
    </div>
  )}

  {badge && (
    <span
      style={{
        position: "absolute",
        top: -4,
        right: -4,
        fontSize: 9,
        background: "#ef4444",
        color: "#fff",
        borderRadius: 8,
        minWidth: 16,
        height: 16,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 900,
        border: "2px solid #000"
      }}
    >
      {badge}
    </span>
  )}
</button>
  );
}