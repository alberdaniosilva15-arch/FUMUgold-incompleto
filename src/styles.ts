export const STYLE = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Orbitron:wght@400;500;700;900&family=Rajdhani:wght@300;400;500;600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0;scrollbar-width:thin;scrollbar-color:#D4AF37 #080600;}
::-webkit-scrollbar{width:4px;height:4px;}::-webkit-scrollbar-track{background:#080600;}::-webkit-scrollbar-thumb{background:#D4AF37;border-radius:2px;}
body{background:#040301;}input,textarea,select{outline:none;}button{cursor:pointer;border:none;}
@keyframes shimmer{0%{background-position:-300% center;}100%{background-position:300% center;}}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
@keyframes fadeIn{from{opacity:0;}to{opacity:1;}}
@keyframes pulseRed{0%,100%{box-shadow:0 0 6px #FF2525,0 0 18px rgba(255,37,37,0.2);}50%{box-shadow:0 0 16px #FF2525,0 0 36px rgba(255,37,37,0.5);}}
@keyframes float{0%,100%{transform:translateY(0);}50%{transform:translateY(-5px);}}
@keyframes blink{0%,100%{opacity:1;}50%{opacity:0.3;}}
@keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}
@keyframes scanLine{0%{top:-5%;}100%{top:105%;}}
@keyframes pulse{0%,100%{transform:scale(1);}50%{transform:scale(1.04);}}
.shimmer{background:linear-gradient(90deg,#8B6914 20%,#F5D060 50%,#8B6914 80%);background-size:300%;animation:shimmer 4s linear infinite;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;}
.blink{animation:blink 2s ease-in-out infinite;}
.fade-in{animation:fadeIn 0.4s ease;}
.fade-up{animation:fadeUp 0.4s ease;}
.float{animation:float 4s ease-in-out infinite;}
.gold-border{border:1px solid rgba(212,175,55,0.35);}
@keyframes glitch{0%,100%{clip-path:inset(40% 0 61% 0);transform:translate(-2px,0);}20%{clip-path:inset(92% 0 1% 0);transform:translate(1px,0);}60%{clip-path:inset(25% 0 58% 0);transform:translate(-1px,0);}80%{clip-path:inset(54% 0 7% 0);transform:translate(0,0);}}
@keyframes borderFlow{0%,100%{opacity:0.3;}50%{opacity:1;}}
@keyframes holoPulse{0%,100%{opacity:0.5;box-shadow:0 0 20px rgba(212,175,55,0.1);}50%{opacity:0.9;box-shadow:0 0 60px rgba(212,175,55,0.35),0 0 100px rgba(212,175,55,0.1);}}
@keyframes neuralPulse{0%,100%{opacity:0.04;}50%{opacity:0.22;}}
@keyframes rotateHex{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}
@keyframes breathe{0%,100%{transform:scale(1);}50%{transform:scale(1.06);}}
@keyframes countReveal{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:translateY(0);}}
@keyframes scanPulse{0%{opacity:0.6;transform:scaleX(1);}50%{opacity:1;transform:scaleX(1.02);}100%{opacity:0.6;transform:scaleX(1);}}
@keyframes borderGlow{0%,100%{border-color:rgba(212,175,55,0.2);box-shadow:none;}50%{border-color:rgba(212,175,55,0.8);box-shadow:0 0 12px rgba(212,175,55,0.3);}}
@keyframes particleOrbit{from{transform:rotate(0deg) translateX(60px) rotate(0deg);}to{transform:rotate(360deg) translateX(60px) rotate(-360deg);}}
@keyframes typeOn{from{width:0;overflow:hidden;}to{width:100%;overflow:hidden;}}
@keyframes entryReveal{0%{opacity:0;transform:translateY(30px) scale(0.96);}100%{opacity:1;transform:translateY(0) scale(1);}}
@keyframes sidePulse{0%,100%{box-shadow:inset 2px 0 8px rgba(212,175,55,0.0);}50%{box-shadow:inset 2px 0 8px rgba(212,175,55,0.15);}}
@keyframes hologramScan{0%{top:-10%;}50%{top:110%;}100%{top:-10%;}}
.panel-hover:hover{border-color:rgba(212,175,55,0.45)!important;box-shadow:0 0 20px rgba(212,175,55,0.08);}
`;
