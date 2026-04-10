import React, { useState } from "react";
import { G } from "../../constants";
import { GInput } from "../ui/GInput";
import { GSelect } from "../ui/GSelect";
import { GButton } from "../ui/GButton";

interface FormAgendamentoProps {
  patients: any[];
  onAdd: (app: any) => void;
}

export const FormAgendamento: React.FC<FormAgendamentoProps> = ({
  patients,
  onAdd,
}) => {
  const [newApp, setNewApp] = useState({
    patient: "",
    doctor: "",
    specialty: "",
    time: "",
    status: "Confirmada",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(newApp);
    setNewApp({ patient: "", doctor: "", specialty: "", time: "", status: "Confirmada" });
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 15 }}>
      <GSelect
        label="PACIENTE"
        required
        value={newApp.patient}
        onChange={(e) => setNewApp({ ...newApp, patient: e.target.value })}
        options={[
          { value: "", label: "Selecione..." },
          ...patients.map((p: any) => ({ value: p.nome, label: p.nome })),
        ]}
      />
      
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <GInput
          label="MÉDICO"
          required
          value={newApp.doctor}
          onChange={(e) => setNewApp({ ...newApp, doctor: e.target.value })}
          placeholder="Ex: Dr. Silva"
        />
        <GInput
          label="ESPECIALIDADE"
          required
          value={newApp.specialty}
          onChange={(e) => setNewApp({ ...newApp, specialty: e.target.value })}
          placeholder="Ex: Cardiologia"
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <GInput
          label="HORÁRIO"
          type="time"
          required
          value={newApp.time}
          onChange={(e) => setNewApp({ ...newApp, time: e.target.value })}
        />
        <GSelect
          label="STATUS"
          value={newApp.status}
          onChange={(e) => setNewApp({ ...newApp, status: e.target.value })}
          options={[
            { value: "Confirmada", label: "Confirmada" },
            { value: "Aguarda", label: "Aguarda" },
            { value: "Em curso", label: "Em curso" },
          ]}
        />
      </div>

      <GButton type="submit" style={{ marginTop: 10 }}>
        AGENDAR CONSULTA
      </GButton>
    </form>
  );
};
