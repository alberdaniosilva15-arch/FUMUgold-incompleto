import React, { useState } from "react";
import { G } from "../../constants";
import { GInput } from "../ui/GInput";
import { GSelect } from "../ui/GSelect";
import { GButton } from "../ui/GButton";
import { Panel } from "../ui/Panel";

interface RegistroInternacaoProps {
  bed: any;
  patients: any[];
  onSave: (data: any) => void;
  onCancel: () => void;
}

export const RegistroInternacao: React.FC<RegistroInternacaoProps> = ({ bed, patients, onSave, onCancel }) => {
  const [data, setData] = useState({
    patient: "",
    reason: "",
    doctor: "",
    date: new Date().toISOString().split("T")[0],
    bedId: bed.id,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(data);
  };

  return (
    <Panel style={{ padding: 25 }}>
      <div style={{ borderBottom: `1px solid ${G.border}33`, paddingBottom: 15, marginBottom: 20 }}>
        <div style={{ fontFamily: "Orbitron", fontSize: 14, color: G.gold }}>ADMISSÃO DE PACIENTE - LEITO {bed.id}</div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 15 }}>
        <GSelect
          label="PACIENTE"
          required
          value={data.patient}
          onChange={(e) => setData({ ...data, patient: e.target.value })}
          options={[
            { value: "", label: "Selecione o paciente..." },
            ...patients.map((p: any) => ({ value: p.nome, label: p.nome })),
          ]}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <GInput
            label="MÉDICO RESPONSÁVEL"
            required
            value={data.doctor}
            onChange={(e) => setData({ ...data, doctor: e.target.value })}
            placeholder="Ex: Dr. Carlos"
          />
          <GInput
            label="DATA DE ADMISSÃO"
            type="date"
            required
            value={data.date}
            onChange={(e) => setData({ ...data, date: e.target.value })}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          <label style={{ fontSize: 10, fontFamily: "Orbitron", color: G.dim }}>MOTIVO DA INTERNAÇÃO</label>
          <textarea
            value={data.reason}
            onChange={(e) => setData({ ...data, reason: e.target.value })}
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

        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <GButton type="submit" style={{ flex: 1 }}>CONFIRMAR ADMISSÃO</GButton>
          <GButton onClick={onCancel} style={{ flex: 1, background: "transparent", border: `1px solid ${G.border}`, color: G.dim }}>CANCELAR</GButton>
        </div>
      </form>
    </Panel>
  );
};
