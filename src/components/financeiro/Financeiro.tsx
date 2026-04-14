import React, { useState } from "react";
import { useClinic } from "../../context/ClinicContext";
import { SectionHeader } from "../ui/SectionHeader";
import { FluxoCaixa } from "./FluxoCaixa";
import { FaturamentoPacientes } from "./FaturamentoPacientes";
import { RelatoriosFinanceiros } from "./RelatoriosFinanceiros";
import { G } from "../../constants";

export const Financeiro = () => {
  const { invoices } = useClinic();
  const [view, setView] = useState<"fluxo" | "pacientes">("fluxo");

  return (
    <div style={{ padding: 20 }}>
      <SectionHeader title="GESTÃO FINANCEIRA" />
      
      <RelatoriosFinanceiros />

      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <button
          onClick={() => setView("fluxo")}
          style={{
            background: view === "fluxo" ? G.gold : "transparent",
            color: view === "fluxo" ? G.bg : G.gold,
            border: `1px solid ${G.gold}`,
            padding: "8px 16px",
            fontFamily: "Orbitron",
            fontSize: 10,
            cursor: "pointer",
            fontWeight: 700,
            transition: "all 0.3s ease",
          }}
        >
          FLUXO DE CAIXA
        </button>
        <button
          onClick={() => setView("pacientes")}
          style={{
            background: view === "pacientes" ? G.gold : "transparent",
            color: view === "pacientes" ? G.bg : G.gold,
            border: `1px solid ${G.gold}`,
            padding: "8px 16px",
            fontFamily: "Orbitron",
            fontSize: 10,
            cursor: "pointer",
            fontWeight: 700,
            transition: "all 0.3s ease",
          }}
        >
          FATURAMENTO PACIENTES
        </button>
      </div>

      {view === "fluxo" ? (
        <FluxoCaixa />
      ) : (
        <FaturamentoPacientes invoices={invoices} />
      )}
    </div>
  );
};
