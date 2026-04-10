import React from "react";
import { Panel } from "../ui/Panel";
import { G } from "../../constants/medical";

export const EscalaTrabalho = () => {
  const days = ["SEG", "TER", "QUA", "QUI", "SEX", "SAB", "DOM"];
  const shifts = ["MANHÃ (07:00 - 13:00)", "TARDE (13:00 - 19:00)", "NOITE (19:00 - 07:00)"];

  return (
    <Panel style={{ padding: 20, overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ padding: 10, border: `1px solid ${G.border}`, color: G.dim, fontSize: 10 }}>TURNO</th>
            {days.map(d => (
              <th key={d} style={{ padding: 10, border: `1px solid ${G.border}`, color: G.gold, fontSize: 10 }}>{d}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shifts.map(s => (
            <tr key={s}>
              <td style={{ padding: 10, border: `1px solid ${G.border}`, color: G.dim, fontSize: 10, fontWeight: 700 }}>{s}</td>
              {days.map(d => (
                <td key={d} style={{ padding: 10, border: `1px solid ${G.border}`, color: G.text, fontSize: 10, textAlign: "center" }}>
                  Equipa A
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
};
