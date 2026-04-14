import React, { useState } from "react";
import { G, DISEASES } from "../../constants";
import { useClinic } from "../../context/ClinicContext";
import { Modal } from "../ui/Modal";
import { GInput } from "../ui/GInput";
import { GSelect } from "../ui/GSelect";
import { GButton } from "../ui/GButton";
import { ListaPacientes } from "./ListaPacientes";
import { FichaPaciente } from "./FichaPaciente";
import { HistoricoClinico } from "./HistoricoClinico";
import { ExamesAnexos } from "./ExamesAnexos";

export const Pacientes = () => {
  const { patients, viewPatient3D, addData } = useClinic();
  const [sel, setSel] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPatient, setNewPatient] = useState({
    nome: "",
    idade: "",
    diag: "",
    diagKey: "",
    status: "Ativo",
    cor: G.gold,
    initials: "",
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const initials = newPatient.nome
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
    await addData("patients", { ...newPatient, initials });
    setIsModalOpen(false);
    setNewPatient({
      nome: "",
      idade: "",
      diag: "",
      diagKey: "",
      status: "Ativo",
      cor: G.gold,
      initials: "",
    });
  };

  const P = sel ? patients.find((p: any) => p.id === sel) : null;

  return (
    <div style={{ display: "flex", gap: 10, height: "100%", padding: 10 }}>
      <ListaPacientes
        patients={patients}
        sel={sel}
        setSel={setSel}
        onAdd={() => setIsModalOpen(true)}
      />

      <div style={{ flex: 1 }}>
        {P ? (
          <FichaPaciente patient={P} onView3D={viewPatient3D}>
            <HistoricoClinico patient={P} />
            <ExamesAnexos patient={P} />
          </FichaPaciente>
        ) : (
          <div
            style={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: G.dim,
              fontFamily: "Rajdhani",
              textAlign: "center",
              flexDirection: "column",
              gap: 15,
            }}
          >
            <div style={{ fontSize: 48, opacity: 0.2 }}>👤</div>
            <div>SELECIONE UM PACIENTE PARA VISUALIZAR O PRONTUÁRIO COMPLETO</div>
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="REGISTRAR NOVO PACIENTE"
      >
        <form onSubmit={handleAdd} style={{ display: "flex", flexDirection: "column", gap: 15 }}>
          <GInput
            label="NOME COMPLETO"
            required
            value={newPatient.nome}
            onChange={(e) => setNewPatient({ ...newPatient, nome: e.target.value })}
            placeholder="Ex: João Silva"
          />
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 15 }}>
            <GInput
              label="IDADE"
              type="number"
              required
              value={newPatient.idade}
              onChange={(e) => setNewPatient({ ...newPatient, idade: e.target.value })}
            />
            <GSelect
              label="STATUS INICIAL"
              value={newPatient.status}
              onChange={(e) =>
                setNewPatient({
                  ...newPatient,
                  status: e.target.value,
                  cor: e.target.value === "Crítico" ? G.red : G.gold,
                })
              }
              options={[
                { value: "Ativo", label: "Ativo" },
                { value: "Crítico", label: "Crítico" },
                { value: "Estável", label: "Estável" },
              ]}
            />
          </div>

          <GSelect
            label="DIAGNÓSTICO PRELIMINAR"
            required
            value={newPatient.diagKey}
            onChange={(e) => {
              const k = e.target.value;
              setNewPatient({ ...newPatient, diagKey: k, diag: DISEASES[k]?.label || "" });
            }}
            options={[
              { value: "", label: "Selecione uma patologia..." },
              ...Object.entries(DISEASES).map(([k, v]) => ({ value: k, label: v.label })),
            ]}
          />

          <GButton type="submit" style={{ marginTop: 10 }}>
            CONFIRMAR REGISTRO
          </GButton>
        </form>
      </Modal>
    </div>
  );
};
