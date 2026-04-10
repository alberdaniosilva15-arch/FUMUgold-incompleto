import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { SectionHeader } from "../ui/SectionHeader";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

const data = [
  { name: "08:00", value: 12 },
  { name: "10:00", value: 25 },
  { name: "12:00", value: 18 },
  { name: "14:00", value: 32 },
  { name: "16:00", value: 28 },
  { name: "18:00", value: 15 },
];

export const GraficoFluxo: React.FC = () => {
  return (
    <Panel style={{ padding: 14, minHeight: 300 }}>
      <SectionHeader title="Fluxo de Atendimento (24h)" />
      <div style={{ height: 220, width: "100%", marginTop: 20 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={G.gold} stopOpacity={0.3} />
                <stop offset="95%" stopColor={G.gold} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={G.border} opacity={0.1} vertical={false} />
            <XAxis
              dataKey="name"
              stroke={G.dim}
              fontSize={10}
              tickLine={false}
              axisLine={false}
              fontFamily="Orbitron"
            />
            <YAxis
              stroke={G.dim}
              fontSize={10}
              tickLine={false}
              axisLine={false}
              fontFamily="Orbitron"
            />
            <Tooltip
              contentStyle={{
                background: G.bg,
                border: `1px solid ${G.border}`,
                borderRadius: 4,
                fontFamily: "Rajdhani",
                fontSize: 12,
              }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={G.gold}
              fillOpacity={1}
              fill="url(#colorValue)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
};
