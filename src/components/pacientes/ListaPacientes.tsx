import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { SectionHeader } from "../ui/SectionHeader";
import { Badge } from "../ui/Badge";

interface ListaPacientesProps {
  patients: any[];
  sel: string | null;
  setSel: (id: string) => void;
  onAdd: () => void;
}

export const ListaPacientes: React.FC<ListaPacientesProps> = ({
  patients,
  sel,
  setSel,
  onAdd,
}) => {
  return (
    <div style={{ width: 300, flexShrink: 0, display: "flex", flexDirection: "column", gap: 8 }}>
      <Panel style={{ padding: 12 }}>
        <SectionHeader
          title={`PACIENTES (${patients.length})`}
          actionLabel="+"
          action={onAdd}
        />
      </Panel>
      <Panel style={{ flex: 1, overflow: "auto", padding: 0 }}>
        {patients.map((p: any) => (
          <div
            key={p.id}
            onClick={() => setSel(p.id)}
            style={{
              display: "flex",
              gap: 10,
              alignItems: "center",
              padding: "12px 15px",
              cursor: "pointer",
              background: sel === p.id ? `${p.cor}12` : "transparent",
              borderLeft: sel === p.id ? `3px solid ${p.cor}` : "3px solid transparent",
              borderBottom: `1px solid ${G.border}15`,
              transition: "0.2s",
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                background: `${p.cor}18`,
                border: `1.5px solid ${p.cor}55`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "Cinzel",
                fontSize: 14,
                color: p.cor,
                fontWeight: 700,
              }}
            >
              {p.initials}
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{ fontFamily: "Rajdhani", fontSize: 14, fontWeight: 700, color: G.text }}
              >
                {p.nome}
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: 2,
                }}
              >
                <Badge text={p.status} col={p.status === "Crítico" ? G.red : G.gold} small />
                <span style={{ fontFamily: "Orbitron", fontSize: 8, color: G.dim }}>
                  {p.idade} ANOS
                </span>
              </div>
            </div>
          </div>
        ))}
      </Panel>
    </div>
  );
};
