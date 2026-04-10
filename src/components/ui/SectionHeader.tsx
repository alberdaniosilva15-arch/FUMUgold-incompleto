import React from "react";
import { G } from "../../constants";

export const SectionHeader = ({
  title,
  action,
  actionLabel,
}: {
  title: any;
  action?: any;
  actionLabel?: any;
}) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      fontFamily: "Cinzel",
      fontSize: 10,
      color: G.gold,
      letterSpacing: 2.5,
      marginBottom: 12,
      paddingBottom: 8,
      position: "relative",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div
        style={{
          width: 6,
          height: 6,
          borderRadius: 1,
          background: G.gold,
          boxShadow: `0 0 8px ${G.gold}`,
          transform: "rotate(45deg)",
        }}
      />
      <span style={{ textShadow: `0 0 12px ${G.gold}44` }}>{title}</span>
    </div>
    {action && (
      <button
        onClick={action}
        style={{
          fontFamily: "Orbitron",
          fontSize: 7,
          padding: "5px 12px",
          background: `linear-gradient(135deg,${G.gold}18,${G.gold}08)`,
          border: `1px solid ${G.gold}55`,
          color: G.gold,
          borderRadius: 2,
          letterSpacing: 1,
          transition: "all 0.2s",
          cursor: "pointer",
        }}
      >
        + {actionLabel}
      </button>
    )}
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 1,
        background: `linear-gradient(90deg,${G.gold}66,${G.gold}22,transparent)`,
      }}
    />
  </div>
);
