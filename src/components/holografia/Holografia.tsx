import React, { useState, useMemo, useEffect } from "react";
import { Engine3D } from "./Engine3D";
import { Controls } from "./Controls";
import { DISEASES, G, ATLAS_MODELS, getBestModelForDisease } from "../../constants/medical";
import { Panel } from "../ui/Panel";
import { Badge } from "../ui/Badge";
import { SectionHeader } from "../ui/SectionHeader";

export const Holografia = ({ threeRef }: { threeRef: any }) => {
  const [query, setQuery] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [atlasModel, setAtlasModel] = useState("body_xr");
  const [iframeKey, setIframeKey] = useState(0);

  const sugs = useMemo(() => {
    if (query.length < 2) return [];
    const q = query.toLowerCase();
    return Object.entries(DISEASES)
      .filter(
        ([k, d]) =>
          d.label.toLowerCase().includes(q) ||
          d.cat.toLowerCase().includes(q) ||
          k.includes(q)
      )
      .slice(0, 10);
  }, [query]);

  const pick = (key: string) => {
    setSel(key);
    setQuery(DISEASES[key].label);
    setInfoOpen(true);
    setScanning(true);
    setTimeout(() => setScanning(false), 1800);

    threeRef.current?.highlight(DISEASES[key].parts, DISEASES[key].sevC);

    const best = getBestModelForDisease(DISEASES[key].parts);
    if (best !== atlasModel) {
      setAtlasModel(best);
      setIframeKey((k) => k + 1);
    }
  };

  const disease = sel ? DISEASES[sel] : null;

  return (
    <div
      style={{
        display: "flex",
        height: "100%",
        padding: 0,
        position: "relative",
        background: G.bg,
      }}
    >
      {/* LEFT PANEL: SEARCH & CATEGORIES */}
      <div
        style={{
          width: 320,
          flexShrink: 0,
          borderRight: `1px solid ${G.border}`,
          display: "flex",
          flexDirection: "column",
          padding: 15,
          gap: 15,
          zIndex: 10,
          background: "rgba(4,3,1,0.8)",
          backdropFilter: "blur(10px)",
        }}
      >
        <SectionHeader title="PESQUISA MÉDICA" />
        <div style={{ position: "relative" }}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar patologia..."
            style={{
              width: "100%",
              background: "rgba(212,175,55,0.05)",
              border: `1px solid ${G.border}`,
              borderRadius: 2,
              padding: "10px 12px",
              color: G.text,
              fontFamily: "Rajdhani",
              fontSize: 13,
            }}
          />
          {sugs.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                background: "#0A0700",
                border: `1px solid ${G.border}`,
                borderRadius: 2,
                marginTop: 5,
                zIndex: 20,
                boxShadow: "0 8px 24px rgba(0,0,0,0.8)",
              }}
            >
              {sugs.map(([k, d]) => (
                <button
                  key={k}
                  onClick={() => pick(k)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "10px 12px",
                    background: "transparent",
                    border: "none",
                    borderBottom: `1px solid ${G.border}15`,
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ color: G.text, fontSize: 13, fontWeight: 600 }}>{d.label}</div>
                    <div style={{ color: G.dim, fontSize: 11 }}>{d.cat}</div>
                  </div>
                  <Badge text={d.sev} col={d.sevC} small />
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontFamily: "Orbitron", fontSize: 8, color: G.dim, letterSpacing: 2 }}>CATEGORIAS</div>
          {[
            { l: "Parasitário", c: G.purple },
            { l: "Cardiovascular", c: G.red },
            { l: "Respiratório", c: G.teal },
            { l: "Endócrino", c: G.amber },
            { l: "Neurológico", c: G.blue },
            { l: "Gastrointestinal", c: G.green },
          ].map((cat) => (
            <button
              key={cat.l}
              style={{
                padding: "8px 12px",
                background: `${cat.c}08`,
                border: `1px solid ${cat.c}33`,
                borderRadius: 2,
                color: cat.c,
                fontFamily: "Rajdhani",
                fontSize: 12,
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              {cat.l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* CENTER: ENGINE 3D */}
      <div
        style={{
          flex: 1,
          position: "relative",
          overflow: "hidden",
          background: "radial-gradient(ellipse at 50% 20%, #080500 0%, #010100 70%, #000000 100%)",
        }}
      >
        <Engine3D threeRef={threeRef} />
        <Controls threeRef={threeRef} />

        {scanning && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 5,
            }}
          >
            <div
              style={{
                width: "80%",
                height: 2,
                background: `linear-gradient(90deg, transparent, ${G.gold}, transparent)`,
                boxShadow: `0 0 20px ${G.gold}`,
                animation: "scanLine 1.8s ease-in-out infinite",
                position: "absolute",
              }}
            />
            <div style={{ fontFamily: "Orbitron", fontSize: 10, color: G.gold, letterSpacing: 5, animation: "blink 0.5s infinite" }}>
              SCANNING ANATOMY...
            </div>
          </div>
        )}
      </div>

      {/* RIGHT PANEL: DISEASE INFO */}
      {infoOpen && disease && (
        <div
          style={{
            width: 350,
            flexShrink: 0,
            borderLeft: `1px solid ${G.border}`,
            display: "flex",
            flexDirection: "column",
            padding: 20,
            gap: 20,
            zIndex: 10,
            background: "rgba(4,3,1,0.85)",
            backdropFilter: "blur(12px)",
            animation: "fadeUp 0.3s ease",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontFamily: "Cinzel", fontSize: 18, color: G.gold, fontWeight: 900 }}>{disease.label}</div>
              <div style={{ fontFamily: "Rajdhani", fontSize: 12, color: G.dim }}>{disease.cat}</div>
            </div>
            <button onClick={() => setInfoOpen(false)} style={{ color: G.dim, background: "none", border: "none", cursor: "pointer", fontSize: 18 }}>
              ✕
            </button>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <Badge text={disease.sev} col={disease.sevC} pulse />
            <Badge text={disease.urg} col={G.amber} small />
          </div>

          <Panel style={{ padding: 15 }}>
            <div style={{ fontFamily: "Orbitron", fontSize: 8, color: G.dim, marginBottom: 8 }}>DESCRIÇÃO</div>
            <div style={{ fontFamily: "Rajdhani", fontSize: 13, color: G.text, lineHeight: 1.5 }}>{disease.descricao}</div>
          </Panel>

          <Panel style={{ padding: 15 }}>
            <div style={{ fontFamily: "Orbitron", fontSize: 8, color: G.dim, marginBottom: 8 }}>SINTOMAS CHAVE</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {disease.sintomas.map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <div style={{ width: 4, height: 4, borderRadius: "50%", background: disease.sevC, marginTop: 6 }} />
                  <div style={{ fontFamily: "Rajdhani", fontSize: 12, color: G.text }}>{s}</div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel style={{ padding: 15 }}>
            <div style={{ fontFamily: "Orbitron", fontSize: 8, color: G.dim, marginBottom: 8 }}>PROTOCOLO DE TRATAMENTO</div>
            <div style={{ fontFamily: "Rajdhani", fontSize: 12, color: G.text, whiteSpace: "pre-line", lineHeight: 1.6 }}>{disease.trat}</div>
          </Panel>

          {/* ATLAS 3D INTEGRADO NO INFO PANEL */}
          <Panel style={{ padding: 10, height: 220, overflow: "hidden", border: `1px solid ${G.gold}44` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
              <div style={{ fontFamily: "Orbitron", fontSize: 7, color: G.gold, letterSpacing: 1 }}>ATLAS ANATÔMICO 3D</div>
              <div style={{ fontSize: 9, color: G.dim }}>{ATLAS_MODELS[atlasModel]?.label}</div>
            </div>
            <div style={{ width: "100%", height: "calc(100% - 20px)", background: "#000", borderRadius: 2, position: "relative" }}>
              <iframe
                key={iframeKey}
                title="Atlas 3D"
                style={{ width: "100%", height: "100%", border: "none" }}
                src={`https://sketchfab.com/models/${ATLAS_MODELS[atlasModel]?.id}/embed?autostart=1&ui_controls=1&ui_infos=0&ui_watermark=0&ui_stop=1&transparent=1`}
                allow="autoplay; fullscreen; vr"
              />
            </div>
          </Panel>

          <button
            onClick={() => threeRef.current?.reset()}
            style={{
              marginTop: "auto",
              padding: "12px",
              background: "transparent",
              border: `1px solid ${G.border}`,
              color: G.gold,
              fontFamily: "Orbitron",
              fontSize: 10,
              letterSpacing: 2,
              cursor: "pointer",
            }}
          >
            RESETAR VISUALIZAÇÃO
          </button>
        </div>
      )}
    </div>
  );
};
