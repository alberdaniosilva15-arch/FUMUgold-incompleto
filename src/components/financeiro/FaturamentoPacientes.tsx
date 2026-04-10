import React from "react";
import { Panel } from "../ui/Panel";
import { G } from "../../constants/medical";

export const FaturamentoPacientes = ({ invoices }: { invoices: any[] }) => {
  return (
    <Panel style={{ padding: 20 }}>
      <div style={{ color: G.gold, fontFamily: "Orbitron", fontSize: 12, marginBottom: 15 }}>FATURAS EMITIDAS</div>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: 10, color: G.dim, fontSize: 10, borderBottom: `1px solid ${G.border}` }}>PACIENTE</th>
            <th style={{ textAlign: "left", padding: 10, color: G.dim, fontSize: 10, borderBottom: `1px solid ${G.border}` }}>VALOR</th>
            <th style={{ textAlign: "left", padding: 10, color: G.dim, fontSize: 10, borderBottom: `1px solid ${G.border}` }}>STATUS</th>
          </tr>
        </thead>
        <tbody>
          {invoices.length === 0 ? (
            <tr>
              <td colSpan={3} style={{ padding: 20, textAlign: "center", color: G.dim }}>Nenhuma fatura encontrada.</td>
            </tr>
          ) : (
            invoices.map((inv) => (
              <tr key={inv.id}>
                <td style={{ padding: 10, color: G.text, fontSize: 12 }}>{inv.patientName}</td>
                <td style={{ padding: 10, color: G.text, fontSize: 12 }}>KZ {inv.amount}</td>
                <td style={{ padding: 10, color: inv.status === "paid" ? G.green : G.amber, fontSize: 10 }}>{inv.status.toUpperCase()}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </Panel>
  );
};
