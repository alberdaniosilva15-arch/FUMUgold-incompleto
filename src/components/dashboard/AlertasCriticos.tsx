import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { SectionHeader } from "../ui/SectionHeader";
import { Badge } from "../ui/Badge";

interface AlertasCriticosProps {
  criticalLabs: any[];
}

export const AlertasCriticos: React.FC<AlertasCriticosProps> = ({
  criticalLabs,
}) => {
  return (
    <Panel style={{ padding: 14, minHeight: 360 }}>
      <SectionHeader title="Alertas Laboratoriais" />
      {criticalLabs.length === 0 ? (
        <div style={{ padding: 20, textAlign: "center", color: G.dim, fontFamily: "Rajdhani" }}>
          Nenhum alerta crítico no momento.
        </div>
      ) : (
        criticalLabs.map((r: any, i: number) => (
          <div
            key={i}
            style={{
              padding: "8px 0",
              borderBottom: `1px solid ${G.border}15`,
              display: "grid",
              gridTemplateColumns: "1fr auto",
              gap: 8,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: "Rajdhani",
                  fontSize: 12,
                  color: G.text,
                  fontWeight: 600,
                }}
              >
                {r.patient}
              </div>
              <div style={{ fontFamily: "Rajdhani", fontSize: 11, color: G.dim }}>
                {r.exam} · {r.date}
              </div>
            </div>
            <Badge text="CRÍTICO" col={G.red} />
          </div>
        ))
      )}
    </Panel>
  );
};
