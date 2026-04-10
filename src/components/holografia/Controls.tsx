import React, { useState, useEffect } from "react";
import { G, DISEASES } from "../../constants";

interface ControlsProps {
  threeRef: any;
}

export const Controls: React.FC<ControlsProps> = ({ threeRef }) => {
  const [query, setQuery] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [sugs, setSugs] = useState<any[]>([]);
  const [scanning, setScanning] = useState(false);

  const pick = (key: string) => {
    setSel(key);
    setQuery(DISEASES[key].label);
    setSugs([]);
    setScanning(true);
    setTimeout(() => setScanning(false), 1800);
    threeRef.current?.highlight(DISEASES[key].parts, DISEASES[key].sevC);
  };

  useEffect(() => {
    if (query.length < 2) {
      setSugs([]);
      return;
    }
    const q = query.toLowerCase();
    setSugs(
      Object.entries(DISEASES)
        .filter(
          ([k, d]: any) =>
            d.label.toLowerCase().includes(q) || d.cat.toLowerCase().includes(q)
        )
        .slice(0, 10)
    );
  }, [query]);

  const D = sel ? DISEASES[sel] : null;

  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 12,
          left: 14,
          pointerEvents: "none",
          fontFamily: "Cinzel",
          fontSize: 11,
          color: G.gold,
          letterSpacing: 3,
        }}
      >
        FUMUGOLD · HOLOGRAMA MÉDICO 3D
      </div>

      {/* Search UI */}
      <div style={{ position: "absolute", top: 12, right: 12, width: 240, zIndex: 10 }}>
        <div style={{ position: "relative" }}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="PESQUISAR PATOLOGIA..."
            style={{
              width: "100%",
              background: "rgba(10,8,4,0.85)",
              border: `1px solid ${G.gold}44`,
              padding: "8px 12px",
              fontFamily: "Orbitron",
              fontSize: 8,
              color: G.gold,
              outline: "none",
              letterSpacing: 1,
            }}
          />
          {sugs.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                background: "rgba(10,8,4,0.95)",
                border: `1px solid ${G.gold}44`,
                borderTop: "none",
                maxHeight: 300,
                overflowY: "auto",
              }}
            >
              {sugs.map(([k, d]) => (
                <div
                  key={k}
                  onClick={() => pick(k)}
                  style={{
                    padding: "8px 12px",
                    cursor: "pointer",
                    borderBottom: `1px solid ${G.gold}11`,
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = `${G.gold}15`)}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <div
                    style={{
                      fontFamily: "Rajdhani",
                      fontSize: 11,
                      fontWeight: 700,
                      color: G.text,
                    }}
                  >
                    {d.label}
                  </div>
                  <div style={{ fontFamily: "Orbitron", fontSize: 6, color: G.dim, letterSpacing: 1 }}>
                    {d.cat}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {scanning && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: "100%",
              height: 2,
              background: G.gold,
              opacity: 0.4,
              boxShadow: `0 0 20px ${G.gold}`,
              animation: "hologramScan 1.8s ease-in-out infinite",
            }}
          />
        </div>
      )}

      {D && (
        <div
          style={{
            position: "absolute",
            bottom: 12,
            left: "50%",
            transform: "translateX(-50%)",
            background: "rgba(4,3,1,0.92)",
            border: `1px solid ${D.sevC}66`,
            borderRadius: 2,
            padding: "5px 14px",
            fontFamily: "Orbitron",
            fontSize: 8,
            color: D.sevC,
            display: "flex",
            alignItems: "center",
            gap: 10,
            boxShadow: `0 0 15px ${D.sevC}22`,
          }}
        >
          <div
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: D.sevC,
              boxShadow: `0 0 8px ${D.sevC}`,
            }}
          />
          {D.label.toUpperCase()}
        </div>
      )}
    </>
  );
};
