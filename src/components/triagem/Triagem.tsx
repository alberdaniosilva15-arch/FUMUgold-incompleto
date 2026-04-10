import React, { useState } from "react";
import { useClinic } from "../../context/ClinicContext";
import { SectionHeader } from "../ui/SectionHeader";
import { FilaEspera } from "./FilaEspera";
import { FormTriagem } from "./FormTriagem";
import { HistoricoTriagem } from "./HistoricoTriagem";

export const Triagem = () => {
  const { appointments } = useClinic();
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const queue = appointments.filter((a: any) => a.status === "Aguarda");

  const handleSave = (data: any) => {
    console.log("Triagem salva:", data);
    setSelectedPatient(null);
  };

  return (
    <div style={{ padding: 20 }}>
      <SectionHeader title="FILA DE TRIAGEM" />
      
      {selectedPatient ? (
        <FormTriagem
          patient={selectedPatient}
          onSave={handleSave}
          onCancel={() => setSelectedPatient(null)}
        />
      ) : (
        <>
          <FilaEspera queue={queue} onSelect={setSelectedPatient} />
          <HistoricoTriagem />
        </>
      )}
    </div>
  );
};
