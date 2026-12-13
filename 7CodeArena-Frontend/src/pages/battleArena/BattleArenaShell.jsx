import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence } from "framer-motion";
import socket from "../../utils/socket";
import { useGame } from "../../context/GameContext";
import { createGameSession } from "../../authSlice";
import useGameStore from "../../zustandstore/useGameStore";

// Header / Footer
import Header2 from "../../components/learningGround/Header";
import Footer2 from "../../components/learningGround/Footer";

// Game pages
import GameLandingPage from "./LandingPage";
import GameLoadingScreen from "./LoadingScreen";
import Dashboard from "./Dashboard";
import PlayOneOnOne from "./PlayOneOnOne";
import PlayTournament from "./TournamentLobby";
import PlayEvent from "./EventArena";
import PlayPersonality from "./AvatarArena";
import PlayPuzzle from "./PuzzleArena";
import PlayWebDev from "./WebDevArena";

// Game components
import GameProfile from "../../components/battleArena/UserProfile";
import Leaderboard from "../../components/battleArena/Leaderboard";
import MatchMaking from "../../components/battleArena/MatchMaking";
import BattleArena from "../../components/battleArena/BattleArena";
import SettingsPanel from "../../components/battleArena/SettingsPanel";
import FriendsPanel from "../../components/battleArena/FriendsPanel";
import AchievementsOverlay from "../../components/battleArena/Achievements";
import CoinShop from "../../components/battleArena/CoinShop";
import VoucherShop from "../../components/battleArena/VoucherShop";
import BundleShop from "../../components/battleArena/BundleShop";
import ShopHome from "../../components/battleArena/ShopHome";
import Guild from "../../components/battleArena/Guild";
import FreeReward from "../../components/battleArena/FreeReward";
import HourlyBonusSuccess from "../../components/battleArena/HourlyBonusSuccess";
import Minigame from "../../components/battleArena/Minigame";

// IMPORTANT:
import Spin from "../../components/battleArena/Spin";

// Local components
import AdSlot from "../../components/battleArena/AdSlot";
import { Screen, Overlay } from "../../components/battleArena/GameAnimations";

