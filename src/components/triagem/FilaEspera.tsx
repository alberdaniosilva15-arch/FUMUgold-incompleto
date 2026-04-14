import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { Badge } from "../ui/Badge";
import { GButton } from "../ui/GButton";

interface FilaEsperaProps {
  queue: any[];
  onSelect: (patient: any) => void;
}

export const FilaEspera: React.FC<FilaEsperaProps> = ({ queue, onSelect }) => {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 15 }}>
      {queue.length === 0 ? (
        <div style={{ padding: 40, textAlign: "center", color: G.dim, gridColumn: "1 / -1" }}>
          Nenhum paciente aguardando triagem.
        </div>
      ) : (
        queue.map((q: any, i: number) => (
          <Panel key={i} style={{ padding: 15 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <Badge text={q.time} col={G.teal} />
              <Badge text="URGENTE" col={G.red} />
            </div>
            <div style={{ fontFamily: "Rajdhani", fontSize: 16, fontWeight: 700, marginBottom: 5, color: G.text }}>
              {q.patient}
            </div>
            <div style={{ fontFamily: "Rajdhani", fontSize: 12, color: G.dimL, marginBottom: 15 }}>
              Sintomas: Febre alta, dores no corpo
            </div>
            <GButton
              onClick={() => onSelect(q)}
              style={{
                width: "100%",
                background: G.teal,
                color: G.bg,
                padding: 8,
                fontFamily: "Orbitron",
                fontSize: 9,
              }}
            >
              INICIAR TRIAGEM
            </GButton>
          </Panel>
        ))
      )}
    </div>
  );
};
