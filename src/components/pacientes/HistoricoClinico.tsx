import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { SectionHeader } from "../ui/SectionHeader";

interface HistoricoClinicoProps {
  patient: any;
}

export const HistoricoClinico: React.FC<HistoricoClinicoProps> = ({
  patient: P,
}) => {
  if (!P) return null;

  return (
    <Panel style={{ background: `${G.bg}44`, padding: 20 }}>
      <SectionHeader title="HISTÓRICO CLÍNICO" />
      <div
        style={{
          fontFamily: "Rajdhani",
          fontSize: 14,
          color: G.text,
          lineHeight: 1.6,
        }}
      >
        <p>
          <strong>Diagnóstico:</strong> {P.diag}
        </p>
        <p>
          <strong>Última Consulta:</strong> 12/03/2026
        </p>
        <p>
          <strong>Médico Responsável:</strong> Dr. Silva
        </p>
        <div
          style={{
            marginTop: 20,
            padding: 15,
            background: `${G.red}10`,
            border: `1px solid ${G.red}33`,
            borderRadius: 4,
          }}
        >
          <div
            style={{
              color: G.red,
              fontFamily: "Orbitron",
              fontSize: 10,
              marginBottom: 5,
            }}
          >
            ALERTA MÉDICO
          </div>
          <div style={{ fontSize: 13 }}>
            Paciente apresenta hipersensibilidade a penicilina.
          </div>
        </div>
      </div>
    </Panel>
  );
};
