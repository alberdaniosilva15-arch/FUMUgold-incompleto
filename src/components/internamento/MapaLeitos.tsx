import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { Badge } from "../ui/Badge";

interface MapaLeitosProps {
  beds: any[];
  onSelect: (bed: any) => void;
}

export const MapaLeitos: React.FC<MapaLeitosProps> = ({ beds, onSelect }) => {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 15 }}>
      {beds.map((b: any, i: number) => (
        <Panel
          key={i}
          onClick={() => onSelect(b)}
          style={{
            padding: 20,
            textAlign: "center",
            cursor: "pointer",
            border: b.status === "Ocupada" ? `1px solid ${G.red}44` : `1px solid ${G.green}44`,
            transition: "transform 0.2s ease",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {b.status === "Ocupada" && (
            <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: 2, background: G.red, opacity: 0.5 }} />
          )}
          <div style={{ fontFamily: "Orbitron", fontSize: 16, color: G.gold, marginBottom: 10 }}>
            {b.id}
          </div>
          <Badge text={b.status} col={b.status === "Ocupada" ? G.red : G.green} />
          {b.patient ? (
            <div style={{ marginTop: 15 }}>
              <div style={{ fontFamily: "Rajdhani", fontSize: 13, fontWeight: 700, color: G.text }}>
                {b.patient}
              </div>
              <div style={{ fontFamily: "Rajdhani", fontSize: 10, color: G.dimL, marginTop: 4 }}>
                Internado há 3 dias
              </div>
            </div>
          ) : (
            <div style={{ marginTop: 15, fontFamily: "Rajdhani", fontSize: 11, color: G.dim }}>
              Disponível para admissão
            </div>
          )}
        </Panel>
      ))}
    </div>
  );
};
