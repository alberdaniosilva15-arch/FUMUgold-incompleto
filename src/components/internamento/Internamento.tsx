import React, { useState } from "react";
import { useClinic } from "../../context/ClinicContext";
import { SectionHeader } from "../ui/SectionHeader";
import { MapaLeitos } from "./MapaLeitos";
import { RegistroInternacao } from "./RegistroInternacao";
import { MonitoramentoSinais } from "./MonitoramentoSinais";

export const Internamento = () => {
  const { beds, patients, addData } = useClinic();
  const [selectedBed, setSelectedBed] = useState<any>(null);

  const handleSave = async (data: any) => {
    await addData("internments", data);
    setSelectedBed(null);
  };

  return (
    <div style={{ padding: 20 }}>
      <SectionHeader title="GESTÃO DE INTERNAMENTO" />
      
      {selectedBed ? (
        <RegistroInternacao
          bed={selectedBed}
          patients={patients}
          onSave={handleSave}
          onCancel={() => setSelectedBed(null)}
        />
      ) : (
        <>
          <MapaLeitos beds={beds} onSelect={setSelectedBed} />
          <MonitoramentoSinais />
        </>
      )}
    </div>
  );
};
