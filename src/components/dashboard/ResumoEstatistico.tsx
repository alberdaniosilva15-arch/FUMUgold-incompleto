import React from "react";
import { G } from "../../constants";
import { StatCard } from "../ui/StatCard";

interface ResumoGeralProps {
  activePatients: number;
  totalPatients: number;
  triageQueue: number;
  criticalLabs: number;
  bedsOccupied: number;
  totalBeds: number;
  collectionRate: number;
}

export const ResumoEstatistico: React.FC<ResumoGeralProps> = ({
  activePatients,
  totalPatients,
  triageQueue,
  criticalLabs,
  bedsOccupied,
  totalBeds,
  collectionRate,
}) => {
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <StatCard
        label="Pacientes Ativos"
        val={activePatients}
        sub={`${totalPatients} total`}
        ic="PS"
        col={G.gold}
        i={0}
      />
      <StatCard label="Fila Clínica" val={triageQueue} ic="Q" col={G.teal} i={1} />
      <StatCard label="Risco Elevado" val={criticalLabs} ic="!" col={G.red} i={2} />
      <StatCard
        label="Ocupação Camas"
        val={`${bedsOccupied}/${totalBeds}`}
        ic="BED"
        col={G.purple}
        i={3}
      />
      <StatCard label="Recebimento" val={`${collectionRate}%`} ic="$" col={G.green} i={4} />
    </div>
  );
};
