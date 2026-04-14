import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";

export const CalendarioMensal: React.FC = () => {
  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const weekDays = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];

  return (
    <Panel style={{ padding: 15, minHeight: 400 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 5 }}>
        {weekDays.map((wd) => (
          <div
            key={wd}
            style={{
              textAlign: "center",
              fontFamily: "Orbitron",
              fontSize: 8,
              color: G.dim,
              padding: "10px 0",
            }}
          >
            {wd}
          </div>
        ))}
        {days.map((d) => (
          <div
            key={d}
            style={{
              aspectRatio: "1/1",
              border: `1px solid ${G.border}15`,
              padding: 5,
              display: "flex",
              flexDirection: "column",
              gap: 4,
              background: d === 28 ? `${G.gold}10` : "transparent",
              borderColor: d === 28 ? G.gold : `${G.border}15`,
            }}
          >
            <span
              style={{
                fontFamily: "Orbitron",
                fontSize: 9,
                color: d === 28 ? G.gold : G.dim,
              }}
            >
              {d}
            </span>
            {d % 5 === 0 && (
              <div
                style={{
                  height: 3,
                  width: "100%",
                  background: G.gold,
                  borderRadius: 2,
                  opacity: 0.6,
                }}
              />
            )}
            {d % 7 === 0 && (
              <div
                style={{
                  height: 3,
                  width: "60%",
                  background: G.teal,
                  borderRadius: 2,
                  opacity: 0.6,
                }}
              />
            )}
          </div>
        ))}
      </div>
    </Panel>
  );
};