// ============================================================
// THEME HOOK
// ============================================================
const useTheme = () => {
  const checkTheme = () => {
    if (typeof window !== "undefined") {
      return (
        localStorage.getItem("login-theme") === "dark" ||
        document.documentElement.dataset.theme === "dark" ||
        document.documentElement.classList.contains("dark")
      );
    }
    return false;
  };

  const [isDark, setIsDark] = useState(checkTheme);

  useEffect(() => {
    setIsDark(checkTheme());

    const observer = new MutationObserver(() => {
      setIsDark(checkTheme());
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });

    const handleStorage = () => setIsDark(checkTheme());
    window.addEventListener("storage", handleStorage);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return isDark;
};

export default function BattleArenaShell() {
  const { screen, navigate, overlay, closeOverlay } = useGame();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const fetchUserData = useGameStore((state) => state.fetchUserData);

  const [isFocusMode, setIsFocusMode] = useState(false);
  const [transitionStage, setTransitionStage] = useState("IDLE");
  const [sessionCode, setSessionCode] = useState(null);
  const [assetsLoaded, setAssetsLoaded] = useState(false);
  const [socketConnected, setSocketConnected] = useState(socket.connected);

  const sessionCreatedRef = useRef(false);
  const isDark = useTheme(); // Use the robust theme hook

  /* =====================================================
     PRELOAD GAME ASSETS
  ====================================================== */
  useEffect(() => {
    const img = new Image();
    img.src = "/arena-overlay2.webp";
    img.onload = () => {
      setAssetsLoaded(true);
    };
  }, []);

  /* =====================================================
     SOCKET CONNECTION
  ====================================================== */
  useEffect(() => {
    const handleConnect = () => {
      setSocketConnected(true);
    };
    socket.on("connect", handleConnect);
    if (socket.connected) {
      setSocketConnected(true);
    }
    return () => {
      socket.off("connect", handleConnect);
    };
  }, []);

  /* =====================================================
     INITIALIZE GAME SESSION
  ====================================================== */
  useEffect(() => {
    const initSession = async () => {
      if (!isAuthenticated || !user?._id || sessionCreatedRef.current) {
        return;
      }
      sessionCreatedRef.current = true;
      navigate("LOADINGPAGE", "up");
      setTransitionStage("LOADING");

      try {
        const code = await dispatch(createGameSession()).unwrap();
        setSessionCode(code);
        window.history.replaceState(null, "", `/game?code=${code}`);
        await fetchUserData();
        setTransitionStage("CONNECTING");

        if (!socket.connected) {
          socket.connect();
        }

        socket.once("connect", () => {
          socket.emit("join_arena", {
            arenaRoomId: "arena-global",
            guildId: user.guildId,
            userId: user._id,
            userName: user.username,
            sessionCode: user.currentSession,
          });
        });
      } catch (err) {
        console.error("Session init failed", err);
        sessionCreatedRef.current = false;
        setTransitionStage("IDLE");
        navigate("LANDINGPAGE", "down");
      }
    };
    initSession();
  }, [isAuthenticated, user?._id, dispatch, fetchUserData, navigate]);

  /* =====================================================
     HANDLE LOGOUT
  ====================================================== */
  useEffect(() => {
    if (!isAuthenticated && screen !== "LANDINGPAGE") {
      setSessionCode(null);
      closeOverlay();
      setTransitionStage("IDLE");
      window.history.replaceState(null, "", `/game`);
      navigate("LANDINGPAGE", "down");
    }
  }, [isAuthenticated, screen, navigate, closeOverlay]);

  /* =====================================================
     PERSISTENCE CHECK ON REFRESH
  ====================================================== */
  useEffect(() => {
    if (!isAuthenticated) return;
    const loadUserData = async () => {
      try {
        await useGameStore.getState().fetchUserData();
      } catch (err) {
        if (err.response?.status === 401) {
          console.log("User not authenticated on refresh");
        } else {
          console.error("Stats fetch error", err);
        }
      }
    };
    loadUserData();
  }, [isAuthenticated]);

  /* =====================================================
     RENDER
  ====================================================== */
  return (
    <div
      style={{
        ...styles.app,
        // Adapt main wrapper background based on theme and focus mode
        backgroundColor: isFocusMode ? "#000" : isDark ? "#0B1120" : "#F8FAFC",
        color: isDark ? "#fff" : "#1e293b",
      }}
    >
      {/* =================================================
          HEADER
      ================================================== */}
      {!isFocusMode && <Header2 transitionStage={transitionStage} />}

      <main
        style={{
          ...styles.main,
          marginTop: isFocusMode ? 0 : 14,
          marginBottom: isFocusMode ? 0 : 120,
        }}
      >
        {/* =================================================
            DESKTOP GAME + ADS LAYOUT
        ================================================== */}
        <div
          style={{
            ...styles.arenaLayout,
            gridTemplateColumns: isFocusMode ? "980px" : "180px 980px 180px",
          }}
        >
          {/* =================================================
              LEFT AD
          ================================================= */}
          {!isFocusMode && (
            <div style={styles.sideAdWrapper}>
              <AdSlot position="left" />
            </div>
          )}

          {/* =================================================
              GAME
          ================================================= */}
          <div
            style={{
              ...styles.gameColumn,
              gridColumn: isFocusMode ? "1" : "2",
            }}
          >
            <div
              style={{
                ...styles.gameBox,
                border: isFocusMode ? "1px solid #333" : "none",
                boxShadow: isFocusMode
                  ? "0 0 50px rgba(0,0,0,0.8)"
                  : isDark
                    ? "0 10px 30px rgba(0,0,0,0.5)"
                    : "0 10px 30px rgba(0,0,0,0.1)",
                width: "980px",
                height: "600px",
              }}
            >
              {/* =================================================
                  GAME SCREENS
              ================================================== */}
              <AnimatePresence mode="wait">
                <div>
                  {transitionStage === "LOADING" || transitionStage === "CONNECTING" ? (
                    <Screen key="loader">
                      <GameLoadingScreen
                        assetsLoaded={assetsLoaded}
                        socketConnected={socketConnected}
                        onFinish={() => {
                          setTransitionStage("COMPLETE");
                          navigate("DASHBOARD", "up");
                        }}
                      />
                    </Screen>
                  ) : (
                    <>
                      {screen === "LANDINGPAGE" && (
                        <Screen key="lg">
                          <GameLandingPage />
                        </Screen>
                      )}
                      {screen === "LOADINGPAGE" && (
                        <Screen key="lp">
                          <GameLoadingScreen />
                        </Screen>
                      )}
                      {screen === "DASHBOARD" && (
                        <Screen key="db">
                          <Dashboard />
                        </Screen>
                      )}
                      {screen === "PLAY_1V1" && (
                        <Screen key="p1">
                          <PlayOneOnOne />
                        </Screen>
                      )}
                      {screen === "PLAY_TOURNAMENT" && (
                        <Screen key="tournament">
                          <PlayTournament />
                        </Screen>
                      )}
                      {screen === "PLAY_EVENT" && (
                        <Screen key="event">
                          <PlayEvent />
                        </Screen>
                      )}
                      {screen === "PLAY_PERSONALITY" && (
                        <Screen key="personality">
                          <PlayPersonality />
                        </Screen>
                      )}
                      {screen === "PLAY_WEBDEV" && (
                        <Screen key="webdev">
                          <PlayWebDev />
                        </Screen>
                      )}
                      {screen === "PLAY_PUZZLE" && (
                        <Screen key="puzzle">
                          <PlayPuzzle />
                        </Screen>
                      )}
                      {screen === "SPIN" && (
                        <Screen key="sp">
                          <Spin />
                        </Screen>
                      )}
                      {screen === "MATCHMAKING" && (
                        <Screen key="mm">
                          <MatchMaking />
                        </Screen>
                      )}
                      {screen === "BATTLEARENA" && (
                        <Screen key="battle">
                          <BattleArena />
                        </Screen>
                      )}
                    </>
                  )}
                </div>
              </AnimatePresence>

              {/* =================================================
                  OVERLAYS
              ================================================== */}
              <AnimatePresence>
                {overlay === "PROFILE" && (
                  <Overlay key="prof">
                    <GameProfile />
                  </Overlay>
                )}
                {overlay === "FREEREWARD" && (
                  <Overlay key="fr">
                    <FreeReward />
                  </Overlay>
                )}
                {overlay === "HOURLY_BONUS" && (
                  <Overlay key="hb">
                    <HourlyBonusSuccess />
                  </Overlay>
                )}
                {overlay === "GUILD" && (
                  <Overlay key="gi">
                    <Guild />
                  </Overlay>
                )}
                {overlay === "LEADERBOARD" && (
                  <Overlay key="lb">
                    <Leaderboard />
                  </Overlay>
                )}
                {overlay === "SHOP" && (
                  <Overlay key="sh">
                    <ShopHome />
                  </Overlay>
                )}
                {overlay === "COIN" && (
                  <Overlay key="cn">
                    <CoinShop />
                  </Overlay>
                )}
                {overlay === "BUNDLE" && (
                  <Overlay key="bn">
                    <BundleShop />
                  </Overlay>
                )}
                {overlay === "VOUCHER" && (
                  <Overlay key="vo">
                    <VoucherShop />
                  </Overlay>
                )}
                {overlay === "MINIGAME" && (
                  <Overlay key="mg">
                    <Minigame />
                  </Overlay>
                )}
                {overlay === "SETTINGS" && (
                  <Overlay key="st">
                    <SettingsPanel />
                  </Overlay>
                )}
                {overlay === "FRIENDS" && (
                  <Overlay key="fd">
                    <FriendsPanel />
                  </Overlay>
                )}
                {overlay === "ACHIEVEMENTS" && (
                  <Overlay key="ac">
                    <AchievementsOverlay />
                  </Overlay>
                )}
              </AnimatePresence>
            </div>

            {/* =================================================
                FOCUS MODE TOGGLE
            ================================================== */}
            <div style={styles.focusToggleContainer}>
              <span
                style={{
                  fontSize: 12,
                  color: isDark ? "#aaa" : "#64748b",
                  fontWeight: "500",
                }}
              >
                Play Focus Mode
              </span>
              <button
                onClick={() => setIsFocusMode((prev) => !prev)}
                style={{
                  ...styles.toggleBtn,
                  backgroundColor: isFocusMode ? "#007bff" : isDark ? "#334155" : "#94a3b8",
                }}
              >
                {isFocusMode ? "ON" : "OFF"}
              </button>
            </div>
          </div>

          {/* =================================================
              RIGHT AD
          ================================================== */}
          {!isFocusMode && (
            <div style={styles.sideAdWrapper}>
              <AdSlot position="right" />
            </div>
          )}
        </div>
      </main>

      {/* =================================================
          FOOTER
      ================================================== */}
      {!isFocusMode && <Footer2 />}
    </div>
  );
}

/* =========================================================
   STYLES
========================================================= */
const styles = {
  app: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    transition: "background-color 0.3s ease, color 0.3s ease",
  },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    position: "relative",
    transition: "margin 0.3s ease",
    width: "100%",
  },
  arenaLayout: {
    width: "100%",
    display: "grid",
    justifyContent: "center",
    alignItems: "center",
    columnGap: "24px",
    position: "relative",
  },
  gameColumn: {
    width: "980px",
    height: "600px",
    position: "relative",
  },
  gameBox: {
    position: "relative",
    backgroundColor: "#1a1a1a", // Inner game box always stays dark to match game screens
    borderRadius: "12px",
    overflow: "hidden",
    transition: "all 0.3s ease",
  },
  sideAdWrapper: {
    width: "180px",
    height: "600px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  focusToggleContainer: {
    position: "absolute",
    bottom: "-40px",
    right: "0",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  toggleBtn: {
    padding: "4px 12px",
    border: "none",
    borderRadius: "4px",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: "12px",
    transition: "background-color 0.2s",
  },
};