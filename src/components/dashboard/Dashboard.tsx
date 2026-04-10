import React, { useState, useEffect, useMemo } from "react";
import { G } from "../../constants";
import { useClinic } from "../../context/ClinicContext";
import { Dot } from "../ui/Dot";
import { ResumoEstatistico } from "./ResumoEstatistico";
import { AtividadeRecente } from "./AtividadeRecente";
import { GraficoFluxo } from "./GraficoFluxo";
import { AlertasCriticos } from "./AlertasCriticos";
import { AtalhosRapidos } from "./AtalhosRapidos";

export const Dashboard = ({ setTab }: { setTab: (tab: string) => void }) => {
  const {
    patients,
    appointments,
    labResults,
    beds,
    invoices,
  } = useClinic();

  const [liveTime, setLiveTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setLiveTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const activePatients = useMemo(
    () => patients.filter((p: any) => p.tipo === "Paciente" && p.status !== "Alta Completa"),
    [patients]
  );

  const triageQueue = useMemo(
    () =>
      appointments
        .filter((a: any) => ["Aguarda", "Confirmada", "Em curso"].includes(a.status))
        .sort((a: any, b: any) =>
          String(a.time || "99:99").localeCompare(String(b.time || "99:99"))
        ),
    [appointments]
  );

  const criticalLabs = useMemo(() => labResults.filter((r: any) => r.alert), [labResults]);

  const bedsOccupied = useMemo(() => beds.filter((b: any) => b.status === "Ocupada").length, [beds]);

  const invoiceTotals = useMemo(() => {
    const total = invoices.reduce((sum: number, inv: any) => sum + (inv.total || 0), 0);
    const paid = invoices.reduce((sum: number, inv: any) => sum + (inv.pago || 0), 0);
    return { total, paid };
  }, [invoices]);

  const collectionRate =
    invoiceTotals.total > 0 ? Math.round((invoiceTotals.paid / invoiceTotals.total) * 100) : 0;

  return (
    <div
      style={{
        padding: 12,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        height: "100%",
        overflowY: "auto",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          flexWrap: "wrap",
          padding: "8px 12px",
          background: "rgba(6,4,0,0.88)",
          border: `1px solid ${G.border}`,
          borderRadius: 2,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Dot col={G.green} pulse />
          <span
            style={{
              fontFamily: "Orbitron",
              fontSize: 8,
              color: G.green,
              letterSpacing: 1.5,
            }}
          >
            CENTRAL DE COMANDO FIREBASE
          </span>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              fontFamily: "Orbitron",
              fontSize: 8,
              color: G.goldL,
              letterSpacing: 1.2,
            }}
          >
            {liveTime.toLocaleTimeString("pt-PT")}
          </span>
        </div>
      </div>

      <ResumoEstatistico
        activePatients={activePatients.length}
        totalPatients={patients.length}
        triageQueue={triageQueue.length}
        criticalLabs={criticalLabs.length}
        bedsOccupied={bedsOccupied}
        totalBeds={beds.length}
        collectionRate={collectionRate}
      />

      <AtalhosRapidos setTab={setTab} />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))",
          gap: 10,
          alignItems: "start",
        }}
      >
        <GraficoFluxo />
        <AtividadeRecente triageQueue={triageQueue} setTab={setTab} />
        <AlertasCriticos criticalLabs={criticalLabs} />
      </div>
    </div>
  );
};
