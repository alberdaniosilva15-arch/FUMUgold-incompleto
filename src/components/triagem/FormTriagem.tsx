import React, { useState } from "react";
import { G } from "../../constants";
import { GInput } from "../ui/GInput";
import { GButton } from "../ui/GButton";
import { Panel } from "../ui/Panel";

interface FormTriagemProps {
  patient: any;
  onSave: (data: any) => void;
  onCancel: () => void;
}

export const FormTriagem: React.FC<FormTriagemProps> = ({
  patient,
  onSave,
  onCancel,
}) => {
  const [data, setData] = useState({
    temp: "36.5",
    pa: "120/80",
    fc: "75",
    fr: "18",
    spo2: "98",
    queixa: "",
    prioridade: "Verde",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...data, patientId: patient.id, patientName: patient.patient });
  };

  return (
    <Panel style={{ padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20, borderBottom: `1px solid ${G.border}33`, paddingBottom: 10 }}>
        <div style={{ fontFamily: "Orbitron", fontSize: 12, color: G.gold }}>
          TRIAGEM: {patient.patient}
        </div>
        <button onClick={onCancel} style={{ background: "none", border: "none", color: G.dim, cursor: "pointer" }}>✕</button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 15 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          <GInput label="TEMP (°C)" value={data.temp} onChange={(e) => setData({ ...data, temp: e.target.value })} />
          <GInput label="P.A (mmHg)" value={data.pa} onChange={(e) => setData({ ...data, pa: e.target.value })} />
          <GInput label="F.C (bpm)" value={data.fc} onChange={(e) => setData({ ...data, fc: e.target.value })} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
          <GInput label="F.R (ipm)" value={data.fr} onChange={(e) => setData({ ...data, fr: e.target.value })} />
          <GInput label="SPO2 (%)" value={data.spo2} onChange={(e) => setData({ ...data, spo2: e.target.value })} />
        </div>
        
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          <label style={{ fontSize: 10, fontFamily: "Orbitron", color: G.dim }}>QUEIXA PRINCIPAL</label>
          <textarea
            value={data.queixa}
            onChange={(e) => setData({ ...data, queixa: e.target.value })}
            style={{
              width: "100%",
              background: `${G.bg}88`,
              border: `1px solid ${G.border}`,
              padding: 10,
              color: G.text,
              fontFamily: "Rajdhani",
              minHeight: 80,
              resize: "none",
            }}
          />
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          <GButton type="submit" style={{ flex: 1 }}>SALVAR TRIAGEM</GButton>
          <GButton onClick={onCancel} style={{ flex: 1, background: "transparent", border: `1px solid ${G.border}`, color: G.dim }}>CANCELAR</GButton>
        </div>
      </form>
    </Panel>
  );
};
