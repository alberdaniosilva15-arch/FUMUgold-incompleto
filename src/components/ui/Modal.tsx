import React from "react";
import { G } from "../../constants";
import { Panel } from "./Panel";

export const Modal = ({ isOpen, onClose, title, children }: any) => {
  if (!isOpen) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.85)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        backdropFilter: "blur(4px)",
      }}
    >
      <Panel style={{ width: "100%", maxWidth: 500, padding: 20, maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ fontFamily: "Cinzel", color: G.gold, margin: 0 }}>{title}</h3>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", color: G.dim, fontSize: 20, cursor: "pointer" }}
          >
            ×
          </button>
        </div>
        {children}
      </Panel>
    </div>
  );
};
