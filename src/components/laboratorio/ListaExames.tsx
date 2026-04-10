import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { Badge } from "../ui/Badge";
import { GButton } from "../ui/GButton";

interface ListaExamesProps {
  labResults: any[];
  onView: (result: any) => void;
}

export const ListaExames: React.FC<ListaExamesProps> = ({ labResults, onView }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {labResults.length === 0 ? (
        <div style={{ padding: 40, textAlign: "center", color: G.dim }}>
          Nenhum resultado de exame disponível.
        </div>
      ) : (
        labResults.map((r: any, i: number) => (
          <Panel
            key={i}
            style={{ padding: 15, display: "flex", justifyContent: "space-between", alignItems: "center" }}
          >
            <div>
              <div style={{ fontFamily: "Rajdhani", fontSize: 14, fontWeight: 700, color: G.text }}>{r.patient}</div>
              <div style={{ fontFamily: "Rajdhani", fontSize: 12, color: G.dimL }}>
                {r.exam} · {r.date}
              </div>
            </div>
            <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: "Orbitron", fontSize: 12, color: r.alert ? G.red : G.green }}>
                  {r.result}
                </div>
                <Badge text={r.alert ? "ANORMAL" : "NORMAL"} col={r.alert ? G.red : G.green} />
              </div>
              <GButton
                onClick={() => onView(r)}
                style={{
                  background: "transparent",
                  border: `1px solid ${G.gold}`,
                  color: G.gold,
                  padding: "4px 12px",
                  fontSize: 9,
                }}
              >
                VER LAUDO
              </GButton>
            </div>
          </Panel>
        ))
      )}
    </div>
  );
};
