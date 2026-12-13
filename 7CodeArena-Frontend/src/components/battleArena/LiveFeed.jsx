import { useEffect, useState } from "react";

const messages = [
  { text: "Saket just won a tournament!", avatar: "/avatars/saket.png" },
  { text: "Suraj found a guild!", avatar: "/avatars/suraj.png" },
  { text: `Players online right now: ${Math.floor(8000 + Math.random() * 2000)}` },
  { text: "Ankit reached Diamond rank!", avatar: "/avatars/ankit.png" },
];

export default function LiveFeed() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let hideTimeout, nextTimeout;

    const showNextMessage = () => {
      // Show message
      setVisible(true);

      // Hide after 3.5 sec
      hideTimeout = setTimeout(() => setVisible(false), 3500);

      // Move to next message after 4 sec
      nextTimeout = setTimeout(() => {
        setIndex((prev) => (prev + 1) % messages.length);
        showNextMessage(); // recursively call to loop
      }, 4000);
    };

    showNextMessage();

    return () => {
      clearTimeout(hideTimeout);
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
      {current.avatar && (
        <img src={current.avatar} alt="" style={styles.avatar} />
      )}
      <span>{current.text}</span>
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
  },
  avatar: {
    width: "28px",
    height: "28px",
    borderRadius: "50%",
    objectFit: "cover",
  },
};