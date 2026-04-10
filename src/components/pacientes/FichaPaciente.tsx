import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { Badge } from "../ui/Badge";
import { GButton } from "../ui/GButton";

interface FichaPacienteProps {
  patient: any;
  onView3D: (p: any) => void;
  children?: React.ReactNode;
}

export const FichaPaciente: React.FC<FichaPacienteProps> = ({
  patient: P,
  onView3D,
  children,
}) => {
  if (!P) return null;

  return (
    <Panel style={{ height: "100%", display: "flex", flexDirection: "column", padding: 25 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 30,
        }}
      >
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: "50%",
              background: `${P.cor}15`,
              border: `2px solid ${P.cor}44`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              color: P.cor,
              fontFamily: "Cinzel",
            }}
          >
            {P.initials}
          </div>
          <div>
            <h2 style={{ fontFamily: "Cinzel", fontSize: 28, margin: 0, color: G.gold }}>
              {P.nome}
            </h2>
            <div style={{ display: "flex", gap: 10, marginTop: 5 }}>
              <Badge text={`ID: ${P.id}`} col={G.dim} />
              <Badge text={`${P.idade} ANOS`} col={G.dim} />
              <Badge text={P.status} col={P.status === "Crítico" ? G.red : G.gold} />
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <GButton onClick={() => onView3D(P)} icon="👤">
            VISUALIZAR HOLOGRAFIA 3D
          </GButton>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, flex: 1 }}>
        {children}
      </div>
    </Panel>
  );
};
