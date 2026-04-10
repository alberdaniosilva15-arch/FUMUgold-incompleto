import React from "react";

export const Dot = ({ col, pulse = false }: any) => (
  <div
    style={{
      width: 7,
      height: 7,
      borderRadius: "50%",
      background: col,
      flexShrink: 0,
      boxShadow: `0 0 6px ${col}`,
      animation: pulse ? "blink 2s ease-in-out infinite" : undefined,
    }}
  />
);
