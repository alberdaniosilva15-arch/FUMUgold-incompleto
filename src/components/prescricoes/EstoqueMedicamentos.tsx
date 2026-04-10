import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { Badge } from "../ui/Badge";

export const EstoqueMedicamentos: React.FC = () => {
  const stock = [
    { name: "Amoxicilina 500mg", qty: 150, unit: "caps", status: "OK" },
    { name: "Paracetamol 750mg", qty: 240, unit: "tabs", status: "OK" },
    { name: "Ibuprofeno 600mg", qty: 12, unit: "tabs", status: "CRÍTICO" },
    { name: "Dipirona 500mg/ml", qty: 45, unit: "frascos", status: "BAIXO" },
    { name: "Omeprazol 20mg", qty: 180, unit: "caps", status: "OK" },
  ];

  return (
    <Panel style={{ padding: 0, marginTop: 20 }}>
      <div style={{ padding: 15, fontFamily: "Orbitron", fontSize: 10, color: G.dim, borderBottom: `1px solid ${G.border}33` }}>
        CONTROLE DE ESTOQUE
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Rajdhani" }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${G.border}`, background: `${G.gold}05` }}>
            {["MEDICAMENTO", "QUANTIDADE", "UNIDADE", "STATUS"].map((h) => (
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
          {stock.map((s, i) => (
            <tr key={i} style={{ borderBottom: `1px solid ${G.border}15` }}>
              <td style={{ padding: 12, fontWeight: 600, color: G.text }}>{s.name}</td>
              <td style={{ padding: 12, color: s.status === "CRÍTICO" ? G.red : G.gold, fontFamily: "Orbitron", fontSize: 11 }}>
                {s.qty}
              </td>
              <td style={{ padding: 12, color: G.dimL }}>{s.unit}</td>
              <td style={{ padding: 12 }}>
                <Badge
                  text={s.status}
                  col={s.status === "CRÍTICO" ? G.red : s.status === "BAIXO" ? G.amber : G.green}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
};
