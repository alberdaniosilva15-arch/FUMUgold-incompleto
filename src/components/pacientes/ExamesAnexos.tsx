import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { SectionHeader } from "../ui/SectionHeader";

interface ExamesAnexosProps {
  patient: any;
}

export const ExamesAnexos: React.FC<ExamesAnexosProps> = ({
  patient: P,
}) => {
  if (!P) return null;

  // Mock exams
  const exams = [
    { id: 1, name: "Raio-X Tórax", date: "10/03/2026", type: "IMAGEM" },
    { id: 2, name: "Hemograma Completo", date: "12/03/2026", type: "PDF" },
    { id: 3, name: "Ecocardiograma", date: "15/03/2026", type: "IMAGEM" },
  ];

  return (
    <Panel style={{ background: `${G.bg}44`, padding: 20 }}>
      <SectionHeader title="EXAMES E ANEXOS" />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {exams.map((ex) => (
          <div
            key={ex.id}
            style={{
              padding: 10,
              background: "rgba(212,175,55,0.05)",
              border: `1px solid ${G.border}33`,
              borderRadius: 2,
              cursor: "pointer",
              transition: "0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = G.gold)}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = `${G.border}33`)}
          >
            <div style={{ fontFamily: "Rajdhani", fontSize: 12, fontWeight: 700, color: G.gold }}>
              {ex.name}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5 }}>
              <span style={{ fontSize: 9, fontFamily: "Orbitron", color: G.dim }}>{ex.date}</span>
              <span style={{ fontSize: 9, fontFamily: "Orbitron", color: G.teal }}>{ex.type}</span>
            </div>
          </div>
        ))}
      </div>
      
      <div style={{ marginTop: 20 }}>
        <SectionHeader title="SINAIS VITAIS (REAL-TIME)" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <VitalStat label="BPM" val="72" col={G.red} />
          <VitalStat label="SPO2" val="98%" col={G.teal} />
          <VitalStat label="TEMP" val="36.6°" col={G.gold} />
          <VitalStat label="PRESSÃO" val="12/8" col={G.text} />
        </div>
      </div>
    </Panel>
  );
};

const VitalStat = ({ label, val, col }: { label: string; val: string; col: string }) => (
  <div
    style={{
      padding: 10,
      background: `${G.gold}05`,
      border: `1px solid ${G.gold}22`,
      textAlign: "center",
    }}
  >
    <div style={{ fontSize: 8, fontFamily: "Orbitron", color: G.dim }}>{label}</div>
    <div style={{ fontSize: 18, fontFamily: "Orbitron", color: col }}>{val}</div>
  </div>
);
