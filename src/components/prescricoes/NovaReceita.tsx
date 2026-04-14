import React, { useState } from "react";
import { Panel } from "../ui/Panel";
import { G } from "../../constants/medical";

export const NovaReceita = ({ patients, onSave, onCancel }: any) => {
  const [formData, setFormData] = useState({
    patientId: "",
    medication: "",
    dosage: "",
    instructions: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find((p: any) => p.id === formData.patientId);
    onSave({
      ...formData,
      patientName: patient?.name || "Desconhecido",
      date: new Date().toLocaleDateString(),
    });
  };

  return (
    <Panel style={{ padding: 20 }}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 15 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          <label style={{ color: G.dim, fontSize: 10, fontFamily: "Orbitron" }}>PACIENTE</label>
          <select
            required
            value={formData.patientId}
            onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
            style={{ background: G.bg, border: `1px solid ${G.border}`, color: G.text, padding: 10 }}
          >
            <option value="">Selecione um paciente</option>
            {patients.map((p: any) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          <label style={{ color: G.dim, fontSize: 10, fontFamily: "Orbitron" }}>MEDICAMENTO</label>
          <input
            required
            value={formData.medication}
            onChange={(e) => setFormData({ ...formData, medication: e.target.value })}
            style={{ background: G.bg, border: `1px solid ${G.border}`, color: G.text, padding: 10 }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          <label style={{ color: G.dim, fontSize: 10, fontFamily: "Orbitron" }}>DOSAGEM</label>
          <input
            required
            value={formData.dosage}
            onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
            style={{ background: G.bg, border: `1px solid ${G.border}`, color: G.text, padding: 10 }}
          />
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          <button type="submit" style={{ flex: 1, background: G.gold, color: G.bg, border: "none", padding: 12, fontFamily: "Orbitron", fontWeight: 700, cursor: "pointer" }}>
            SALVAR PRESCRIÇÃO
          </button>
          <button type="button" onClick={onCancel} style={{ flex: 1, background: "transparent", border: `1px solid ${G.border}`, color: G.text, padding: 12, fontFamily: "Orbitron", cursor: "pointer" }}>
            CANCELAR
          </button>
        </div>
      </form>
    </Panel>
  );
};
