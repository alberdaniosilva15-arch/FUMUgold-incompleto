import React, { useState } from "react";
import { useClinic } from "../../context/ClinicContext";
import { SectionHeader } from "../ui/SectionHeader";
import { ListaStaff } from "./ListaStaff";
import { EscalaTrabalho } from "./EscalaTrabalho";
import { GestaoFolha } from "./GestaoFolha";
import { G } from "../../constants";

export const RecursosHumanos = () => {
  const { staff } = useClinic();
  const [view, setView] = useState<"lista" | "escala" | "folha">("lista");

  return (
    <div style={{ padding: 20 }}>
      <SectionHeader title="RECURSOS HUMANOS" />
      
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
          EQUIPA MÉDICA
        </button>
        <button
          onClick={() => setView("escala")}
          style={{
            background: view === "escala" ? G.gold : "transparent",
            color: view === "escala" ? G.bg : G.gold,
            border: `1px solid ${G.gold}`,
            padding: "8px 16px",
            fontFamily: "Orbitron",
            fontSize: 10,
            cursor: "pointer",
            fontWeight: 700,
            transition: "all 0.3s ease",
          }}
        >
          ESCALA PLANTÃO
        </button>
        <button
          onClick={() => setView("folha")}
          style={{
            background: view === "folha" ? G.gold : "transparent",
            color: view === "folha" ? G.bg : G.gold,
            border: `1px solid ${G.gold}`,
            padding: "8px 16px",
            fontFamily: "Orbitron",
            fontSize: 10,
            cursor: "pointer",
            fontWeight: 700,
            transition: "all 0.3s ease",
          }}
        >
          FOLHA PAGAMENTO
        </button>
      </div>

      {view === "lista" ? (
        <ListaStaff staff={staff} />
      ) : view === "escala" ? (
        <EscalaTrabalho />
      ) : (
        <GestaoFolha />
      )}
    </div>
  );
};
