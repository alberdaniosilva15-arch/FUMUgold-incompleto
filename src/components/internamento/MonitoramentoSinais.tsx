import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { Badge } from "../ui/Badge";

export const MonitoramentoSinais: React.FC = () => {
  const monitoring = [
    { bed: "UTI-01", patient: "Marta Rocha", fc: 82, pa: "130/85", spo2: 97, temp: 36.8, alert: false },
    { bed: "UTI-02", patient: "Carlos Mendes", fc: 115, pa: "160/105", spo2: 92, temp: 38.5, alert: true },
    { bed: "ENF-04", patient: "Lúcia Santos", fc: 74, pa: "120/80", spo2: 99, temp: 36.6, alert: false },
  ];

  return (
    <Panel style={{ padding: 0, marginTop: 20 }}>
      <div style={{ padding: 15, fontFamily: "Orbitron", fontSize: 10, color: G.dim, borderBottom: `1px solid ${G.border}33` }}>
        MONITORAMENTO EM TEMPO REAL
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Rajdhani" }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${G.border}`, background: `${G.gold}05` }}>
            {["LEITO", "PACIENTE", "F.C", "P.A", "SpO2", "TEMP", "STATUS"].map((h) => (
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
          {monitoring.map((m, i) => (
            <tr key={i} style={{ borderBottom: `1px solid ${G.border}15`, background: m.alert ? `${G.red}08` : "transparent" }}>
              <td style={{ padding: 12, color: G.gold, fontFamily: "Orbitron", fontSize: 11 }}>{m.bed}</td>
              <td style={{ padding: 12, fontWeight: 600, color: G.text }}>{m.patient}</td>
              <td style={{ padding: 12, color: m.fc > 100 ? G.red : G.text }}>{m.fc} bpm</td>
              <td style={{ padding: 12, color: G.text }}>{m.pa}</td>
              <td style={{ padding: 12, color: m.spo2 < 95 ? G.red : G.text }}>{m.spo2}%</td>
              <td style={{ padding: 12, color: m.temp > 37.5 ? G.red : G.text }}>{m.temp}°C</td>
              <td style={{ padding: 12 }}>
                <Badge
                  text={m.alert ? "ALERTA" : "ESTÁVEL"}
                  col={m.alert ? G.red : G.green}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
};
