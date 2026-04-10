import React from "react";
import { G } from "../../constants";

export const Badge = ({ text, col = G.gold, small = false, pulse = false }: any) => (
  <span
    style={{
      fontFamily: "Orbitron",
      fontSize: small ? 6 : 7,
      padding: small ? "2px 5px" : "3px 7px",
      background: `${col}14`,
      border: `1px solid ${col}44`,
      borderRadius: 2,
      color: col,
      letterSpacing: 1,
      whiteSpace: "nowrap",
      display: "inline-flex",
      alignItems: "center",
      gap: 4,
      boxShadow: `0 0 8px ${col}18`,
    }}
  >
    {pulse && (
      <span
        style={{
          width: 4,
          height: 4,
          borderRadius: "50%",
          background: col,
          boxShadow: `0 0 4px ${col}`,
          display: "inline-block",
          animation: "blink 1.5s ease-in-out infinite",
        }}
      />
    )}
    {text}
  </span>
);
