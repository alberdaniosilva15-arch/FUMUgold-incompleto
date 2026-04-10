import React, { useState } from "react";
import { useClinic } from "../../context/ClinicContext";
import { SectionHeader } from "../ui/SectionHeader";
import { ChatInterno } from "./ChatInterno";
import { NotificacoesSistema } from "./NotificacoesSistema";
import { MuralAvisos } from "./MuralAvisos";
import { G } from "../../constants";

export const Comunicacao = () => {
  const { messages } = useClinic();
  const [view, setView] = useState<"chat" | "notificacoes" | "mural">("chat");

  return (
    <div style={{ padding: 20 }}>
      <SectionHeader title="COMUNICAÇÕES INTERNAS" />
      
      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <button
          onClick={() => setView("chat")}
          style={{
            background: view === "chat" ? G.gold : "transparent",
            color: view === "chat" ? G.bg : G.gold,
            border: `1px solid ${G.gold}`,
            padding: "8px 16px",
            fontFamily: "Orbitron",
            fontSize: 10,
            cursor: "pointer",
            fontWeight: 700,
            transition: "all 0.3s ease",
          }}
        >
          CHAT INTERNO
        </button>
        <button
          onClick={() => setView("notificacoes")}
          style={{
            background: view === "notificacoes" ? G.gold : "transparent",
            color: view === "notificacoes" ? G.bg : G.gold,
            border: `1px solid ${G.gold}`,
            padding: "8px 16px",
            fontFamily: "Orbitron",
            fontSize: 10,
            cursor: "pointer",
            fontWeight: 700,
            transition: "all 0.3s ease",
          }}
        >
          NOTIFICAÇÕES
        </button>
        <button
          onClick={() => setView("mural")}
          style={{
            background: view === "mural" ? G.gold : "transparent",
            color: view === "mural" ? G.bg : G.gold,
            border: `1px solid ${G.gold}`,
            padding: "8px 16px",
            fontFamily: "Orbitron",
            fontSize: 10,
            cursor: "pointer",
            fontWeight: 700,
            transition: "all 0.3s ease",
          }}
        >
          MURAL AVISOS
        </button>
      </div>

      {view === "chat" ? (
        <ChatInterno messages={messages} />
      ) : view === "notificacoes" ? (
        <NotificacoesSistema />
      ) : (
        <MuralAvisos />
      )}
    </div>
  );
};
