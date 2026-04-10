import React from "react";
import { G } from "../../constants";

export const Corners = ({ sz = 14, col = G.gold, op = 0.7 }) => (
  <>
    {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([r, b], i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          ...(r ? { right: -1 } : { left: -1 }),
          ...(b ? { bottom: -1 } : { top: -1 }),
          width: sz,
          height: sz,
          borderStyle: "solid",
          borderColor: col,
          borderWidth: 0,
          ...(r ? { borderRightWidth: 1.5 } : { borderLeftWidth: 1.5 }),
          ...(b ? { borderBottomWidth: 1.5 } : { borderTopWidth: 1.5 }),
          opacity: op,
          pointerEvents: "none",
        }}
      />
    ))}
  </>
);

export const Panel = ({ children, style = {}, glow = false, noPad = false }: any) => (
  <div
    className="panel-hover"
    style={{
      background: `linear-gradient(135deg,rgba(10,7,1,0.98),rgba(6,4,0,0.97))`,
      border: `1px solid ${G.border}`,
      borderRadius: 3,
      position: "relative",
      padding: noPad ? 0 : 14,
      boxShadow: glow
        ? `0 0 30px rgba(212,175,55,0.1),0 4px 24px rgba(0,0,0,0.5)`
        : `0 4px 20px rgba(0,0,0,0.4)`,
      transition: "border-color 0.25s,box-shadow 0.25s",
      ...style,
    }}
  >
    <Corners />
    {children}
  </div>
);
