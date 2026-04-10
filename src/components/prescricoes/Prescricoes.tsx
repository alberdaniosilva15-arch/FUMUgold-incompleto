import React, { useState } from "react";
import { useClinic } from "../../context/ClinicContext";
import { SectionHeader } from "../ui/SectionHeader";
import { ListaReceitas } from "./ListaReceitas";
import { NovaReceita } from "./NovaReceita";
import { EstoqueMedicamentos } from "./EstoqueMedicamentos";

export const Prescricoes = () => {
  const { prescriptions, patients, addData } = useClinic();
  const [isAdding, setIsAdding] = useState(false);

  const handleSave = async (data: any) => {
    await addData("prescriptions", data);
    setIsAdding(false);
  };

  return (
    <div style={{ padding: 20 }}>
      <SectionHeader
        title="PRESCRIÇÕES E FARMÁCIA"
        actionLabel="NOVA PRESCRIÇÃO"
        action={() => setIsAdding(true)}
      />

      {isAdding ? (
        <NovaReceita
          patients={patients}
          onSave={handleSave}
          onCancel={() => setIsAdding(false)}
        />
      ) : (
        <>
          <ListaReceitas prescriptions={prescriptions} />
          <EstoqueMedicamentos />
        </>
      )}
    </div>
  );
};
