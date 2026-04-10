import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

export const DashboardEstatistico: React.FC = () => {
  const data = [
    { name: "Seg", pacientes: 45, faturamento: 4500 },
    { name: "Ter", pacientes: 52, faturamento: 5200 },
    { name: "Qua", pacientes: 48, faturamento: 4800 },
    { name: "Qui", pacientes: 61, faturamento: 6100 },
    { name: "Sex", pacientes: 55, faturamento: 5500 },
    { name: "Sáb", pacientes: 30, faturamento: 3000 },
    { name: "Dom", pacientes: 10, faturamento: 1000 },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
      <Panel style={{ padding: 20 }}>
        <div style={{ fontFamily: "Orbitron", fontSize: 10, color: G.gold, marginBottom: 20 }}>FLUXO DE PACIENTES (SEMANAL)</div>
        <div style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorPac" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={G.gold} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={G.gold} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={G.border} opacity={0.1} />
              <XAxis dataKey="name" stroke={G.dim} fontSize={10} />
              <YAxis stroke={G.dim} fontSize={10} />
              <Tooltip 
                contentStyle={{ background: G.bg, border: `1px solid ${G.gold}`, fontFamily: "Rajdhani" }}
                itemStyle={{ color: G.gold }}
              />
              <Area type="monotone" dataKey="pacientes" stroke={G.gold} fillOpacity={1} fill="url(#colorPac)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <Panel style={{ padding: 20 }}>
        <div style={{ fontFamily: "Orbitron", fontSize: 10, color: G.teal, marginBottom: 20 }}>FATURAMENTO ESTIMADO (SEMANAL)</div>
        <div style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorFat" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={G.teal} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={G.teal} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={G.border} opacity={0.1} />
              <XAxis dataKey="name" stroke={G.dim} fontSize={10} />
              <YAxis stroke={G.dim} fontSize={10} />
              <Tooltip 
                contentStyle={{ background: G.bg, border: `1px solid ${G.teal}`, fontFamily: "Rajdhani" }}
                itemStyle={{ color: G.teal }}
              />
              <Area type="monotone" dataKey="faturamento" stroke={G.teal} fillOpacity={1} fill="url(#colorFat)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    </div>
  );
};
