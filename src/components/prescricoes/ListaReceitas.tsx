import React from "react";
import { Panel } from "../ui/Panel";
import { G } from "../../constants/medical";

export const ListaReceitas = ({ prescriptions }: { prescriptions: any[] }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
      {prescriptions.length === 0 ? (
        <Panel style={{ padding: 20, textAlign: "center", color: G.dim }}>
          Nenhuma prescrição encontrada.
        </Panel>
      ) : (
        prescriptions.map((p) => (
          <Panel key={p.id} style={{ padding: 15, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ color: G.gold, fontWeight: 700, fontSize: 14 }}>{p.medication}</div>
              <div style={{ color: G.dim, fontSize: 12 }}>Paciente: {p.patientName} | Data: {p.date}</div>
            </div>
            <div style={{ color: G.text, fontSize: 12 }}>{p.dosage}</div>
          </Panel>
        ))
      )}
    </div>
  );
};
