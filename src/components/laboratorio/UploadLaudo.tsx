import React, { useState } from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { GInput } from "../ui/GInput";
import { GButton } from "../ui/GButton";

interface UploadLaudoProps {
  onSave: (data: any) => void;
  onCancel: () => void;
}

export const UploadLaudo: React.FC<UploadLaudoProps> = ({ onSave, onCancel }) => {
  const [data, setData] = useState({
    patient: "",
    exam: "",
    result: "",
    date: new Date().toISOString().split("T")[0],
    alert: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(data);
  };

  return (
    <Panel style={{ padding: 25 }}>
      <div style={{ borderBottom: `1px solid ${G.border}33`, paddingBottom: 15, marginBottom: 20 }}>
        <div style={{ fontFamily: "Orbitron", fontSize: 14, color: G.gold, marginBottom: 5 }}>NOVO LAUDO LABORATORIAL</div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 15 }}>
        <GInput
          label="PACIENTE"
          required
          value={data.patient}
          onChange={(e) => setData({ ...data, patient: e.target.value })}
          placeholder="Nome completo do paciente"
        />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <GInput
            label="EXAME"
            required
            value={data.exam}
            onChange={(e) => setData({ ...data, exam: e.target.value })}
            placeholder="Ex: Hemograma"
          />
          <GInput
            label="DATA DO EXAME"
            type="date"
            required
            value={data.date}
            onChange={(e) => setData({ ...data, date: e.target.value })}
          />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <GInput
            label="RESULTADO"
            required
            value={data.result}
            onChange={(e) => setData({ ...data, result: e.target.value })}
            placeholder="Ex: 120 mg/dL"
          />
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 25 }}>
            <input
              type="checkbox"
              checked={data.alert}
              onChange={(e) => setData({ ...data, alert: e.target.checked })}
              style={{ width: 18, height: 18, accentColor: G.red }}
            />
            <label style={{ fontFamily: "Orbitron", fontSize: 10, color: G.red }}>ANORMAL / ALERTA</label>
          </div>
        </div>

        <div style={{ marginTop: 20, padding: 30, border: `2px dashed ${G.border}33`, textAlign: "center", background: `${G.bg}44` }}>
          <div style={{ fontSize: 24, marginBottom: 10 }}>📄</div>
          <div style={{ fontFamily: "Orbitron", fontSize: 9, color: G.dim }}>ARRASTE O PDF DO LAUDO AQUI</div>
          <div style={{ fontFamily: "Rajdhani", fontSize: 11, color: G.dimL, marginTop: 5 }}>OU CLIQUE PARA SELECIONAR</div>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <GButton type="submit" style={{ flex: 1 }}>SALVAR LAUDO</GButton>
          <GButton onClick={onCancel} style={{ flex: 1, background: "transparent", border: `1px solid ${G.border}`, color: G.dim }}>CANCELAR</GButton>
        </div>
      </form>
    </Panel>
  );
};
