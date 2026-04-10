import React, { useState } from "react";
import { SectionHeader } from "../ui/SectionHeader";
import { DashboardEstatistico } from "./DashboardEstatistico";
import { RelatoriosOperacionais } from "./RelatoriosOperacionais";
import { PrevisaoDemanda } from "./PrevisaoDemanda";
import { G } from "../../constants";

export const Analytics = () => {
  const [view, setView] = useState<"dashboard" | "operacional" | "previsao">("dashboard");

  return (
    <div style={{ padding: 20 }}>
      <SectionHeader title="ANALYTICS E INTELIGÊNCIA" />
      
      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <button
          onClick={() => setView("dashboard")}
          style={{
            background: view === "dashboard" ? G.gold : "transparent",
            color: view === "dashboard" ? G.bg : G.gold,
            border: `1px solid ${G.gold}`,
            padding: "8px 16px",
            fontFamily: "Orbitron",
            fontSize: 10,
            cursor: "pointer",
            fontWeight: 700,
            transition: "all 0.3s ease",
          }}
        >
          DASHBOARD ESTATÍSTICO
        </button>
        <button
          onClick={() => setView("operacional")}
          style={{
            background: view === "operacional" ? G.gold : "transparent",
            color: view === "operacional" ? G.bg : G.gold,
            border: `1px solid ${G.gold}`,
            padding: "8px 16px",
            fontFamily: "Orbitron",
            fontSize: 10,
            cursor: "pointer",
            fontWeight: 700,
            transition: "all 0.3s ease",
          }}
        >
          RELATÓRIOS OPERACIONAIS
        </button>
        <button
          onClick={() => setView("previsao")}
          style={{
            background: view === "previsao" ? G.gold : "transparent",
            color: view === "previsao" ? G.bg : G.gold,
            border: `1px solid ${G.gold}`,
            padding: "8px 16px",
            fontFamily: "Orbitron",
            fontSize: 10,
            cursor: "pointer",
            fontWeight: 700,
            transition: "all 0.3s ease",
          }}
        >
          PREVISÃO DEMANDA
        </button>
      </div>

      {view === "dashboard" ? (
        <DashboardEstatistico />
      ) : view === "operacional" ? (
        <RelatoriosOperacionais />
      ) : (
        <PrevisaoDemanda />
      )}
    </div>
  );
};
