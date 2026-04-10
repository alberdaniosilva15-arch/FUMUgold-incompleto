import React from "react";
import { G } from "../../constants";

interface GSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
  error?: string;
}

export const GSelect: React.FC<GSelectProps> = ({
  label,
  options,
  error,
  style,
  ...props
}) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, width: "100%" }}>
      {label && (
        <label
          style={{
            fontFamily: "Orbitron",
            fontSize: 9,
            color: G.goldL,
            letterSpacing: 1,
            fontWeight: 600,
            textTransform: "uppercase",
          }}
        >
          {label}
        </label>
      )}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          background: "rgba(6,4,0,0.6)",
          border: `1px solid ${error ? G.red : G.border}`,
          borderRadius: 2,
          padding: "0 10px",
          transition: "border-color 0.2s ease",
        }}
      >
        <select
          style={{
            flex: 1,
            height: 36,
            background: "transparent",
            border: "none",
            outline: "none",
            color: G.text,
            fontFamily: "Rajdhani",
            fontSize: 14,
            fontWeight: 500,
            width: "100%",
            appearance: "none",
            cursor: "pointer",
            ...style,
          }}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} style={{ background: G.bg, color: G.text }}>
              {opt.label}
            </option>
          ))}
        </select>
        <span
          style={{
            position: "absolute",
            right: 10,
            pointerEvents: "none",
            fontSize: 12,
            color: G.gold,
          }}
        >
          ▼
        </span>
      </div>
      {error && (
        <span
          style={{
            fontFamily: "Rajdhani",
            fontSize: 10,
            color: G.red,
            fontWeight: 500,
          }}
        >
          {error}
        </span>
      )}
    </div>
  );
};
