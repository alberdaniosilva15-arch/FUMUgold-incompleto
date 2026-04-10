import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { Badge } from "../ui/Badge";

export const HistoricoTriagem: React.FC = () => {
  const history = [
    { date: "2026-03-27", patient: "Maria Santos", temp: "38.2", pa: "130/90", fc: "88", spo2: "96", priority: "Laranja" },
    { date: "2026-03-27", patient: "João Silva", temp: "36.8", pa: "120/80", fc: "72", spo2: "98", priority: "Verde" },
    { date: "2026-03-26", patient: "Ana Costa", temp: "37.5", pa: "140/95", fc: "95", spo2: "94", priority: "Amarelo" },
  ];

  return (
    <Panel style={{ padding: 0, marginTop: 20 }}>
      <div style={{ padding: 15, fontFamily: "Orbitron", fontSize: 10, color: G.dim, borderBottom: `1px solid ${G.border}33` }}>
        HISTÓRICO RECENTE
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Rajdhani" }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${G.border}`, background: `${G.gold}05` }}>
            {["DATA", "PACIENTE", "SINAIS VITAIS", "PRIORIDADE"].map((h) => (
              <th
                key={h}
                style={{
                  padding: 12,
                  textAlign: "left",
                  fontSize: 10,
                  color: G.dim,
                  fontFamily: "Orbitron",
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {history.map((h, i) => (
            <tr key={i} style={{ borderBottom: `1px solid ${G.border}15` }}>
              <td style={{ padding: 12, color: G.gold, fontFamily: "Orbitron", fontSize: 11 }}>
                {h.date}
              </td>
              <td style={{ padding: 12, fontWeight: 600, color: G.text }}>{h.patient}</td>
              <td style={{ padding: 12, color: G.dimL, fontSize: 11 }}>
                T: {h.temp}°C | PA: {h.pa} | FC: {h.fc} | SpO2: {h.spo2}%
              </td>
              <td style={{ padding: 12 }}>
                <Badge
                  text={h.priority}
                  col={h.priority === "Laranja" ? G.amber : h.priority === "Amarelo" ? G.gold : G.green}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
};
