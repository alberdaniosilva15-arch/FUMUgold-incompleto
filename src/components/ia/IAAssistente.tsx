import React, { useState } from "react";
import { G } from "../../constants";
import { GInput } from "../ui/GInput";
import { GButton } from "../ui/GButton";

export const IAAssistente = () => {
  const [msgs, setMsgs] = useState([{ role: "assistant", content: "Olá! Sou a ARIA. Como posso ajudar hoje?" }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!input.trim() || loading) return;
    const newMsgs = [...msgs, { role: "user", content: input }];
    setMsgs(newMsgs);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "deepseek/deepseek-r1:free",
          messages: [{ role: "system", content: "Você é ARIA, assistente do FumuGold CRM." }, ...newMsgs],
        }),
      });
      const data = await res.json();
      setMsgs([...newMsgs, { role: "assistant", content: data.choices[0].message.content }]);
    } catch (e) {
      setMsgs([...newMsgs, { role: "assistant", content: "Erro ao conectar com a IA." }]);
    }
    setLoading(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: G.bg }}>
      <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
        {msgs.map((m, i) => (
          <div key={i} style={{ marginBottom: 15, textAlign: m.role === "user" ? "right" : "left" }}>
            <div
              style={{
                display: "inline-block",
                padding: "10px 15px",
                borderRadius: 8,
                background: m.role === "user" ? G.gold + "15" : G.teal + "15",
                border: `1px solid ${m.role === "user" ? G.gold : G.teal}44`,
                color: G.text,
                fontFamily: "Rajdhani",
                fontSize: 14,
                maxWidth: "80%",
              }}
            >
              {m.content}
            </div>
          </div>
        ))}
      </div>
      <div style={{ padding: 20, borderTop: `1px solid ${G.border}33`, display: "flex", gap: 10 }}>
        <GInput
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Pergunte à ARIA..."
          style={{ flex: 1 }}
        />
        <GButton
          onClick={send}
          style={{ width: 120 }}
        >
          {loading ? "..." : "ENVIAR"}
        </GButton>
      </div>
    </div>
  );
};
