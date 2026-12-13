export default function AdSlot({ position }) {
  return (
    <div
      style={{
        ...styles.adSlot,

        /*
         * Future mein Google AdSense ka actual
         * <ins> yahin aayega.
         */

        minHeight: "600px",
      }}
    >
      {/* =========================================
          ADSENSE WILL BE ADDED AFTER APPROVAL
      ========================================== */}

      <div style={styles.adPlaceholder}>
        <span style={styles.adLabel}>
          Advertisement
        </span>

        <span style={styles.adPosition}>
          {position === "left"
            ? "Left Ad"
            : "Right Ad"}
        </span>
      </div>
    </div>
  );
}

const styles = {
  adSlot: {
    width: "180px",
    height: "600px",

    display: "flex",
    alignItems: "center",
    justifyContent: "center",

    overflow: "hidden",
  },

  adPlaceholder: {
    width: "160px",
    height: "600px",

    border: "1px dashed rgba(255,255,255,0.12)",
    borderRadius: "6px",

    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",

    gap: "6px",

    background:
      "rgba(255,255,255,0.015)",
  },

  adLabel: {
    fontSize: "10px",
    color: "#666",
    textTransform: "uppercase",
    letterSpacing: "0.8px",
  },

  adPosition: {
    fontSize: "9px",
    color: "#444",
  },
};