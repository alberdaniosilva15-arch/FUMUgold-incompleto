import React, { useState, useEffect } from "react";
import { G } from "../../constants";

export const StatCard = ({
  label,
  val,
  sub,
  ic,
  col,
  i = 0,
}: {
  label: any;
  val: any;
  sub?: any;
  ic: any;
  col: any;
  i?: number;
}) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), (i || 0) * 80 + 100);
    return () => clearTimeout(t);
  }, [i]);

  return (
    <div
      className="panel-hover"
      style={{
        flex: 1,
        padding: "14px 16px",
        border: `1px solid ${G.border}`,
        borderRadius: 3,
        background: `linear-gradient(135deg,rgba(10,7,1,0.98),rgba(6,4,0,0.98))`,
        position: "relative",
        overflow: "hidden",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(14px)",
        transition: `opacity 0.4s ${(i || 0) * 0.07}s ease, transform 0.4s ${
          (i || 0) * 0.07
        }s ease`,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          background: `linear-gradient(90deg,transparent,${col},transparent)`,
          opacity: 0.7,
          animation: "scanPulse 3s ease-in-out infinite",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -20,
          right: -20,
          width: 60,
          height: 60,
          borderRadius: "50%",
          background: col,
          opacity: 0.04,
          filter: "blur(20px)",
        }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontFamily: "Orbitron",
              fontSize: 7,
              color: G.dim,
              letterSpacing: 2.5,
              textTransform: "uppercase",
              marginBottom: 6,
            }}
          >
            {label}
          </div>
          <div
            style={{
              fontFamily: "Orbitron",
              fontSize: 24,
              fontWeight: 900,
              color: col,
              lineHeight: 1,
              textShadow: `0 0 20px ${col}66`,
              animation: visible ? "countReveal 0.5s ease" : "none",
            }}
          >
            {val}
          </div>
          {sub && (
            <div
              style={{
                fontFamily: "Rajdhani",
                fontSize: 11,
                color: G.dimL,
                marginTop: 5,
                lineHeight: 1.3,
              }}
            >
              {sub}
            </div>
          )}
        </div>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: `${col}12`,
            border: `1px solid ${col}33`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            flexShrink: 0,
            boxShadow: `0 0 12px ${col}22`,
          }}
        >
          {ic}
        </div>
      </div>
    </div>
  );
};
