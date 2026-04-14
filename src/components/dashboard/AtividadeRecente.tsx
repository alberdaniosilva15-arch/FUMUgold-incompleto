import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { SectionHeader } from "../ui/SectionHeader";
import { Badge } from "../ui/Badge";

interface AtividadeRecenteProps {
  triageQueue: any[];
  setTab: (tab: string) => void;
}

export const AtividadeRecente: React.FC<AtividadeRecenteProps> = ({
  triageQueue,
  setTab,
}) => {
  return (
    <Panel style={{ padding: 14, minHeight: 360 }}>
      <SectionHeader
        title="Fluxo Assistencial"
        action={() => setTab("agendamento")}
        actionLabel="ABRIR AGENDA"
      />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {triageQueue.slice(0, 8).map((a: any, i: number) => (
          <div
            key={i}
            style={{
              display: "grid",
              gridTemplateColumns: "52px 1fr auto",
              gap: 10,
              alignItems: "center",
              padding: "8px 0",
              borderBottom: `1px solid ${G.border}15`,
            }}
          >
            <div style={{ fontFamily: "Orbitron", fontSize: 11, color: G.gold }}>
              {a.time || "--:--"}
            </div>
            <div>
              <div
                style={{
                  fontFamily: "Rajdhani",
                  fontSize: 12,
                  color: G.text,
                  fontWeight: 600,
                }}
              >
                {a.patient}
              </div>
              <div style={{ fontFamily: "Rajdhani", fontSize: 11, color: G.dim }}>
                {a.doctor} · {a.specialty}
              </div>
            </div>
            <Badge text={a.status} col={G.gold} />
          </div>
        ))}
      </div>
    </Panel>
  );
};
