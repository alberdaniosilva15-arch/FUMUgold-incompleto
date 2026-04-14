import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { Badge } from "../ui/Badge";

interface ListaDiariaProps {
  appointments: any[];
}

export const ListaDiaria: React.FC<ListaDiariaProps> = ({ appointments }) => {
  return (
    <Panel style={{ padding: 0 }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Rajdhani" }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${G.border}`, background: `${G.gold}05` }}>
            {["HORA", "PACIENTE", "MÉDICO", "ESPECIALIDADE", "STATUS"].map((h) => (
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
          {appointments.length === 0 ? (
            <tr>
              <td colSpan={5} style={{ padding: 40, textAlign: "center", color: G.dim }}>
                Nenhum agendamento para hoje.
              </td>
            </tr>
          ) : (
            appointments.map((a: any, i: number) => (
              <tr key={i} style={{ borderBottom: `1px solid ${G.border}15` }}>
                <td style={{ padding: 12, color: G.gold, fontFamily: "Orbitron", fontSize: 11 }}>
                  {a.time}
                </td>
                <td style={{ padding: 12, fontWeight: 600, color: G.text }}>{a.patient}</td>
                <td style={{ padding: 12, color: G.dimL }}>{a.doctor}</td>
                <td style={{ padding: 12, fontSize: 11, color: G.dim }}>{a.specialty}</td>
                <td style={{ padding: 12 }}>
                  <Badge
                    text={a.status}
                    col={a.status === "Confirmada" ? G.green : G.gold}
                  />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </Panel>
  );
};
