import React, { useState } from "react";
import { Panel } from "../ui/Panel";
import { G } from "../../constants/medical";

export const ChatInterno = ({ messages }: { messages: any[] }) => {
  const [msg, setMsg] = useState("");

  return (
    <Panel style={{ padding: 0, height: 500, display: "flex", flexDirection: "column" }}>
      <div style={{ flex: 1, padding: 20, overflowY: "auto", display: "flex", flexDirection: "column", gap: 15 }}>
        {messages.map((m) => (
          <div key={m.id} style={{ alignSelf: m.sender === "me" ? "flex-end" : "flex-start", maxWidth: "70%" }}>
            <div style={{ color: G.dim, fontSize: 9, marginBottom: 3 }}>{m.senderName}</div>
            <div style={{ background: m.sender === "me" ? G.gold + "22" : G.bg3, border: `1px solid ${G.border}`, padding: "8px 12px", borderRadius: 4, color: G.text, fontSize: 13 }}>
              {m.text}
            </div>
          </div>
        ))}
      </div>
      <div style={{ padding: 15, borderTop: `1px solid ${G.border}`, display: "flex", gap: 10 }}>
        <input
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          placeholder="Escreva uma mensagem..."
          style={{ flex: 1, background: G.bg, border: `1px solid ${G.border}`, color: G.text, padding: 10, borderRadius: 2 }}
        />
        <button style={{ background: G.gold, color: G.bg, border: "none", padding: "0 20px", fontFamily: "Orbitron", fontWeight: 700, cursor: "pointer" }}>
          ENVIAR
        </button>
      </div>
    </Panel>
  );
};
