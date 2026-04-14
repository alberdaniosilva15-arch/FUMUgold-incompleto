import React, { useState, useEffect, useRef } from "react";
import { onAuthStateChanged, signOut, signInWithPopup } from "firebase/auth";
import { auth, provider } from "./firebase";
import { G } from "./constants";
import { STYLE } from "./styles";
import { ClinicProvider, useClinic } from "./context/ClinicContext";

// Module Components
import { Dashboard } from "./components/dashboard/Dashboard";
import { Holografia } from "./components/holografia/Holografia";
import { Pacientes } from "./components/pacientes/Pacientes";
import { Agendamento } from "./components/agendamento/Agendamento";
import { Triagem } from "./components/triagem/Triagem";
import { Laboratorio } from "./components/laboratorio/Laboratorio";
import { Prescricoes } from "./components/prescricoes/Prescricoes";
import { Internamento } from "./components/internamento/Internamento";
import { Financeiro } from "./components/financeiro/Financeiro";
import { RecursosHumanos } from "./components/recursoshumanos/RecursosHumanos";
import { Comunicacao } from "./components/comunicacao/Comunicacao";
import { Analytics } from "./components/analytics/Analytics";
import { IAAssistente } from "./components/ia/IAAssistente";

/* ── APP INNER ── */

function AppInner({ tab, setTab, threeRef, session, onLogout }: any) {
  const [sideOpen, setSideOpen] = useState(true);
  const [time, setTime] = useState(new Date());
  const [uiScale] = useState(1.08);

  const { notifications, loaded } = useClinic();

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  if (!loaded) return <div style={{ background: G.bg, height: "100vh" }} />;

  const unreadCount = notifications.filter((n: any) => !n.read).length;

  const NAV = [
    {id:'dashboard',label:'Dashboard',ic:'◇',group:'main'},
    {id:'holografia',label:'Holografia 3D',ic:'⬡',group:'main'},
    {id:'pacientes',label:'Pacientes',ic:'◈',group:'clinico'},
    {id:'agendamento',label:'Agendamento',ic:'📅',group:'clinico'},
    {id:'triagem',label:'Triagem',ic:'🩺',group:'clinico'},
    {id:'laboratorio',label:'Laboratório',ic:'🔬',group:'clinico'},
    {id:'prescricoes',label:'Prescrições',ic:'💊',group:'clinico'},
    {id:'internamento',label:'Internamento',ic:'🛌',group:'clinico'},
    {id:'financeiro',label:'Financeiro',ic:'💰',group:'admin'},
    {id:'recursoshumanos',label:'Recursos Humanos',ic:'👥',group:'admin'},
    {id:'comunicacao',label:'Comunicação',ic:'✉️',group:'admin'},
    {id:'analytics',label:'Analytics',ic:'📊',group:'advanced'},
    {id:'ia',label:'ARIA · IA Clínica',ic:'🤖',group:'advanced'},
  ];

  const groups = { main:'PRINCIPAL', clinico:'CLÍNICO', admin:'ADMIN', advanced:'AVANÇADO' };
  const W = sideOpen ? 185 : 54;

  const renderTab = () => {
    switch(tab) {
      case 'dashboard': return <Dashboard setTab={setTab}/>;
      case 'holografia': return <Holografia threeRef={threeRef}/>;
      case 'pacientes': return <Pacientes/>;
      case 'agendamento': return <Agendamento/>;
      case 'triagem': return <Triagem/>;
      case 'laboratorio': return <Laboratorio/>;
      case 'prescricoes': return <Prescricoes/>;
      case 'internamento': return <Internamento/>;
      case 'financeiro': return <Financeiro/>;
      case 'recursoshumanos': return <RecursosHumanos/>;
      case 'comunicacao': return <Comunicacao/>;
      case 'analytics': return <Analytics/>;
      case 'ia': return <IAAssistente/>;
      default: return <Dashboard setTab={setTab}/>;
    }
  };

  return(
    <div style={{width:'100%',height:'100vh',background:G.bg,color:G.text,
      fontFamily:'Rajdhani,sans-serif',display:'flex',flexDirection:'column',overflow:'hidden',zoom:uiScale}}>
      <style>{STYLE}</style>

      <header style={{height:50,background:`linear-gradient(90deg,#060400,#0C0800,#060400)`,
        borderBottom:`1px solid ${G.border}`,display:'flex',alignItems:'center',
        padding:'0 14px',gap:12,flexShrink:0,position:'relative',zIndex:100}}>
        <button onClick={()=>setSideOpen(o=>!o)}
          style={{background:'none',color:G.dim,fontSize:14,padding:'4px 6px',
            borderRadius:2,transition:'color 0.2s'}}>☰</button>

        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <svg width="30" height="30" viewBox="0 0 36 36">
            <polygon points="18,1 35,9.5 35,26.5 18,35 1,26.5 1,9.5" fill="none" stroke="#D4AF37" strokeWidth="1.5"/>
            <polygon points="18,7 30,13 30,23 18,29 6,23 6,13" fill="#D4AF3708" stroke="#F5D060" strokeWidth="0.8"/>
            <text x="18" y="23" textAnchor="middle" fill="#F5D060" fontSize="9" fontFamily="Cinzel" fontWeight="900">F</text>
          </svg>
          <div>
            <div className="shimmer" style={{fontFamily:'Cinzel',fontSize:14,fontWeight:700,letterSpacing:3}}>FUMUGOLD</div>
            <div style={{fontFamily:'Orbitron',fontSize:5.5,color:G.dim,letterSpacing:2.5,marginTop:-1}}>SISTEMA MÉDICO INTEGRADO</div>
          </div>
        </div>

        <div style={{marginLeft:'auto',display:'flex',gap:12,alignItems:'center'}}>
          <div style={{fontFamily:'Orbitron',fontSize:10,color:G.dim,letterSpacing:1}}>
            {time.toLocaleTimeString('pt-PT')}
          </div>
          <div style={{position:'relative'}}>
            <button style={{background:'none',fontSize:14,color:G.dim}}>🔔</button>
            {unreadCount>0 && <div style={{position:'absolute',top:-2,right:-2,width:14,height:14,borderRadius:'50%',background:G.red,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'Orbitron',fontSize:7,color:'white'}}>{unreadCount}</div>}
          </div>
          <div style={{display:'flex',alignItems:'center',gap:6,background:'rgba(212,175,55,0.06)',border:`1px solid ${G.border}`,borderRadius:20,padding:'4px 10px'}}>
            <div style={{fontFamily:'Rajdhani',fontSize:11,color:G.text,fontWeight:600}}>{session?.nome}</div>
          </div>
          <button onClick={onLogout} style={{fontFamily:'Orbitron',fontSize:7,padding:'5px 10px',background:'transparent',border:`1px solid ${G.red}44`,color:G.red,borderRadius:2}}>SAIR ⏻</button>
        </div>
      </header>

      <div style={{flex:1,display:'flex',overflow:'hidden'}}>
        <nav style={{width:W,flexShrink:0,background:`linear-gradient(180deg,#060400,#040200)`,
          borderRight:`1px solid ${G.border}`,overflowY:'auto',transition:'width 0.2s',zIndex:50}}>
          {Object.entries(groups).map(([gid, glabel]) => (
            <div key={gid}>
              {sideOpen && (
                <div style={{padding:'12px 14px 4px',fontSize:7,fontFamily:'Orbitron',color:G.dim,letterSpacing:2}}>
                  {glabel}
                </div>
              )}
              {NAV.filter(n => n.group === gid).map((item) => (
                <button key={item.id} onClick={() => setTab(item.id)}
                  style={{width:'100%',display:'flex',alignItems:'center',gap:sideOpen?10:0,padding:sideOpen?'9px 14px':'9px 0',justifyContent:sideOpen?'flex-start':'center',background:tab===item.id?`${G.gold}10`:'transparent',borderLeft:tab===item.id?`2px solid ${G.gold}`:'2px solid transparent',color:tab===item.id?G.gold:G.dim,textAlign:'left'}}>
                  <span style={{fontSize:13}}>{item.ic}</span>
                  {sideOpen&&<span style={{fontFamily:'Rajdhani',fontSize:12,fontWeight:600}}>{item.label}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div style={{flex:1,overflow:'hidden',position:'relative'}}>
          {renderTab()}
        </div>
      </div>
    </div>
  );
}

export default function FumuGold() {
  const [tab,setTab]=useState('dashboard');
  const [session,setSession]=useState(null);
  const [checkingAuth,setCheckingAuth]=useState(true);
  const [loggingIn, setLoggingIn] = useState(false);
  const threeRef=useRef(null);

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      if (user) {
        setSession({ uid: user.uid, email: user.email, nome: user.displayName || user.email });
      } else {
        setSession(null);
      }
      setCheckingAuth(false);
    });
  }, []);

  const handleLogin = async () => {
    if (loggingIn) return;
    setLoggingIn(true);
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      // Ignore common non-fatal errors
      if (error.code === 'auth/cancelled-popup-request') {
        console.warn('A login popup was already open.');
      } else if (error.code === 'auth/popup-closed-by-user') {
        console.warn('Login popup closed by user.');
      } else {
        console.error('Login error:', error);
      }
    } finally {
      setLoggingIn(false);
    }
  };

  if(checkingAuth) return null;

  // Se não houver sessão, mostramos uma tela de login simples (mock por enquanto)
  if(!session) {
    return (
      <div style={{height:'100vh',background:G.bg,display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:20}}>
        <h1 style={{color:G.gold,fontFamily:'Cinzel'}}>FUMUGOLD CRM</h1>
        <button 
          onClick={handleLogin} 
          disabled={loggingIn}
          style={{
            background: loggingIn ? G.dim : G.gold,
            color: G.bg,
            padding: '10px 20px',
            borderRadius: 2,
            fontFamily: 'Orbitron',
            fontSize: 12,
            cursor: loggingIn ? 'not-allowed' : 'pointer',
            opacity: loggingIn ? 0.7 : 1
          }}
        >
          {loggingIn ? 'PROCESSANDO...' : 'ENTRAR COM GOOGLE'}
        </button>
      </div>
    );
  }

  return (
    <ClinicProvider setTab={setTab} threeRef={threeRef}>
      <AppInner tab={tab} setTab={setTab} threeRef={threeRef} session={session}
        onLogout={async()=>{try{await signOut(auth);}catch(e){}setSession(null);}}/>
    </ClinicProvider>
  );
}
