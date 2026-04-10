import React, { useState, useEffect, useContext, createContext } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { DISEASES } from "../constants";

const ClinicCtx = createContext<any>(null);

export function ClinicProvider({ children, setTab, threeRef }: any) {
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [labResults, setLabResults] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [beds, setBeds] = useState([]);
  const [staff, setStaff] = useState([]);
  const [messages, setMessages] = useState([]);
  const [surgeries, setSurgeries] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [integrations, setIntegrations] = useState({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const collections = [
      { name: "patients", setter: setPatients },
      { name: "appointments", setter: setAppointments },
      { name: "labResults", setter: setLabResults },
      { name: "prescriptions", setter: setPrescriptions },
      { name: "invoices", setter: setInvoices },
      { name: "beds", setter: setBeds },
      { name: "staff", setter: setStaff },
      { name: "messages", setter: setMessages },
      { name: "surgeries", setter: setSurgeries },
      { name: "notifications", setter: setNotifications },
    ];

    const unsubscribes = collections.map((col) => {
      return onSnapshot(
        collection(db, col.name),
        (snapshot) => {
          const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
          col.setter(data);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, col.name)
      );
    });

    setLoaded(true);
    return () => unsubscribes.forEach((unsub) => unsub());
  }, []);

  const addNotification = async (type: string, msg: string) => {
    try {
      await addDoc(collection(db, "notifications"), {
        type,
        msg,
        time: new Date().toLocaleTimeString("pt-PT", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        read: false,
        createdAt: new Date(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "notifications");
    }
  };

  const addData = async (col: string, data: any) => {
    try {
      await addDoc(collection(db, col), { ...data, createdAt: new Date() });
      addNotification("SUCCESS", `Novo registro em ${col} adicionado.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, col);
    }
  };

  const updateData = async (col: string, id: string, data: any) => {
    try {
      await updateDoc(doc(db, col, id), data);
      addNotification("INFO", `Registro em ${col} atualizado.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, col);
    }
  };

  const deleteData = async (col: string, id: string) => {
    try {
      await deleteDoc(doc(db, col, id));
      addNotification("WARNING", `Registro em ${col} removido.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, col);
    }
  };

  const viewPatient3D = (patient: any) => {
    if (!patient || !patient.diagKey) return;
    const d = (DISEASES as any)[patient.diagKey];
    if (!d) return;
    setTab("holografia");
    setTimeout(() => {
      threeRef.current?.highlight(d.parts, d.sevC);
    }, 500);
  };

  return (
    <ClinicCtx.Provider
      value={{
        patients,
        setPatients,
        appointments,
        setAppointments,
        labResults,
        setLabResults,
        prescriptions,
        setPrescriptions,
        invoices,
        setInvoices,
        beds,
        setBeds,
        staff,
        setStaff,
        messages,
        setMessages,
        surgeries,
        setSurgeries,
        notifications,
        setNotifications,
        integrations,
        setIntegrations,
        addNotification,
        addData,
        updateData,
        deleteData,
        viewPatient3D,
        loaded,
      }}
    >
      {children}
    </ClinicCtx.Provider>
  );
}

export const useClinic = () => useContext(ClinicCtx);
