import React, { useState } from "react";
import { useClinic } from "../../context/ClinicContext";
import { SectionHeader } from "../ui/SectionHeader";
import { Modal } from "../ui/Modal";
import { CalendarioMensal } from "./CalendarioMensal";
import { ListaDiaria } from "./ListaDiaria";
import { FormAgendamento } from "./FormAgendamento";
import { G } from "../../constants";

export const Agendamento = () => {
  const { appointments, patients, addData } = useClinic();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [view, setView] = useState<"lista" | "calendario">("lista");

  const handleAdd = async (newApp: any) => {
    await addData("appointments", newApp);
    setIsModalOpen(false);
  };

  return (
    <div style={{ padding: 20 }}>
      <SectionHeader
        title="AGENDA CLÍNICA"
        actionLabel="NOVO AGENDAMENTO"
        action={() => setIsModalOpen(true)}
      />
      
      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <button
          onClick={() => setView("lista")}
          style={{
            background: view === "lista" ? G.gold : "transparent",
            color: view === "lista" ? G.bg : G.gold,
            border: `1px solid ${G.gold}`,
            padding: "8px 16px",
            fontFamily: "Orbitron",
            fontSize: 10,
            cursor: "pointer",
            fontWeight: 700,
            transition: "all 0.3s ease",
          }}
        >
          LISTA DIÁRIA
        </button>
        <button
          onClick={() => setView("calendario")}
          style={{
            background: view === "calendario" ? G.gold : "transparent",
            color: view === "calendario" ? G.bg : G.gold,
            border: `1px solid ${G.gold}`,
            padding: "8px 16px",
            fontFamily: "Orbitron",
            fontSize: 10,
            cursor: "pointer",
            fontWeight: 700,
            transition: "all 0.3s ease",
          }}
        >
          CALENDÁRIO MENSAL
        </button>
      </div>

      {view === "lista" ? (
        <ListaDiaria appointments={appointments} />
      ) : (
        <CalendarioMensal />
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="NOVO AGENDAMENTO">
        <FormAgendamento patients={patients} onAdd={handleAdd} />
      </Modal>
    </div>
  );
};
