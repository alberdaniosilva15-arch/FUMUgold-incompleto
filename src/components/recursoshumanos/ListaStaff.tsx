import React from "react";
import { Panel } from "../ui/Panel";
import { G } from "../../constants/medical";

export const ListaStaff = ({ staff }: { staff: any[] }) => {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 15 }}>
      {staff.map((member) => (
        <Panel key={member.id} style={{ padding: 15 }}>
          <div style={{ display: "flex", gap: 15, alignItems: "center" }}>
            <div style={{ width: 50, height: 50, borderRadius: "50%", background: G.gold + "22", border: `1px solid ${G.gold}`, display: "flex", alignItems: "center", justifyContent: "center", color: G.gold, fontSize: 20 }}>
              {member.name[0]}
            </div>
            <div>
              <div style={{ color: G.text, fontWeight: 700, fontSize: 14 }}>{member.name}</div>
              <div style={{ color: G.gold, fontSize: 11, fontFamily: "Orbitron" }}>{member.role}</div>
              <div style={{ color: G.dim, fontSize: 11 }}>{member.specialty || "Geral"}</div>
            </div>
          </div>
          <div style={{ marginTop: 15, paddingTop: 10, borderTop: `1px solid ${G.border}`, display: "flex", justifyContent: "space-between" }}>
            <div style={{ color: G.dim, fontSize: 10 }}>STATUS: <span style={{ color: G.green }}>ATIVO</span></div>
            <div style={{ color: G.dim, fontSize: 10 }}>ID: {member.id.slice(0, 8)}</div>
          </div>
        </Panel>
      ))}
    </div>
  );
};
