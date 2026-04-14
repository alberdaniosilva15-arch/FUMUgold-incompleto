import React from "react";
import { G } from "../../constants";

interface GButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  icon?: string;
}

export const GButton: React.FC<GButtonProps> = ({
  children,
  variant = "primary",
  size = "md",
  icon,
  style,
  ...props
}) => {
  const getColors = () => {
    switch (variant) {
      case "primary":
        return { bg: G.gold, text: G.bg, border: G.gold };
      case "secondary":
        return { bg: "transparent", text: G.gold, border: G.gold };
      case "danger":
        return { bg: "transparent", text: G.red, border: G.red };
      case "ghost":
        return { bg: "transparent", text: G.dim, border: "transparent" };
      default:
        return { bg: G.gold, text: G.bg, border: G.gold };
    }
  };

  const { bg, text, border } = getColors();

  const padding = size === "sm" ? "4px 10px" : size === "lg" ? "12px 24px" : "8px 16px";
  const fontSize = size === "sm" ? 10 : size === "lg" ? 14 : 12;

  return (
    <button
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        padding,
        background: bg,
        color: text,
        border: `1px solid ${border}`,
        borderRadius: 2,
        fontFamily: "Orbitron",
        fontSize,
        fontWeight: 600,
        letterSpacing: 1,
        transition: "all 0.2s ease",
        opacity: props.disabled ? 0.5 : 1,
        cursor: props.disabled ? "not-allowed" : "pointer",
        ...style,
      }}
      {...props}
    >
      {icon && <span style={{ fontSize: fontSize + 2 }}>{icon}</span>}
      {children}
    </button>
  );
};
