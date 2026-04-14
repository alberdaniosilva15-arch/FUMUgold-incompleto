import React, { useState } from "react";
import { useClinic } from "../../context/ClinicContext";
import { SectionHeader } from "../ui/SectionHeader";
import { ListaExames } from "./ListaExames";
import { ResultadoExame } from "./ResultadoExame";
import { UploadLaudo } from "./UploadLaudo";

export const Laboratorio = () => {
  const { labResults, addData } = useClinic();
  const [selectedResult, setSelectedResult] = useState<any>(null);
  const [isAdding, setIsAdding] = useState(false);

  const handleSave = async (data: any) => {
    await addData("labResults", data);
    setIsAdding(false);
  };

  return (
    <div style={{ padding: 20 }}>
      <SectionHeader
        title="RESULTADOS LABORATORIAIS"
        actionLabel="NOVO EXAME"
        action={() => setIsAdding(true)}
      />

      {isAdding ? (
        <UploadLaudo onSave={handleSave} onCancel={() => setIsAdding(false)} />
      ) : selectedResult ? (
        <ResultadoExame
          result={selectedResult}
          onClose={() => setSelectedResult(null)}
        />
      ) : (
        <ListaExames labResults={labResults} onView={setSelectedResult} />
      )}
    </div>
  );
};
