import { useEffect, useState } from "react";

const messages = [
  { text: "A safe space is a productive space." },
  { text: "No bad touch, no bad talk, only clean code." },
  { text: "True strength lies in protection, not exploitation." },
  { text: "Be a hero, not a predator." },
  { text: "Respect every girl's boundaries." },
  { text: "Your character is tested when no one is watching." },
];

export default function LiveFeed2() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [showReward, setShowReward] = useState(false);

  useEffect(() => {
    let hideTimeout, rewardTimeout, nextTimeout;

    const showNextMessage = () => {
      setVisible(true);
      setShowReward(false);

      // ⏱ show reward after 3 sec
      rewardTimeout = setTimeout(() => setShowReward(true), 3000);

      // ⏱ hide message after 5 sec
      hideTimeout = setTimeout(() => setVisible(false), 5000);

      // ⏱ next message after 5.5 sec
      nextTimeout = setTimeout(() => {
        setIndex((prev) => (prev + 1) % messages.length);
        showNextMessage(); // recursive loop
      }, 5500);
    };

    showNextMessage();

    return () => {
      clearTimeout(hideTimeout);
      clearTimeout(rewardTimeout);
      clearTimeout(nextTimeout);
    };
  }, []);

  const current = messages[index];

  return (
    <div
      style={{
        ...styles.container,
        opacity: visible ? 1 : 0,
        transform: visible ? "translate(-50%, 0)" : "translate(-50%, -100%)",
      }}
    >
      {current.avatar && <img src={current.avatar} alt="" style={styles.avatar} />}

      <span style={styles.textWrapper}>
        <span>{current.text}</span>

        {showReward && (
          <span style={styles.rewardText}>👉 Tap to get reward &gt;&gt;</span>
        )}
      </span>
    </div>
  );
}

const styles = {
  container: {
    position: "absolute",
    top: "0px",
    left: "50%",
    transform: "translate(-50%, -100%)",
    background: "linear-gradient(90deg, #7f00ff, #e100ff)",
    color: "#fff",
    padding: "10px 18px",
    borderRadius: "0 0 14px 14px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    zIndex: 20,
    transition: "all 0.4s ease",
    boxShadow: "0 4px 25px rgba(0,0,0,0.4)",
    borderBottom: "2px solid rgba(255,255,255,0.3)",
    textShadow: "0 1px 3px rgba(0,0,0,0.4)",
    cursor: "pointer",
  },

  textWrapper: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
  },

  rewardText: {
    marginTop: "4px",
    fontSize: "12px",
    color: "#ffd700",
    fontWeight: "bold",
    textAlign: "center",
    width: "100%",
  },

  avatar: {
    width: "28px",
    height: "28px",
    borderRadius: "50%",
    objectFit: "cover",
  },
};