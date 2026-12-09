// Rocket Wheels: game code (ported from the demo; see docs/DESIGN.md)
import {initAudio,setMuted,sfx,engine,setBoost} from './audio.js';
import {S,fromP,pl,createWorld,createCar,destroyCar,breakCar,resetCrates,updateCrates,wheelTouching} from './physics.js';
const $=q=>document.querySelector(q),PI=Math.PI;
const IC={
sound:'<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3zM15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
mute:'<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 9l6 6m0-6-6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
home:'<svg viewBox="0 0 24 24"><path d="M3 11 12 3l9 8v10h-6v-6H9v6H3z" fill="currentColor"/></svg>',
bulb:'<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-4 12.7V18h8v-3.3A7 7 0 0 0 12 2zM9 20h6v2H9z" fill="currentColor"/></svg>',
flag:'<svg viewBox="0 0 24 24"><path d="M5 2h2v20H5zM8 3h12l-3 4.5L20 12H8z" fill="currentColor"/></svg>',
garage:'<svg viewBox="0 0 24 24"><path d="M2 9 12 3l10 6v12h-3V11H5v10H2zM6 13h12v2H6zm0 3h12v2H6zm0 3h12v2H6z" fill="currentColor"/></svg>',
redo:'<svg viewBox="0 0 24 24"><path d="M12 5V1L7 6l5 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" fill="currentColor"/></svg>',
go:'<svg viewBox="0 0 24 24"><path d="M7 3l12 9-12 9z" fill="currentColor"/></svg>',
back:'<svg viewBox="0 0 24 24"><path d="M17 3 5 12l12 9z" fill="currentColor"/></svg>',
cw:'<svg viewBox="0 0 24 24"><path d="M12 5a7 7 0 1 0 7 7h-3a4 4 0 1 1-4-4v3l5-4.5L12 2z" fill="currentColor"/></svg>',
ccw:'<svg viewBox="0 0 24 24"><path transform="matrix(-1 0 0 1 24 0)" d="M12 5a7 7 0 1 0 7 7h-3a4 4 0 1 1-4-4v3l5-4.5L12 2z" fill="currentColor"/></svg>',
fire:'<svg viewBox="0 0 24 24"><path d="M12 1c1 4 7 6.5 7 13a7 7 0 0 1-14 0c0-3.5 2-6 3.5-7 0 2.5 1 3.5 2.2 3.5C10.7 7 10 4 12 1z" fill="currentColor"/></svg>',
lock:'<svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3h2v12H5V10zm2 0h6V7a3 3 0 0 0-6 0z" fill="currentColor"/></svg>',
car:'<svg viewBox="0 0 24 24"><path d="M2 15l2-5h6l3-3h5l4 8v3h-2a2.5 2.5 0 0 1-5 0H9a2.5 2.5 0 0 1-5 0H2z" fill="currentColor"/></svg>',
drop:'<svg viewBox="0 0 24 24"><path d="M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13z" fill="currentColor"/></svg>',
bolt:'<svg viewBox="0 0 24 24"><path d="M13 1 4 14h7l-1 9 9-13h-7z" fill="currentColor"/></svg>',
rim:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="12" cy="12" r="4" fill="currentColor"/></svg>',
tire:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="currentColor"/><circle cx="12" cy="12" r="5" fill="#000" opacity=".35"/></svg>',
engine:'<svg viewBox="0 0 24 24"><path d="M3 9h3V7h3V5h6v2h3l2 3h2v6h-2l-2 3H9l-3-3H3z" fill="currentColor"/></svg>',
wing:'<svg viewBox="0 0 24 24"><path d="M1 6h22v4H15l-2 8h-2l1-8H1z" fill="currentColor"/></svg>',
star:'<svg viewBox="0 0 24 24"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" fill="currentColor"/></svg>',
spring:'<svg viewBox="0 0 24 24"><path d="M3 2h18v3H3zM3 19h18v3H3zM6 7l12 2.5L6 12l12 2.5L6 17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>',
check:'<svg viewBox="0 0 24 24"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" fill="currentColor"/></svg>',
bigstar:'<svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z" fill="currentColor"/></svg>',
dice:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor"/><g fill="#333"><circle cx="8" cy="8" r="1.8"/><circle cx="16" cy="16" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="16" cy="8" r="1.8"/><circle cx="8" cy="16" r="1.8"/></g></svg>'};
const setI=(id,ic)=>$(id).innerHTML=IC[ic];
setI('#bHome','home');setI('#bRestart','redo');setI('#bLights','bulb');setI('#bGarage','garage');setI('#bTrack','flag');setI('#bDrive','flag');setI('#pGas','go');setI('#pBrake','back');setI('#getIt','check');setI('#finHome','home');setI('#finAgain','redo');setI('#finNext','go');
$('#pBoost').insertAdjacentHTML('afterbegin',IC.fire);

const cv=$('#c'),g=cv.getContext('2d');let W=0,H=0,DPR=1;
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR)}
addEventListener('resize',resize);resize();

/* ---------- parts catalog: c = jar size (cost). Parts change real physics. ---------- */
const CAT={
 type:[{v:'car',c:0},{v:'buggy',c:0},{v:'truck',c:120},{v:'rocket',c:300}],
 paint:['#e63946','#ffd23f','#2a9df4','#3ddc84','#ff7ac6','#ff8a3d','#8e5cf7','#14b8a6','#a3e635','#f1f1f1','#1f2430','#c0c7d0'].map((v,i)=>({v,c:i<6?0:[20,20,25,25,30,30][i-6]})),
 decal:[{v:'none',c:0},{v:'stripes',c:0},{v:'flames',c:30},{v:'stars',c:30},{v:'bolt',c:40},{v:'checker',c:40}],
 rim:[{v:'#c9d1d9',c:0},{v:'#33373d',c:0},{v:'#ffd23f',c:35},{v:'#3ddc84',c:35},{v:'#ff3d7f',c:50},{v:'#2ad4ff',c:50}],
 tires:[{v:'street',c:0},{v:'offroad',c:60},{v:'monster',c:140}],
 engine:[{v:'stock',c:0},{v:'v6',c:60},{v:'v8',c:130},{v:'turbo',c:220}],
 boost:[{v:'small',c:0},{v:'big',c:90},{v:'mega',c:180}],
 wings:[{v:'none',c:0},{v:'spoiler',c:40},{v:'fins',c:80},{v:'bigwing',c:150}],
 glow:[{v:'none',c:0},{v:'#2ad4ff',c:30},{v:'#ff3dd2',c:30},{v:'#3dff8a',c:30}]};
const LEVELED=['tires','engine','boost','wings'];
const BASE={car:{spd:1,acc:1,spin:1,land:1,bounce:.08},buggy:{spd:.94,acc:1.1,spin:1.3,land:1.05,bounce:.18},truck:{spd:1,acc:1.15,spin:.8,land:1.25,bounce:.3},rocket:{spd:1.22,acc:1.2,spin:1.05,land:.95,bounce:.05}};
const TIRE={street:{r:1,land:1,spd:1.04,acc:1,bounce:0},offroad:{r:1.12,land:1.15,spd:1,acc:1.1,bounce:.1},monster:{r:1.4,land:1.35,spd:.94,acc:1.05,bounce:.35}};
const ENG={stock:{spd:1,acc:1},v6:{spd:1.12,acc:1.15},v8:{spd:1.24,acc:1.3},turbo:{spd:1.38,acc:1.45}};
const BOOST={small:{p:900,f:1,col:'#ff8a3d',w:46,h:22},big:{p:1250,f:1.4,col:'#2ad4ff',w:56,h:26},mega:{p:1700,f:1.9,col:'#b86bff',w:66,h:30}};
const WING={none:1,spoiler:1.2,fins:1.4,bigwing:1.65};
const VT={car:{wb:62,r:24,lift:0,by:-22,hood:[62,-34],back:-104,wing:[-92,-34]},buggy:{wb:60,r:30,lift:10,by:-30,hood:[-62,-28],back:-92,wing:[-48,-74]},truck:{wb:74,r:44,lift:30,by:-46,hood:[92,-40],back:-114,wing:[-104,-36]},rocket:{wb:66,r:22,lift:0,by:-20,hood:[40,-30],back:-110,wing:[-96,-30]}};
function phys(c){const B=BASE[c.type],T=TIRE[c.tires],E=ENG[c.engine],Bo=BOOST[c.boost];
 return{max:820*B.spd*E.spd*T.spd,acc:540*B.acc*E.acc*T.acc,boostP:Bo.p,fuel:Bo.f,spin:3*B.spin*WING[c.wings],land:.95*B.land*T.land,bounce:B.bounce+T.bounce,r:VT[c.type].r*T.r}}
const DEF={type:'car',paint:'#e63946',decal:'stripes',rim:'#c9d1d9',tires:'street',engine:'stock',boost:'small',wings:'none',glow:'none'};
const costOf=gl=>gl?(CAT[gl[0]].find(o=>o.v===gl[1])||{c:0}).c:0;
let st={coins:12,owned:{},cfg:{...DEF},goal:['wings','spoiler'],tummy:2,treats:3,night:false,stars:{},muted:false};
try{const s=JSON.parse(localStorage.getItem('rocket-wheels-v2'));if(s&&s.cfg)st=Object.assign(st,s);
 else{const o=JSON.parse(localStorage.getItem('garage-preview'));if(o&&o.owned){st.coins=o.coins||0;for(const k in o.owned){const[a,b]=k.split(':');const nk=(a==='wheel'?'rim':a);if(CAT[nk]&&CAT[nk].some(x=>x.v===b))st.owned[nk+':'+b]=1;else if(a==='boost')st.coins+=b==='#2ad4ff'?70:90}if(o.cfg){['paint','glow'].forEach(k=>{if(o.cfg[k])st.cfg[k]=o.cfg[k]});if(o.cfg.wheel)st.cfg.rim=o.cfg.wheel;if(o.cfg.type)st.cfg.type=o.cfg.type}}}}catch(e){}
st.cfg=Object.assign({},DEF,st.cfg);
const save=()=>{try{localStorage.setItem('rocket-wheels-v2',JSON.stringify(st))}catch(e){}};
const owned=(k,o)=>o.c===0||!!st.owned[k+':'+o.v];

/* ---------- drawing helpers ---------- */
function shade(h,a){const n=parseInt(h.slice(1),16),t=a<0?0:255,p=Math.abs(a);const m=x=>Math.round(x+(t-x)*p);return`rgb(${m(n>>16)},${m(n>>8&255)},${m(n&255)})`}
const ell=(c,x,y,rx,ry)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};
const circ=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);c.fill()};
const rrect=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
function starPath(c,x,y,r){c.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,rr=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath()}
function drawWheel(c,x,y,r,col,rot,tires){
 c.save();c.translate(x,y);c.fillStyle='#1c1c1e';circ(c,0,0,r);
 if(tires!=='street'){const n=tires==='monster'?10:14,d=tires==='monster'?.3:.2;c.fillStyle='#34343a';for(let i=0;i<n;i++){c.save();c.rotate(rot+i*2*PI/n);c.fillRect(-r*d/2,-r-3,r*d,r*.24);c.restore()}}
 c.fillStyle='#3a3a3e';circ(c,0,0,r*.7);c.fillStyle=col;circ(c,0,0,r*.56);
 c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=r*.11;c.lineCap='round';
 for(let i=0;i<5;i++){const a=rot+i*PI*2/5;c.beginPath();c.moveTo(Math.cos(a)*r*.16,Math.sin(a)*r*.16);c.lineTo(Math.cos(a)*r*.48,Math.sin(a)*r*.48);c.stroke()}
 c.fillStyle='#222';circ(c,0,0,r*.14);c.restore()}
function helmet(c,x,y,p){c.fillStyle='#fff';circ(c,x,y,12);c.fillStyle=p;c.fillRect(x-12,y-3,9,5);c.fillStyle='#1d2b3a';rrect(c,x+1,y-6,12,9,4)}
function pup(c,x,y){c.fillStyle='#c98b54';circ(c,x,y,10);c.fillStyle='#e9c49a';ell(c,x+8,y+3,6,4);c.fillStyle='#2b2b2b';circ(c,x+13,y+1,2.5);circ(c,x+3,y-3,1.8);c.fillStyle='#8a5a30';ell(c,x-5,y-2,4,9)}
function bodyPath(c,type,by){c.beginPath();
 if(type==='car'){c.moveTo(-102,by);c.lineTo(100,by);c.quadraticCurveTo(110,by-4,107,by-18);c.lineTo(96,by-30);c.lineTo(40,by-34);c.lineTo(12,by-62);c.lineTo(-44,by-62);c.lineTo(-74,by-36);c.lineTo(-104,by-33)}
 else if(type==='buggy'){c.moveTo(-92,by-4);c.lineTo(-80,by+4);c.lineTo(84,by+4);c.lineTo(98,by-10);c.lineTo(80,by-28);c.lineTo(-74,by-28);c.lineTo(-94,by-18)}
 else if(type==='truck'){c.rect(-114,by-36,124,36);c.moveTo(8,by);c.lineTo(112,by);c.lineTo(114,by-34);c.lineTo(72,by-40);c.lineTo(54,by-78);c.lineTo(8,by-78)}
 else{c.moveTo(-110,by);c.lineTo(108,by-2);c.lineTo(122,by-10);c.lineTo(64,by-24);c.lineTo(14,by-38);c.lineTo(-52,by-42);c.lineTo(-112,by-30)}
 c.closePath()}
function decal(c,d,by){if(d==='none')return;c.save();c.clip();
 if(d==='stripes'){c.fillStyle='rgba(255,255,255,.9)';c.fillRect(-130,by-30,260,6);c.fillRect(-130,by-21,260,4)}
 else if(d==='flames'){[['#ffd23f',-20,1],['#ff8a3d',10,.8],['#ff3b30',40,.6]].forEach(([col,tx,k])=>{c.fillStyle=col;for(let j=0;j<3;j++){const ty=by-6-j*9*k;c.beginPath();c.moveTo(125,ty-12*k);c.quadraticCurveTo(60,ty-14*k,tx-j*30,ty-4*k);c.quadraticCurveTo(60,ty+6*k,125,ty+8*k);c.closePath();c.fill()}})}
 else if(d==='stars'){c.fillStyle='#fff';[[-80,-14],[-40,-24],[0,-12],[40,-22],[80,-12]].forEach(([x,y])=>{starPath(c,x,by+y,8);c.fill()})}
 else if(d==='bolt'){c.fillStyle='#ffd23f';c.strokeStyle='#1f2430';c.lineWidth=2;c.beginPath();c.moveTo(-90,by-26);c.lineTo(-10,by-20);c.lineTo(-16,by-12);c.lineTo(90,by-6);c.lineTo(0,by-28);c.lineTo(8,by-34);c.closePath();c.fill();c.stroke()}
 else if(d==='checker'){for(let i=-16;i<16;i++)for(let r=0;r<2;r++){c.fillStyle=(i+r)%2?'#111':'#fff';c.fillRect(i*8,by-26+r*8,8,8)}}
 c.restore()}
function drawVehicle(c,cfg,o={}){
 const T=VT[cfg.type],tf=TIRE[cfg.tires],r=T.r*tf.r,wb=T.wb,wy=-r,by=wy-6-T.lift,p=cfg.paint,dk=shade(p,-.32),t=o.t||0,sus=Math.max(-8,Math.min(18,o.sus||0)),Bo=BOOST[cfg.boost],bx=T.back-8,bY=by+T.by;
 if(cfg.glow!=='none'&&o.glow!==false){c.save();c.globalAlpha=.6+.25*Math.sin(t*5);c.translate(0,by+6+sus);c.scale(1,.26);const gr=c.createRadialGradient(0,0,10,0,0,160);gr.addColorStop(0,cfg.glow);gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;circ(c,0,0,160);c.restore()}
 if(cfg.type==='truck'||cfg.tires==='monster'){c.strokeStyle='#30343a';c.lineWidth=8;c.lineCap='round';[-wb,wb].forEach(x=>{c.beginPath();c.moveTo(x,wy);c.lineTo(x*.6,by+4+sus);c.stroke()})}
 c.save();c.translate(0,sus);c.lineJoin='round';
 if(cfg.type==='truck'){c.fillStyle='#30343a';c.fillRect(-wb-8,by-2,wb*2+16,10)}
 if(o.boosting){const L=(55+Math.random()*40)*Bo.w/46,gr=c.createLinearGradient(bx,0,bx-L,0);gr.addColorStop(0,'#fff');gr.addColorStop(.3,Bo.col);gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.beginPath();c.moveTo(bx,bY-Bo.h/2);c.quadraticCurveTo(bx-L*.6,bY-Bo.h*.8,bx-L,bY);c.quadraticCurveTo(bx-L*.6,bY+Bo.h*.8,bx,bY+Bo.h/2);c.fill()}
 if(cfg.type==='buggy'){helmet(c,-4,by-42,p);pup(c,-40,by-38);c.strokeStyle=dk;c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(-66,by-26);c.lineTo(-44,by-74);c.lineTo(24,by-74);c.lineTo(56,by-26);c.moveTo(-44,by-74);c.lineTo(-10,by-26);c.stroke()}
 if(cfg.type==='truck')pup(c,-62,by-46);
 c.fillStyle=p;bodyPath(c,cfg.type,by);c.fill();decal(c,cfg.decal,by);
 const glass=pts=>{c.fillStyle='rgba(170,220,245,.45)';c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,by+y));c.closePath();c.fill()};
 if(cfg.type==='car'){helmet(c,-6,by-46,p);pup(c,-38,by-44);glass([[30,-36],[8,-56],[-40,-56],[-64,-36]]);c.fillStyle=dk;c.fillRect(-14,by-34,3,30);c.fillStyle='#fff3b0';circ(c,101,by-22,5);c.fillStyle='#ff3b30';c.fillRect(-105,by-31,5,9)}
 else if(cfg.type==='buggy'){c.fillStyle='#fff3b0';circ(c,92,by-14,5)}
 else if(cfg.type==='truck'){helmet(c,36,by-54,p);glass([[16,-42],[62,-42],[48,-70],[16,-70]]);c.fillStyle='#cfd4da';c.fillRect(106,by-8,14,10);c.fillStyle='#fff3b0';circ(c,108,by-26,6)}
 else{helmet(c,-6,by-42,p);pup(c,-36,by-38);c.fillStyle='rgba(170,220,245,.5)';ell(c,-18,by-38,40,16);c.fillStyle='#fff3b0';circ(c,112,by-8,4);c.fillStyle=dk;c.fillRect(-60,by-12,150,4)}
 const [hx,hy]=T.hood,eg=cfg.engine;
 if(eg!=='stock'){const big=eg==='v6'?1:eg==='v8'?1.4:1.7;c.fillStyle='#2b2f35';rrect(c,hx-14*big,by+hy-9*big,28*big,10*big,4);if(eg==='turbo'){c.fillStyle='#d8dde3';rrect(c,hx-12,by+hy-30,24,20,4);c.fillStyle='#2b2f35';for(let i=0;i<3;i++)c.fillRect(hx-9+i*7,by+hy-26,3,14)}}
 if(eg==='v8'||eg==='turbo'){c.fillStyle='#d8dde3';c.fillRect(T.back-14,by-8,18,5);c.fillRect(T.back-14,by-2,18,5);if(o.gas&&Math.random()<.5){c.fillStyle='#ffb703';ell(c,T.back-20,by-3,8,4)}}
 const [wx,wy2]=T.wing,ww=cfg.wings;
 if(ww==='spoiler'){c.fillStyle=dk;c.fillRect(wx-16,by+wy2-16,34,7);c.fillRect(wx-4,by+wy2-10,5,12)}
 else if(ww==='fins'){c.fillStyle=dk;[0,22].forEach(d=>{c.beginPath();c.moveTo(wx+d-10,by+wy2+2);c.lineTo(wx+d-16,by+wy2-28);c.lineTo(wx+d+8,by+wy2+2);c.closePath();c.fill()})}
 else if(ww==='bigwing'){c.fillStyle='#22262c';c.fillRect(wx-10,by+wy2-26,5,28);c.fillRect(wx+14,by+wy2-26,5,28);c.fillRect(wx-28,by+wy2-34,62,9);c.fillStyle=p;c.fillRect(wx-32,by+wy2-40,7,18);c.fillRect(wx+31,by+wy2-40,7,18)}
 c.fillStyle='#4a4f57';rrect(c,bx,bY-Bo.h/2,Bo.w,Bo.h,Bo.h/2.4);c.fillStyle=Bo.col;c.fillRect(bx+Bo.w*.3,bY-Bo.h/2,7,Bo.h);c.fillRect(bx+Bo.w*.6,bY-Bo.h/2,5,Bo.h);c.fillStyle='#2b2f35';c.fillRect(bx-6,bY-Bo.h/2+3,8,Bo.h-6);
 if(cfg.boost==='mega'){c.fillStyle='#2b2f35';c.fillRect(bx-6,bY-Bo.h/2-8,8,8)}
 c.restore();
 if(!o.noWheels){drawWheel(c,-wb,wy,r,cfg.rim,o.rot||0,cfg.tires);drawWheel(c,wb,wy,r,cfg.rim,(o.rot||0)+1,cfg.tires)}
}
function paintPreview(cn,cfg,wheelOnly){
 const b=cn.getBoundingClientRect(),w=b.width||72,h=b.height||48;cn.width=w*DPR;cn.height=h*DPR;const c=cn.getContext('2d');c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,w,h);
 if(wheelOnly){drawWheel(c,w/2,h/2,Math.min(w,h)*.38,cfg.rim,.3,cfg.tires);return}
 const tall=VT[cfg.type].r*TIRE[cfg.tires].r*2+VT[cfg.type].lift+100,k=Math.min(w/270,h/tall)*.95;c.translate(w/2+10*k,h-4);c.scale(k,k);drawVehicle(c,cfg,{t:1})}

/* ---------- jar / goals ---------- */
let popOpen=false;
const goalCfg=()=>st.goal?Object.assign({},st.cfg,{[st.goal[0]]:st.goal[1]}):st.cfg;
function updJar(){const c=costOf(st.goal),f=st.goal?Math.min(1,st.coins/c):1;$('#jarFill').style.width=f*100+'%';$('#jarNum').textContent=st.coins;paintPreview($('#goalCv'),goalCfg(),st.goal&&st.goal[0]==='rim');if(scene==='garage')renderStats();if(st.goal&&f>=1&&!popOpen)setTimeout(showUnlock,500)}
function nextGoal(){let best=null;for(const k in CAT)for(const o of CAT[k])if(!owned(k,o)&&(!best||o.c<best[2]))best=[k,o.v,o.c];st.goal=best?[best[0],best[1]]:null}
function showUnlock(){if(popOpen||!st.goal||st.coins<costOf(st.goal)||scene==='track'&&R.state!=='done')return;popOpen=true;$('#pop').classList.add('open');requestAnimationFrame(()=>paintPreview($('#popCv'),goalCfg(),st.goal[0]==='rim'))}
$('#getIt').onclick=()=>{const [k,v]=st.goal;st.coins-=costOf(st.goal);st.owned[k+':'+v]=1;st.cfg[k]=v;nextGoal();save();$('#pop').classList.remove('open');popOpen=false;confetti();sfx.unlock();toast(IC.star+'New!');updJar();if(scene==='garage')renderOpts()};
function addCoins(n){st.coins+=n;save();updJar();const j=$('#jar');j.classList.remove('bump');void j.offsetWidth;j.classList.add('bump')}
function toast(h){const t=$('#toast');t.innerHTML=h;t.classList.remove('show');void t.offsetWidth;t.classList.add('show')}

/* ---------- particles ---------- */
let P=[];
function confetti(){for(let i=0;i<90;i++)P.push({scr:1,x:W/2,y:H*.4,vx:(Math.random()-.5)*900,vy:-Math.random()*800-200,gr:900,life:2.2,col:['#ffd23f','#e63946','#2a9df4','#3ddc84','#ff7ac6'][i%5],s:10,vr:8})}
function stepParts(dt){for(const p of P){p.vy+=(p.gr||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot=(p.rot||0)+(p.vr||0)*dt;p.life-=dt}P=P.filter(p=>p.life>0)}
function drawParts(scr){for(const p of P){if(!!p.scr!==scr)continue;g.save();g.globalAlpha=Math.min(1,p.life*2);g.translate(p.x,p.y);g.rotate(p.rot||0);
 if(p.k==='heart'){g.fillStyle='#ff4d6d';g.beginPath();g.moveTo(0,6);g.bezierCurveTo(-14,-6,-6,-16,0,-8);g.bezierCurveTo(6,-16,14,-6,0,6);g.fill()}
 else if(p.k==='wheel')drawWheel(g,0,0,p.r,st.cfg.rim,0,st.cfg.tires);
 else{g.fillStyle=p.col;g.fillRect(-p.s/2,-p.s/2,p.s,p.s)}g.restore()}}

/* ---------- worlds ---------- */
const THEMES={
 desert:{sky:['#13808c','#5cc3b5'],m:['#2e9b97','#24827f'],dune:'#d39257',bands:['#c4683a','#a95330','#86401f','#64301a'],edge:'#eaa86d',pit:'#2a9df4',sun:'#eceedd',cloud:'#a5d2cd',ramp:'#e0a43c'},
 canyon:{sky:['#e2603a','#ffc77a'],m:['#c0583a','#9c4330'],dune:'#d9814f',bands:['#b8452a','#963620','#742916','#541c0f'],edge:'#f0905f',pit:'#3b7dd8',sun:'#fff1c9',cloud:'#ffd5a8',ramp:'#e9c46a'},
 snow:{sky:['#3e9bd6','#cdeeff'],m:['#9fb8d8','#7f9cc4'],dune:'#e3edf8',bands:['#f4f8fc','#d4e1ef','#adc0d8','#8aa0bd'],edge:'#ffffff',pit:'#4fb3f0',sun:'#fffbe8',cloud:'#ffffff',ramp:'#d08a3c'},
 mega:{sky:['#1b4fa0','#ff9a3c'],m:['#2a3f7a','#1f2f5e'],dune:'#e07b39',bands:['#8a96a3','#6c7884','#535d68','#3c444d'],edge:'#ffd23f',pit:'#2a9df4',sun:'#ffe9a8',cloud:'#ffd1a1',ramp:'#e2463b'},
 night:{sky:['#141d3d','#5a3d7a'],m:['#3b3f78','#2c2f62'],dune:'#4a3a6e',bands:['#3d2f5c','#30244a','#241a38','#1a1228'],edge:'#2ad4ff',pit:'#b86bff',sun:'#f3f0da',cloud:'rgba(190,200,255,.16)',ramp:'#ff3dd2',night:1}};
const HOME_NIGHT={...THEMES.desert,sky:THEMES.night.sky,m:THEMES.night.m,dune:'#6e4a63',sun:'#f3f0da',cloud:'rgba(190,200,255,.16)',night:1};
const WORLDS=[
 {id:'desert',theme:'desert',seed:11,recipe:['flat','hills','kicker','crates','pad','kicker','rollers','hills','mega']},
 {id:'canyon',theme:'canyon',seed:23,recipe:['flat','kicker','pad','gap','tramp','hills','gap','crates','step','mega']},
 {id:'snow',theme:'snow',seed:37,recipe:['rollers','kicker','hills','pad','gap','crates','mega','tramp','rollers','step','kicker']},
 {id:'night',theme:'night',seed:51,recipe:['pad','mega','gap','tramp','crates','kicker','step','pad','gap','mega','hills','mega']},
 {id:'surprise',theme:'desert',seed:0,recipe:null},
 {id:'megapark',theme:'mega',seed:77,bonus:1,recipe:['dropin','giant','pad','mega','dropin','loop','giant','tramp','crates','dropin','giant','hills','dropin','loop','giant']}];
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function hk(kp,x){if(x<=0)return kp[0][1];let lo=1,hi=kp.length-1;if(x>=kp[hi][0])return kp[hi][1];while(lo<hi){const m=(lo+hi)>>1;if(kp[m][0]>x)hi=m;else lo=m+1}const[a,y0]=kp[lo-1],[b,y1,md]=kp[lo],u=(x-a)/(b-a);return md==='q'?y0+(y1-y0)*u*u:md==='l'?y0+(y1-y0)*u:y0+(y1-y0)*(1-Math.cos(PI*u))/2}
function genTrack(w){
 const rn=rng(w.seed),kp=[[0,700]],T={kp,cp:[120],lips:[],pits:[],crates:[],pads:[],tramps:[],loops:[],coins:[],theme:THEMES[w.theme],noCoin:[]};let x=0,y=700;
 const P=(dx,dy,m='c')=>{x+=dx;y+=dy;kp.push([x,y,m])},kick=(len,r)=>{P(len,-r,'q');T.lips.push([x,y])};
 const S={
  flat:()=>P(500+rn()*300,0),
  hills:()=>{for(let i=0,n=2+(rn()*2|0);i<n;i++){const a=60+rn()*90;P(380,-a);P(380,a)}},
  rollers:()=>{for(let i=0;i<5;i++){P(170,-38);P(170,38)}},
  kicker:()=>{const r=100+rn()*70;P(300,0);kick(360,r);P(2,r*.6,'l');P(520,r*.4);T.noCoin.push([x-900,x]);P(200,0)},
  mega:()=>{P(450,0);kick(650,300);P(2,140,'l');P(1050,160);T.noCoin.push([x-1700,x]);P(300,0)},
  gap:()=>{const r=90+rn()*30,w2=200+rn()*110;P(350,0);kick(300,r);const ry=y;P(2,520,'l');P(w2,0,'l');T.pits.push([x-w2-2,x+2,ry]);P(2,-500,'l');P(420,r-20);T.noCoin.push([x-w2-800,x]);P(250,0)},
  step:()=>{const r=130+rn()*30,w2=170;P(400,0);kick(320,r);const ry=y;P(2,520,'l');P(w2,0,'l');T.pits.push([x-w2-2,x+2,ry]);P(2,-560,'l');P(300,0);P(500,r+40);T.noCoin.push([x-w2-900,x]);P(200,0)},
  tramp:()=>{P(250,0);T.tramps.push({x:x+130,k:0});P(260,0);P(700,0);T.noCoin.push([x-900,x])},
  pad:()=>{P(200,0);T.pads.push({x:x+110});P(320,0)},
  loop:()=>{T.pads.push({x:x+100});P(420,0);const L={x:x+380,y,r:200};T.loops.push(L);P(820,0);T.noCoin.push([L.x-320,L.x+320]);
   for(let i=1;i<12;i++){const a=i/12*2*PI;T.coins.push({x:L.x+Math.sin(a)*(L.r-75),y:L.y-L.r+Math.cos(a)*(L.r-75)})}},
  dropin:()=>{P(250,0);P(1000,520)},
  giant:()=>{T.pads.push({x:x+120});P(380,0);kick(850,440);const[lx,ly]=T.lips.pop();P(2,380,'l');P(2300,560);T.noCoin.push([x-3200,x]);
   for(let i=1;i<=11;i++)T.coins.push({x:lx+i*150,y:ly-70-Math.sin(i/12*PI)*330});P(400,0)},
  crates:()=>{P(150,0);for(let i=0;i<2;i++)T.crates.push({x:x+150+i*260,n:1+(rn()*3|0)});P(680,0)}};
 const rec=w.recipe||['flat',...Array.from({length:10},()=>['hills','rollers','kicker','mega','gap','step','tramp','pad','crates','kicker'][rn()*10|0])];
 rec.forEach((k,i)=>{S[k]();if(i%3===2&&i<rec.length-1){T.cp.push(x+60);P(300,0)}});
 P(400,0);T.fin=x;P(2400,0);
 for(let cx=500;cx<T.fin;cx+=250)if(!T.noCoin.some(([a,b])=>cx>a&&cx<b)&&!T.pits.some(p=>cx>p[0]-60&&cx<p[1]+60))T.coins.push({x:cx,y:hk(kp,cx)-60});
 T.lips.forEach(([lx,ly])=>{for(let i=1;i<=6;i++)T.coins.push({x:lx+i*100,y:ly-60-Math.sin(i/7*PI)*150})});
 return T}
const TRACKS=WORLDS.map(w=>w.recipe?genTrack(w):null);
let TRK=TRACKS[0],TI=0;
const h=x=>hk(TRK.kp,x),slope=x=>Math.atan2(h(x+4)-h(x-4),8),wrap=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI;
const unlocked=i=>i===0||WORLDS[i].bonus||(st.stars[WORLDS[i===4?0:i-1].id]||0)>0;

/* ---------- backdrop + ground ---------- */
const tri=u=>Math.abs(((u%2)+2)%2-1)*2-1;
function backdrop(th,x0,x1,y0,y1,camX,t,c=g){
 const sk=c.createLinearGradient(0,y0,0,720);sk.addColorStop(0,th.sky[0]);sk.addColorStop(1,th.sky[1]);c.fillStyle=sk;c.fillRect(x0,y0,x1-x0,y1-y0);
 if(th.night){for(let i=0;i<70;i++){c.globalAlpha=.4+.6*Math.abs(Math.sin(t*1.5+i));c.fillStyle='#fff';c.fillRect(x0+((i*937)%1000)/1000*(x1-x0),y0+((i*577)%1000)/1000*(470-y0),3,3)}c.globalAlpha=1}
 const sx=x0+(x1-x0)*.8;c.fillStyle=th.sun;circ(c,sx,190,90);if(th.night){c.fillStyle='rgba(0,0,0,.08)';circ(c,sx-25,170,18);circ(c,sx+30,215,12)}
 c.fillStyle=th.cloud;const span=x1-x0+600;
 for(let i=0;i<5;i++){const cx=x0+((((i*430+t*14-camX*.05)%span)+span)%span)-300,cy=90+(i*73)%190;rrect(c,cx,cy,230,26,13);rrect(c,cx+55,cy-18,110,24,12)}
 const layer=(off,base,col,k,smooth)=>{c.fillStyle=col;c.beginPath();c.moveTo(x0,y1);for(let x=x0;x<=x1+20;x+=20){const u=x+off;c.lineTo(x,smooth?base-Math.sin(u/260)*26-Math.sin(u/90+k)*8:base-110-tri(u/400+k)*70-tri(u/170+k*1.7)*35)}c.lineTo(x1+20,y1);c.closePath();c.fill()};
 layer(camX*.12,560,th.m[0],0);layer(camX*.25,660,th.m[1],3);layer(camX*.45,730,th.dune,1,1)}
function groundBands(th,x0,x1,y1,hf,c=g,step=8){th.bands.forEach((col,i)=>{const o=[0,55,150,300][i];c.fillStyle=col;c.beginPath();c.moveTo(x0,y1);for(let x=x0;x<=x1+step;x+=step)c.lineTo(x,hf(x)+o);c.lineTo(x1+step,y1);c.closePath();c.fill()});
 c.strokeStyle=th.edge;c.lineJoin='round';c.beginPath();for(let x=x0;x<=x1+step;x+=step)x===x0?c.moveTo(x,hf(x)-2):c.lineTo(x,hf(x)-2);
 if(th.night){c.globalAlpha=.18;c.lineWidth=30;c.stroke();c.globalAlpha=.3;c.lineWidth=18;c.stroke();c.globalAlpha=1}c.lineWidth=8;c.stroke()}
function arrow(x,y,t){y+=Math.sin(t*5)*10;g.fillStyle='#ffd23f';g.strokeStyle='#fff';g.lineWidth=6;g.lineJoin='round';g.beginPath();g.moveTo(x-28,y-20);g.lineTo(x,y+12);g.lineTo(x+28,y-20);g.lineTo(x+14,y-20);g.lineTo(x,y-6);g.lineTo(x-14,y-20);g.closePath();g.stroke();g.fill()}

/* ---------- HOME ---------- */
const dog={y:0,vy:0,happy:0,full:0,shake:0};let tummyT=0,treatT=0;const HM={s:1,ox:0,oy:0};
function drawDog(x,y,t){
 const mood=dog.full>0?'full':dog.happy>0?'joy':st.tummy<=1?'sad':'ok',sh=dog.shake>0?Math.sin(t*40)*5:0;
 g.fillStyle='rgba(0,0,0,.18)';ell(g,x,y,52,8);g.save();g.translate(x,y+dog.y);
 g.save();g.translate(-40,-52);g.rotate(-.6+Math.sin(t*(mood==='joy'?24:mood==='sad'?2:8))*.5);g.strokeStyle='#a86f3f';g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-14,-14,-8,-34);g.stroke();g.restore();
 g.fillStyle='#a86f3f';[-30,-14,14,30].forEach(lx=>rrect(g,lx-5,-28,10,28,4));
 g.fillStyle='#c98b54';ell(g,0,-42,46,mood==='full'?32:26);g.fillStyle='#e9c49a';ell(g,6,-30,mood==='full'?32:26,mood==='full'?18:12);
 g.translate(42+sh,-76);g.fillStyle='#c98b54';circ(g,0,0,26);g.fillStyle='#e9c49a';ell(g,18,10,16,11);g.fillStyle='#2b2b2b';circ(g,31,5,6);
 g.save();g.translate(-10,-14);g.rotate(mood==='sad'?.7:-.3+Math.sin(t*8)*.12);g.fillStyle='#8a5a30';ell(g,0,12,9,20);g.restore();
 g.strokeStyle='#2b2b2b';g.fillStyle='#2b2b2b';g.lineWidth=3.5;g.lineCap='round';
 if(mood==='joy'){g.beginPath();g.arc(8,-4,6,PI*1.1,PI*1.9);g.stroke();g.fillStyle='#ff7a93';ell(g,18,24,6,8)}
 else if(mood==='full'){g.beginPath();for(let a=0;a<12;a+=.3)g.lineTo(8+Math.cos(a+t*6)*a*.6,-4+Math.sin(a+t*6)*a*.6);g.stroke();g.fillStyle='rgba(120,200,90,.45)';circ(g,4,10,8)}
 else{circ(g,8,-5,4.5);g.fillStyle='#fff';circ(g,9.5,-6.5,1.5);if(mood==='sad'){g.beginPath();g.moveTo(1,-14);g.lineTo(13,-11);g.stroke()}}
 g.fillStyle='#e63946';g.fillRect(-22,14,30,7);g.restore();
 const bx=x-80,byy=y-190;g.fillStyle='rgba(0,0,0,.3)';rrect(g,bx-10,byy-10,180,64,20);
 g.fillStyle='#fff';g.beginPath();g.arc(bx+16,byy+8,14,0,PI);g.fill();g.fillStyle='#a5512f';circ(g,bx+10,byy+6,4);circ(g,bx+20,byy+5,4);
 for(let i=0;i<4;i++){g.fillStyle=i<st.tummy?(st.tummy>=4?'#7ed957':'#ff8a3d'):'rgba(255,255,255,.3)';rrect(g,bx+38+i*30,byy-2,24,20,6)}
 for(let i=0;i<3;i++){g.globalAlpha=i<st.treats?1:.25;const tx=bx+48+i*36,ty=byy+34;g.fillStyle='#fff';circ(g,tx-9,ty-3,5);circ(g,tx-9,ty+3,5);circ(g,tx+9,ty-3,5);circ(g,tx+9,ty+3,5);g.fillRect(tx-9,ty-3,18,6)}g.globalAlpha=1}
function drawHome(t){
 const s=Math.min(W/1600,H/900),ox=(W-1600*s)/2,oy=(H-900*s)/2;Object.assign(HM,{s,ox,oy});
 g.setTransform(DPR*s,0,0,DPR*s,DPR*ox,DPR*oy);const x0=-ox/s,x1=(W-ox)/s,y0=-oy/s,y1=(H-oy)/s,N=st.night,th=N?HOME_NIGHT:THEMES.desert;
 backdrop(th,x0,x1,y0,y1,0,t);
 groundBands(th,x0,x1,y1,x=>x<60||x>1580?770-Math.abs(Math.sin(x/220))*30:770);
 const glow=(x,y,r,col)=>{const gr=g.createRadialGradient(x,y,4,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(255,210,100,0)');g.fillStyle=gr;circ(g,x,y,r)};
 g.save();g.translate(800,250+Math.sin(t*2)*4);g.rotate(-.04);g.font='88px "Lilita One",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=18;g.strokeStyle='#1f2430';g.strokeText('ROCKET WHEELS',0,0);const tg=g.createLinearGradient(0,-40,0,40);tg.addColorStop(0,'#ffe066');tg.addColorStop(1,'#ff8a3d');g.fillStyle=tg;g.fillText('ROCKET WHEELS',0,0);g.restore();
 g.fillStyle='#8c4a3a';g.fillRect(420,450,40,90);g.fillStyle='#f3dfbd';g.fillRect(170,565,320,205);
 g.fillStyle='#d9534f';g.beginPath();g.moveTo(140,575);g.lineTo(330,430);g.lineTo(520,575);g.closePath();g.fill();g.fillStyle='#b23c38';g.fillRect(140,568,380,12);
 g.fillStyle='#2a6f97';rrect(g,295,650,72,120,[30,30,0,0]);g.fillStyle='#ffd23f';circ(g,352,712,5);
 [[195,605],[395,605]].forEach(([wx,wy])=>{if(N)glow(wx+35,wy+30,110,'rgba(255,210,100,.5)');g.fillStyle=N?'#ffd36b':'#9fd8ea';g.fillRect(wx,wy,70,60);g.fillStyle='#fff';g.fillRect(wx+32,wy,6,60);g.fillRect(wx,wy+27,70,6);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(wx,wy,70,60)});
 if(N){const pts=[[140,575],[330,430],[520,575]];for(let i=0;i<=20;i++){const f=i/20,[a,b]=f<.5?[pts[0],pts[1]]:[pts[1],pts[2]],q=f<.5?f*2:(f-.5)*2,bx=a[0]+(b[0]-a[0])*q,by=a[1]+(b[1]-a[1])*q;const col=['#ff4d6d','#ffd23f','#3ddc84','#2ad4ff'][(i+Math.floor(t*3))%4];glow(bx,by+6,18,col+'99');g.fillStyle=col;circ(g,bx,by+6,6)}}
 drawDog(610,770,t);g.fillStyle='#2a9df4';g.beginPath();g.moveTo(670,752);g.lineTo(730,752);g.lineTo(722,770);g.lineTo(678,770);g.closePath();g.fill();if(dog.happy>4){g.fillStyle='#a5512f';circ(g,690,750,5);circ(g,702,748,5);circ(g,712,751,5)}
 g.fillStyle='#56657a';g.fillRect(760,500,440,270);g.fillStyle='#3e4a5c';g.fillRect(745,482,470,30);
 g.fillStyle=N?'#3c4a5c':'#26303c';g.fillRect(800,568,360,202);
 if(N){const gr=g.createLinearGradient(0,580,0,770);gr.addColorStop(0,'rgba(255,240,200,.45)');gr.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=gr;g.fillRect(800,580,360,190)}
 g.fillStyle='#fffbe0';g.fillRect(900,582,160,6);
 g.save();g.translate(985,770);const gk=Math.min(.85,150/(VT[st.cfg.type].r*TIRE[st.cfg.tires].r*2+VT[st.cfg.type].lift+90));g.scale(gk,gk);drawVehicle(g,st.cfg,{t,glow:N});g.restore();
 g.fillStyle='#8796a8';g.fillRect(800,560,360,22);g.fillStyle='#6f7e90';for(let i=0;i<3;i++)g.fillRect(800,562+i*7,360,3);
 g.fillStyle='#ffd23f';if(N){g.shadowColor=st.cfg.glow!=='none'?st.cfg.glow:'#2ad4ff';g.shadowBlur=30}rrect(g,855,412,250,66,16);g.shadowBlur=0;
 g.fillStyle='#3a2a00';g.font='44px "Lilita One",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('GARAGE',980,448);
 g.fillStyle='#3b3f45';g.fillRect(1236,560,10,210);g.fillRect(1236,560,40,8);if(N)glow(1272,584,120,'rgba(255,230,150,.55)');g.fillStyle=N?'#fff3b0':'#cfd4da';rrect(g,1262,566,24,14,5);
 g.fillStyle='#3b3f45';g.fillRect(1310,555,22,215);g.fillRect(1530,555,22,215);
 for(let r=0;r<3;r++)for(let i=0;i<14;i++){g.fillStyle=(i+r)%2?'#111':'#fff';g.fillRect(1300+i*19,535+r*19,19,19)}
 g.save();g.translate(1431,535);g.fillStyle='#3b3f45';g.fillRect(-3,-70,6,70);g.fillStyle='#e63946';g.beginPath();g.moveTo(3,-70);g.quadraticCurveTo(30,-62+Math.sin(t*6)*6,56,-58);g.quadraticCurveTo(30,-48+Math.sin(t*6+1)*6,3,-40);g.fill();g.restore();
 if(scene==='home'){arrow(980,380,t);arrow(1431,430,t+1);if(st.tummy<=1&&dog.happy<=0)arrow(650,560,t+2)}
 drawParts(false);g.setTransform(DPR,0,0,DPR,0,0);drawParts(true)}
function feed(){
 if(dog.full>0||dog.shake>0)return;
 if(st.tummy>=4){dog.full=3;sfx.whine();toast('Too full!')}
 else if(st.treats<=0){dog.shake=1;sfx.nope();toast('No treats yet')}
 else{st.tummy++;st.treats--;sfx.bark();dog.vy=-520;dog.happy=6;for(let i=0;i<10;i++)P.push({k:'heart',x:650,y:690,vx:(Math.random()-.5)*260,vy:-200-Math.random()*250,gr:-60,life:1.6,rot:(Math.random()-.5)*.6});save()}}
cv.addEventListener('pointerdown',e=>{if(scene!=='home'||popOpen)return;const x=(e.clientX-HM.ox)/HM.s,y=(e.clientY-HM.oy)/HM.s;
 if(x>740&&x<1220&&y>400&&y<780){sfx.tap();go('garage')}else if(x>1280&&x<1580&&y>460&&y<780){sfx.tap();go('tracks')}else if(x>540&&x<760&&y>560&&y<790)feed()});

/* ---------- TRACK PICKER ---------- */
function renderTracks(){
 $('#tgrid').innerHTML=WORLDS.map((w,i)=>{const ok=unlocked(i),n=st.stars[w.id]||0;return`<button class="tcard${ok?'':' locked'}${w.bonus?' bonus':''}" data-i="${i}" aria-label="${w.id}"><canvas></canvas>${ok?(i===4?`<span class="big">${IC.dice}</span>`:w.bonus?`<span class="big bonus">${IC.fire}</span>`:''):`<span class="big">${IC.lock}</span>`}<div class="ts">${[0,1,2].map(k=>`<span class="${k<n?'on':''}">${IC.bigstar}</span>`).join('')}</div></button>`}).join('');
 $('#tgrid').querySelectorAll('canvas').forEach((cn,i)=>{const b=cn.getBoundingClientRect(),w=b.width,hh=b.height;if(!w)return;cn.width=w*DPR;cn.height=hh*DPR;const c=cn.getContext('2d'),T=TRACKS[i]||TRACKS[1],th=i===4?THEMES.night:T.theme,k=hh/900;
  c.setTransform(DPR*k,0,0,DPR*k,0,0);backdrop(th,0,w/k,0,900,0,0,c);const sx=T.fin/(w/k);c.scale(1/sx,1);c.translate(0,-60);const ym=Math.max(...T.kp.map(p=>p[1])),sq=ym>900?300/(ym-500):1;groundBands(th,0,T.fin,1200,x=>500+(hk(T.kp,x)-500)*sq,c,T.fin/90)})}
$('#tgrid').addEventListener('click',e=>{const b=e.target.closest('.tcard');if(!b)return;const i=+b.dataset.i;if(!unlocked(i)){sfx.nope();b.animate([{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'none'}],{duration:250});return}startTrack(i)});
function startTrack(i){TI=i;if(i===4){const th=['desert','canyon','snow','night'][Math.random()*4|0];TRK=genTrack({theme:th,seed:Date.now()%1e9,recipe:null})}else TRK=TRACKS[i];go('track')}

/* ---------- GARAGE ---------- */
let tab='type';const TABS=[['type','car'],['paint','drop'],['decal','bolt'],['rim','rim'],['tires','tire'],['engine','engine'],['boost','fire'],['wings','wing'],['glow','star']];
const STATS=[['go',p=>p.max/1440],['fire',p=>p.boostP*p.fuel/(1700*1.9)],['ccw',p=>p.spin/(3*1.3*1.65)],['spring',p=>p.land/(.95*1.25*1.35)]];
$('#stats').innerHTML=STATS.map(([ic])=>`<div class="st">${IC[ic]}<div class="sb"><u></u><i></i></div></div>`).join('');
function renderStats(){const a=phys(st.cfg),b=phys(goalCfg());$('#stats').querySelectorAll('.sb').forEach((el,i)=>{const f=STATS[i][1],x=Math.min(1,f(a)),y=Math.min(1,f(b));el.children[0].style.width=Math.max(x,y)*100+'%';el.children[1].style.width=x*100+'%'})}
function renderTabs(){$('#tabs').innerHTML=TABS.map(([k,i])=>`<button class="tab${k===tab?' on':''}" data-t="${k}" aria-label="${k}">${IC[i]}</button>`).join('')}
function renderOpts(){
 const box=$('#opts');box.innerHTML=CAT[tab].map((o,i)=>{const own=owned(tab,o),sel=st.cfg[tab]===o.v,gl=st.goal&&st.goal[0]===tab&&st.goal[1]===o.v,f=own?1:Math.min(1,st.coins/o.c);let inner;
  if(tab==='paint')inner=`<span class="sw" style="background:${o.v}"></span>`;
  else if(tab==='glow')inner=o.v==='none'?'<span class="sw none"></span>':`<span class="sw" style="background:${o.v};box-shadow:0 0 20px 6px ${o.v}"></span>`;
  else inner=`<canvas data-i="${i}"></canvas>`;
  const pips=LEVELED.includes(tab)?`<span class="pips">${'<b></b>'.repeat(i+1)}</span>`:'';
  return`<button class="opt${sel?' sel':''}${own?'':' lock'}${gl?' goal':''}" data-i="${i}">${inner}${pips}${own?'':`<span class="lk">${IC.lock}</span><span class="mini"><i style="width:${f*100}%"></i></span>`}</button>`}).join('');
 box.querySelectorAll('canvas').forEach(c=>{const o=CAT[tab][+c.dataset.i];paintPreview(c,Object.assign({},st.cfg,{[tab]:o.v}),tab==='rim')})}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('.tab');if(!b)return;tab=b.dataset.t;renderTabs();renderOpts()});
$('#opts').addEventListener('click',e=>{const b=e.target.closest('.opt');if(!b)return;const o=CAT[tab][+b.dataset.i];
 if(owned(tab,o)){st.cfg[tab]=o.v;if(tab==='boost')boostShow=1.2;if(tab==='engine')revShow=1.2}else{st.goal=[tab,o.v];sfx.goal();toast(IC.star+'New goal!');const j=$('#jar');j.classList.remove('bump');void j.offsetWidth;j.classList.add('bump')}
 save();updJar();renderOpts();renderStats()});
let boostShow=0,revShow=0;
function drawGarage(t){
 g.setTransform(DPR,0,0,DPR,0,0);const port=W<H,pw=port?0:Math.min(W*.44,460),aw=W-pw,cx=aw/2,fy=port?H*.48:H*.76,tall=VT[st.cfg.type].r*TIRE[st.cfg.tires].r*2+VT[st.cfg.type].lift+110,sc=port?Math.min(W*.8/260,H*.26/tall):Math.min(aw*.72/260,H*.4/tall),N=st.night;
 const wall=g.createLinearGradient(0,0,0,fy);wall.addColorStop(0,'#2b3a4f');wall.addColorStop(1,'#3d4d63');g.fillStyle=wall;g.fillRect(0,0,W,fy);
 const nc=st.cfg.glow!=='none'?st.cfg.glow:'#2ad4ff';g.fillStyle=N?nc:'#5d6c80';if(N){g.shadowColor=nc;g.shadowBlur=30}g.fillRect(20,100,W-40,10);g.shadowBlur=0;
 const pbx=Math.min(300,aw*.4)+30,pb=[pbx,140,Math.max(60,aw-pbx-30),Math.max(60,fy-tall*sc-180)];g.fillStyle='#46566c';rrect(g,...pb,18);g.fillStyle='rgba(0,0,0,.25)';for(let x=pb[0]+20;x<pb[0]+pb[2]-10;x+=30)for(let y=pb[1]+20;y<pb[1]+pb[3]-10;y+=30)circ(g,x,y,3);
 if(pb[2]>200&&pb[3]>110){g.fillStyle='#aab4c2';g.save();g.translate(pb[0]+pb[2]-70,pb[1]+34);g.fillRect(-6,0,12,64);circ(g,0,0,16);g.fillStyle='#46566c';g.fillRect(-6,-16,12,14);g.restore();g.fillStyle='#aab4c2';g.save();g.translate(pb[0]+pb[2]-140,pb[1]+30);g.fillRect(-5,0,10,68);g.fillRect(-22,-4,44,18);g.restore()}
 const fl=g.createLinearGradient(0,fy,0,H);fl.addColorStop(0,'#5a6474');fl.addColorStop(1,'#2f3540');g.fillStyle=fl;g.fillRect(0,fy,W,H-fy);
 g.fillStyle='#262b33';ell(g,cx,fy+6,150*sc,22*sc);g.strokeStyle='#ffd23f';g.lineWidth=4;g.setLineDash([14,12]);g.lineDashOffset=-t*20;g.beginPath();g.ellipse(cx,fy+6,150*sc,22*sc,0,0,7);g.stroke();g.setLineDash([]);
 const rev=revShow>0||tab==='engine';g.save();g.translate(cx,fy+Math.sin(t*(rev?70:38))*(rev?1.6:.6));g.scale(sc,sc);drawVehicle(g,st.cfg,{t,glow:N||tab==='glow',boosting:boostShow>0||tab==='boost'&&Math.sin(t*3)>0,gas:rev,sus:tab==='tires'?Math.sin(t*4)*8:0});g.restore();
 drawParts(false);drawParts(true)}

/* ---------- TRACK (real physics lives in src/physics.js) ---------- */
const G=1500;
const R={x:0,y:0,vx:0,vy:0,s:0,ang:0,gr:true,air:0,spin:0,cp:0,tries:0,state:'drive',ct:0,fuel:1,earned:0,crashes:0,camX:0,camY:0,boosting:false,combo:0,ph:null,spec:null,world:null,car:null,acc:0,hit:null,crateHit:null,lastVy:0,stuck:0,trampCd:0};
const keys={gas:false,brake:false,boost:false};let lastAir=null;
// Spring stiffness per vehicle (lower = softer, bouncier suspension)
const HZ={car:5.5,buggy:4.5,truck:3.2,rocket:6};
function carSpec(c){const p=phys(c),T=VT[c.type];return{type:c.type,r:p.r,wb:T.wb,lift:T.lift,hz:HZ[c.type]*{street:1,offroad:.9,monster:.75}[c.tires],damp:.55,grip:{street:1.1,offroad:1.5,monster:1.7}[c.tires],bounce:Math.min(.5,p.bounce*.6),acc:p.acc,max:p.max}}
function updTries(){$('#tries').innerHTML=[0,1,2].map(i=>`<span class="${i<R.tries?'x':''}"></span>`).join('')}
function buildProg(){hud.pm=hud.fuel=-1;$('#prog').innerHTML=TRK.cp.slice(1).map(x=>`<b style="left:${x/TRK.fin*100}%"></b>`).join('')+'<b class="fin" style="left:calc(100% - 6px)"></b><em id="pm"></em>'}
function syncR(){const ch=R.car.chassis,p=fromP(ch.getPosition()),a=ch.getAngle(),v=ch.getLinearVelocity();R.x=p.x;R.y=p.y;R.ang=-a;R.vx=v.x*S;R.vy=-v.y*S;R.s=(v.x*Math.cos(a)+v.y*Math.sin(a))*S}
function spawn(){destroyCar(R.world,R.car);const x=TRK.cp[R.cp];R.car=createCar(R.world,R.spec,x,h(x),slope(x));Object.assign(R,{loopL:null,loopPh:0,state:'drive',air:0,spin:0,fuel:1,hit:null,crateHit:null,stuck:0,gr:true,acc:0});syncR();TRK.pads.forEach(p=>p.used=false);resetCrates(TRK,x+1);updTries()}
function resetRun(){R.ph=phys(st.cfg);R.spec=carSpec(st.cfg);R.world=createWorld(TRK,h);R.car=null;
 R.world.on('pre-solve',ct=>{const fa=ct.getFixtureA(),fb=ct.getFixtureB(),lp=fa.getUserData()==='loop'?fa:fb.getUserData()==='loop'?fb:null;if(!lp)return;
  const L=R.loopL;if(!L||R.loopPh!==1||lp!==L.fix||(lp===fa?fb:fa).getUserData()!=='wheel'){ct.setEnabled(false);return}
  const p=fromP((lp===fa?fb:fa).getBody().getPosition()),dx=p.x-L.x,above=p.y<L.y-L.r;
  if(!(above||(R.loopA<PI?dx>=0:dx<=0)))ct.setEnabled(false)});
 R.world.on('begin-contact',ct=>{const a=ct.getFixtureA(),b=ct.getFixtureB(),ua=a.getUserData(),ub=b.getUserData();
  if(ua==='head'&&ub==='ground'||ub==='head'&&ua==='ground')R.hit='head';
  const cr=ua==='crate'?a:ub==='crate'?b:null,other=cr===a?ub:ua;
  if(cr&&(other==='body'||other==='wheel'||other==='head')){const c=cr.getBody().getUserData().crate;if(!c.hit){c.hit=true;R.crateHit=c}}});
 Object.assign(R,{cp:0,tries:0,earned:0,crashes:0,combo:0});TRK.coins.forEach(c=>c.got=false);spawn();R.camX=R.x-400;R.camY=R.y-560}
function crash(why){why==='pit'?sfx.splash():sfx.crash();R.state='crash';R.ct=0;R.tries++;R.crashes++;R.combo=0;R.boosting=false;updTries();breakCar(R.world,R.car);
 R.car.chassis.applyAngularImpulse((Math.random()-.5)*R.car.mass*2,true);
 if(why==='pit')for(let i=0;i<30;i++)P.push({x:R.x,y:R.y,vx:(Math.random()-.5)*500,vy:-Math.random()*700,gr:G,life:1.2,col:TRK.theme.pit,s:10});
 for(let i=0;i<26;i++)P.push({x:R.x,y:R.y-40,vx:R.vx*.4+(Math.random()-.5)*600,vy:-Math.random()*600,gr:G,life:1.3,col:i%3?st.cfg.paint:TRK.theme.bands[1],s:8+Math.random()*8,vr:10})}
function finish(){R.state='done';const n=R.crashes<=1?3:R.crashes<=4?2:1,id=WORLDS[TI].id;st.stars[id]=Math.max(st.stars[id]||0,n);save();
 $('#stars').innerHTML=[0,1,2].map(i=>`<span class="${i<n?'on':''}">${IC.bigstar}</span>`).join('');sfx.finish();$('#finCoins').textContent='+'+(R.earned+20);addCoins(20);confetti();
 $('#finNext').style.display=TI<3&&unlocked(TI+1)?'flex':'none';setTimeout(()=>$('#fin').classList.add('open'),700)}
function scoreLanding(perfect){
 const n=Math.floor((Math.abs(R.spin)+.9)/(2*PI)),parts=[];let pts=0;
 if(n>0){parts.push((['','','Double ','Triple ','Mega '][Math.min(n,4)])+(R.spin<0?'Backflip':'Frontflip'));pts+=[0,5,15,30,50][Math.min(n,4)]}
 if(R.air>1.1){parts.push('Big Air');pts+=Math.floor(R.air*2)}
 if(perfect&&R.air>.5){parts.push('Perfect');pts+=3}
 if(!parts.length)return;R.combo++;const mult=Math.min(4,1+Math.floor((R.combo-1)/2));pts*=mult;R.earned+=pts;addCoins(pts);
 sfx.trick(n);toast((n?(R.spin<0?IC.ccw:IC.cw):IC.star)+`<span>${parts.join(' + ')}${mult>1?' x'+mult:''} +${pts}</span>`)}
const allBodies=f=>R.car.bodies().forEach(f);
function updTrack(dt){
 const ph=R.ph,car=R.car,ch=car.chassis,drive=R.state==='drive';
 for(const tp of TRK.tramps)tp.k=Math.max(0,tp.k-dt*2);R.trampCd=Math.max(0,R.trampCd-dt);
 let touch=drive&&car.wheels.some(wheelTouching);
 if(drive){
  const b=keys.boost&&R.fuel>0;R.boosting=b;
  if(b)R.fuel=Math.max(0,R.fuel-dt*.4/ph.fuel);else if(touch)R.fuel=Math.min(1,R.fuel+dt*.2);
  for(const j of car.joints){if(!j)continue;
   if(keys.gas){j.setMotorSpeed(-car.wheelMax);j.setMaxMotorTorque(car.torque)}
   else if(keys.brake){if(R.s>60){j.setMotorSpeed(0);j.setMaxMotorTorque(car.torque*1.6)}else{j.setMotorSpeed(car.wheelMax*.3);j.setMaxMotorTorque(car.torque*.6)}}
   else{j.setMotorSpeed(0);j.setMaxMotorTorque(car.torque*.03)}}
  if(b&&R.s<ph.max*1.45){const a=ch.getAngle(),f=car.mass*ph.boostP/S;ch.applyForceToCenter(pl.Vec2(Math.cos(a)*f,Math.sin(a)*f),true)}
  if(!touch){R.air+=dt;
   // In the air: gas spins backwards (backflip), brake spins forwards (front flip). Wings spin faster.
   // A pedal held down since take-off doesn't spin: let go and press again to flip (so holding gas is safe).
   if(R.air===dt){R.armG=!keys.gas;R.armB=!keys.brake}if(!keys.gas)R.armG=true;if(!keys.brake)R.armB=true;
   const dir=(keys.gas&&R.armG?1:0)-(keys.brake&&R.armB?1:0),cap=ph.spin*2.2;let w=ch.getAngularVelocity();
   if(R.air>.08&&dir){w+=dir*ph.spin*10*dt*Math.min(1,(R.air-.08)/.5);w=Math.max(-cap,Math.min(cap,w));ch.setAngularVelocity(w)}
   else if(R.air>.2)ch.setAngularVelocity(w*Math.pow(.4,dt));
   R.spin-=ch.getAngularVelocity()*dt}}
 // Step physics in time with the screen (60, 90 or 120 Hz), never more than 1/60 s at a time,
 // so the car moves a little every frame instead of stuttering.
 {const n=Math.max(1,Math.ceil(dt*60-.05)),sd=dt/n;for(let i=0;i<n;i++){R.lastVy=ch.getLinearVelocity().y;R.world.step(sd,8,3);updateCrates(TRK,sd)}}
 syncR();
 for(const w of car.wheels)w._rot=-w.getAngle();
 if(R.crateHit){const c=R.crateHit;R.crateHit=null;sfx.smash();R.earned+=c.n;addCoins(c.n);for(let i=0;i<8*c.n;i++)P.push({x:c.x,y:h(c.x)-28*c.n,vx:R.vx*.3+(Math.random()-.5)*400,vy:-150-Math.random()*400,gr:G,life:.9,col:i%2?'#c8873e':'#8a5a2b',s:6+Math.random()*8,vr:9})}
 if(R.state==='crash'){if((R.ct+=dt)>1.6){if(R.tries>=3&&R.cp<TRK.cp.length-1){R.cp++;R.tries=0;sfx.keepGoing();toast(IC.go+'Keep going!')}spawn()}}
 else if(drive){
  touch=car.wheels.some(wheelTouching);R.gr=touch;
  if(touch){
   if(R.air>.25){const a=slope(R.x),diff=Math.abs(wrap(R.ang-a));sfx.land(Math.abs(R.lastVy)*S/2200);scoreLanding(diff<.15);
    if(diff<.15&&R.air>.5){const a2=ch.getAngle(),k=120/S;allBodies(bd=>{const v=bd.getLinearVelocity();bd.setLinearVelocity(pl.Vec2(v.x+Math.cos(a2)*k,v.y+Math.sin(a2)*k))})}}
   R.air=0;R.spin=0;
   if(R.trampCd<=0)for(const tp of TRK.tramps)if(Math.abs(R.x-tp.x)<80){allBodies(bd=>{const v=bd.getLinearVelocity();bd.setLinearVelocity(pl.Vec2(Math.max(v.x,420/S),1350/S))});tp.k=1;R.trampCd=.7;sfx.boing()}
   for(const p of TRK.pads)if(!p.used&&Math.abs(R.x-p.x)<90){p.used=true;sfx.zoom();const a2=ch.getAngle(),k=520/S;allBodies(bd=>{const v=bd.getLinearVelocity();bd.setLinearVelocity(pl.Vec2(v.x+Math.cos(a2)*k,v.y+Math.sin(a2)*k))});for(let i=0;i<14;i++)P.push({x:R.x,y:R.y-10,vx:-200-Math.random()*300,vy:-Math.random()*200,life:.6,col:'#ffd23f',s:8})}
   if(keys.gas&&Math.abs(R.s)>60&&Math.random()<.6){const wp=fromP(car.wheels[0].getPosition());P.push({x:wp.x-20,y:wp.y+R.spec.r-4,vx:-R.s*.25+(Math.random()-.5)*80,vy:-Math.random()*220,gr:900,life:.7,col:TRK.theme.bands[Math.random()*3|0],s:6+Math.random()*6})}}
  // Loop-the-loop: enter at the bottom going right, go all the way round, come out the other side.
  for(const L of TRK.loops){const th=Math.atan2(L.y-L.r-R.y,R.x-L.x);
   if(R.loopL===L){if(R.loopPh===1){R.loopA+=wrap(th-R.loopTh);R.loopTh=th;if(touch){R.loopOff=0;if(Math.abs(R.loopA-PI)<.6)R.loopTop=true}else R.loopOff=(R.loopOff||0)+dt;
     if(R.loopA>2*PI-.35&&touch){R.loopPh=2;if(R.loopTop){R.combo++;R.earned+=10;addCoins(10);sfx.trick(2);toast(IC.redo+'<span>Loop! +10</span>')}}
     else if(R.loopOff>.3||R.loopA<-.4||Math.abs(R.x-L.x)>L.r+150){R.loopL=null;R.loopPh=0}}
    else if(Math.abs(R.x-L.x)>L.r+60){R.loopL=null;R.loopPh=0}}
   else if(!R.loopL&&R.px<L.x&&R.x>=L.x&&R.vx>0&&R.y>L.y-L.r){R.loopL=L;R.loopPh=1;R.loopA=0;R.loopTh=th;R.loopTop=false;R.loopOff=0}}
  R.px=R.x;
  // Never stuck: holding gas but not moving (beached on something) -> a little hop forward.
  if(touch&&keys.gas&&Math.hypot(R.vx,R.vy)<30){if((R.wedged=(R.wedged||0)+dt)>1.5){R.wedged=0;sfx.boing();allBodies(bd=>{const v=bd.getLinearVelocity();bd.setLinearVelocity(pl.Vec2(v.x+260/S,v.y+520/S))});ch.setAngularVelocity(0)}}else R.wedged=0;
  // Crash only when the driver's helmet hits the ground, or the car is stuck upside down.
  if(R.hit==='head')crash();
  else if(Math.abs(wrap(R.ang-slope(R.x)))>2&&Math.hypot(R.vx,R.vy)<150){if((R.stuck+=dt)>1)crash()}else R.stuck=0;
  if(R.state==='drive')for(const p of TRK.pits)if(R.x>p[0]&&R.x<p[1]&&R.y>p[2]+170){crash('pit');break}
  const cx=R.x+Math.sin(R.ang)*40,cy=R.y-Math.cos(R.ang)*40;
  for(const c of TRK.coins)if(!c.got&&Math.hypot(c.x-cx,c.y-cy)<75){c.got=true;R.earned++;sfx.coin();addCoins(1);for(let i=0;i<6;i++)P.push({x:c.x,y:c.y,vx:(Math.random()-.5)*300,vy:(Math.random()-.5)*300,life:.5,col:'#ffd23f',s:7})}
  while(R.cp<TRK.cp.length-1&&R.x>TRK.cp[R.cp+1]){R.cp++;R.tries=0;updTries();sfx.checkpoint();toast(IC.flag+'Checkpoint!')}
  if(R.x>TRK.fin&&R.state==='drive')finish()}
 const air=R.state==='drive'&&!R.gr&&R.air>.1;if(air!==lastAir){lastAir=air;$('#pGas').innerHTML=air?IC.ccw:IC.go;$('#pBrake').innerHTML=air?IC.cw:IC.back;$('#pGas').classList.toggle('air',air);$('#pBrake').classList.toggle('air',air)}
 const s=Math.min(H/900,W/1150),vw=W/s;R.camX+=(R.x-vw*.33-R.camX)*Math.min(1,dt*6);R.camY+=(R.y-560-R.camY)*Math.min(1,dt*3);
 {const pmv=Math.round(Math.min(100,R.x/TRK.fin*100)*4)/4,fv=Math.round(R.fuel*100);
  if(pmv!==hud.pm){hud.pm=pmv;const pm=$('#pm');if(pm)pm.style.left=pmv+'%'}if(fv!==hud.fuel){hud.fuel=fv;$('#fuel i').style.width=fv+'%'}}}
const hud={pm:-1,fuel:-1};
function drawTrack(t){
 const th=TRK.theme,s=Math.min(H/900,W/1150),vw=W/s,vh=H/s,ty=(vh-900)/2-Math.max(-80,Math.min(80,(R.camY-140)*.08));
 g.setTransform(DPR*s,0,0,DPR*s,0,DPR*s*ty);backdrop(th,0,vw,-ty,vh-ty,R.camX,t);
 g.setTransform(DPR*s,0,0,DPR*s,-R.camX*s*DPR,-R.camY*s*DPR);const x0=R.camX-20,x1=R.camX+vw+20,kp=TRK.kp;
 groundBands(th,x0,x1,R.camY+vh+50,h);
 for(const p of TRK.pits)if(p[1]>x0&&p[0]<x1){g.fillStyle=th.pit;g.globalAlpha=.85;g.fillRect(p[0],p[2]+330,p[1]-p[0],200);g.globalAlpha=1;g.fillStyle='rgba(255,255,255,.6)';for(let x=p[0];x<p[1];x+=30)g.fillRect(x,p[2]+330+Math.sin(t*4+x)*4,16,4)}
 for(let i=1;i<kp.length;i++)if(kp[i][2]==='q'&&kp[i][0]>x0&&kp[i-1][0]<x1){const a=kp[i-1][0],b=kp[i][0],mega=b-a>600;g.fillStyle=mega?'#e2463b':th.ramp;g.beginPath();for(let x=a+120;x<=b;x+=8)g.lineTo(x,h(x)-2);for(let x=b;x>=a+120;x-=8)g.lineTo(x,h(x)+22);g.closePath();if(th.night){g.save();g.strokeStyle=th.ramp;g.globalAlpha=.25;g.lineWidth=16;g.lineJoin='round';g.stroke();g.restore()}g.fill();
  g.fillStyle=mega?'#fff':'rgba(0,0,0,.25)';for(let x=a+160;x<b-10;x+=50){g.beginPath();g.moveTo(x,h(x)+2);g.lineTo(x+16,h(x+16)+10);g.lineTo(x,h(x)+18);g.lineTo(x+8,h(x+8)+10);g.closePath();g.fill()}
  g.fillStyle='#5a3a22';for(let x=a+250;x<b;x+=110)g.fillRect(x-4,h(x)+20,8,kp[i-1][1]-h(x))}
 for(const L of TRK.loops)if(L.x+L.r+60>x0&&L.x-L.r-60<x1){const cy=L.y-L.r,a0=PI/2+.3,a1=PI/2+2*PI-.3;g.fillStyle='#3b3f45';g.fillRect(L.x-L.r-40,cy,14,L.r+20);g.fillRect(L.x+L.r+26,cy,14,L.r+20);
  g.lineWidth=28;g.strokeStyle='#e2463b';g.beginPath();g.arc(L.x,cy,L.r+14,a0,a1);g.stroke();g.lineWidth=8;g.strokeStyle='#fff';g.setLineDash([34,30]);g.beginPath();g.arc(L.x,cy,L.r+14,a0,a1);g.stroke();g.setLineDash([]);g.lineWidth=4;g.strokeStyle='#ffd23f';g.beginPath();g.arc(L.x,cy,L.r+1,a0,a1);g.stroke()}
 for(const p of TRK.pads)if(p.x>x0-100&&p.x<x1+100){const y=h(p.x);g.fillStyle='#2b2f35';g.fillRect(p.x-90,y-6,180,10);for(let i=0;i<4;i++){g.fillStyle=p.used?'#777':`hsl(${45+((t*400+i*60)%60)},100%,55%)`;g.beginPath();const ax=p.x-70+i*42;g.moveTo(ax,y-5);g.lineTo(ax+18,y);g.lineTo(ax,y+4);g.lineTo(ax+8,y);g.closePath();g.fill()}}
 for(const tp of TRK.tramps)if(tp.x>x0-100&&tp.x<x1+100){const y=h(tp.x),k=tp.k*14;g.fillStyle='#e2463b';g.fillRect(tp.x-70,y-30,10,30);g.fillRect(tp.x+60,y-30,10,30);g.strokeStyle='#2a9df4';g.lineWidth=8;g.beginPath();g.moveTo(tp.x-66,y-30);g.quadraticCurveTo(tp.x,y-30+k*2,tp.x+66,y-30);g.stroke();g.fillStyle='#ffd23f';g.fillRect(tp.x-74,y-36,18,8);g.fillRect(tp.x+56,y-36,18,8)}
 for(const c of TRK.crates)for(const bd of c.bodies||[]){if(!bd.isActive())continue;const p=fromP(bd.getPosition());if(p.x<x0-80||p.x>x1+80)continue;g.save();g.translate(p.x,p.y);g.rotate(-bd.getAngle());g.fillStyle='#c8873e';g.fillRect(-27,-27,54,54);g.strokeStyle='#8a5a2b';g.lineWidth=5;g.strokeRect(-25,-25,50,50);g.beginPath();g.moveTo(-25,-25);g.lineTo(25,25);g.stroke();g.restore()}
 TRK.cp.slice(1).forEach((x,i)=>{const y=h(x),got=R.cp>i;g.fillStyle='#3b3f45';g.fillRect(x-3,y-150,6,150);g.fillStyle=got?'#3ddc84':'#fff';g.beginPath();g.moveTo(x+3,y-150);g.quadraticCurveTo(x+30,y-140+Math.sin(t*6)*6,x+60,y-135);g.quadraticCurveTo(x+30,y-125,x+3,y-112);g.fill()});
 {const F=TRK.fin,y=h(F);g.fillStyle='#3b3f45';g.fillRect(F-140,y-260,18,260);g.fillRect(F+122,y-260,18,260);for(let r=0;r<3;r++)for(let i=0;i<15;i++){g.fillStyle=(i+r)%2?'#111':'#fff';g.fillRect(F-140+i*18.67,y-280+r*18,18.67,18)}}
 for(const c of TRK.coins)if(!c.got&&c.x>x0&&c.x<x1){const k=Math.abs(Math.cos(t*4+c.x));g.fillStyle='#f4a300';ell(g,c.x,c.y,18*k+2,18);g.fillStyle='#ffe066';ell(g,c.x,c.y,12*k+1,12)}
 g.save();g.translate(R.x,R.y);g.rotate(R.ang);drawVehicle(g,st.cfg,{t,boosting:R.boosting&&R.state==='drive',gas:keys.gas,noWheels:true});g.restore();
 for(const w of R.car.wheels){const p=fromP(w.getPosition());drawWheel(g,p.x,p.y,R.spec.r,st.cfg.rim,w._rot||0,st.cfg.tires)}
 drawParts(false);g.setTransform(DPR,0,0,DPR,0,0);drawParts(true)}
[['pGas','gas'],['pBrake','brake'],['pBoost','boost']].forEach(([id,k])=>{const el=$('#'+id),off=()=>{keys[k]=false;el.classList.remove('on')};
 el.addEventListener('pointerdown',e=>{keys[k]=true;el.classList.add('on');try{el.setPointerCapture(e.pointerId)}catch(_){}});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,off))});
const KM={ArrowRight:'gas',KeyD:'gas',ArrowLeft:'brake',KeyA:'brake',Space:'boost',ArrowUp:'boost'};
addEventListener('keydown',e=>{if(KM[e.code]&&scene==='track'){keys[KM[e.code]]=true;e.preventDefault()}});addEventListener('keyup',e=>{if(KM[e.code])keys[KM[e.code]]=false});

/* ---------- scenes + loop ---------- */
let scene='home';
function go(sc){scene=sc;document.body.dataset.s=sc;P=P.filter(p=>p.scr);keys.gas=keys.brake=keys.boost=false;$('#fin').classList.remove('open');
 if(sc==='garage'){renderTabs();renderOpts();renderStats()}
 if(sc==='tracks')requestAnimationFrame(renderTracks);
 if(sc==='track'){buildProg();resetRun();lastAir=null}
 $('#bLights').classList.toggle('on',st.night);updJar()}
$('#bHome').onclick=$('#finHome').onclick=()=>go('home');$('#bGarage').onclick=()=>go('garage');$('#bTrack').onclick=$('#bDrive').onclick=()=>go('tracks');
$('#finAgain').onclick=()=>startTrack(TI);$('#finNext').onclick=()=>startTrack(TI+1);
$('#bRestart').onclick=()=>{if(R.state==='drive'){R.tries++;R.combo=0;if(R.tries>=3&&R.cp<TRK.cp.length-1){R.cp++;R.tries=0;sfx.keepGoing();toast(IC.go+'Keep going!')}spawn()}};
const sndIcon=()=>{$('#bSound').innerHTML=st.muted?IC.mute:IC.sound;$('#bSound').classList.toggle('on',!st.muted)};setMuted(st.muted);sndIcon();
$('#bSound').onclick=()=>{st.muted=!st.muted;setMuted(st.muted);sndIcon();save()};
document.addEventListener('pointerdown',e=>{initAudio();if(e.target.closest('.btn,.tab,.opt,.tcard'))sfx.tap()},true);
$('#bLights').onclick=()=>{st.night=!st.night;$('#bLights').classList.toggle('on',st.night);save()};
addEventListener('resize',()=>{if(scene==='tracks')renderTracks();if(scene==='garage')renderOpts()});
let last=performance.now(),T=0;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
 if(!popOpen){stepParts(dt);
  dog.vy+=1600*dt;dog.y=Math.min(0,dog.y+dog.vy*dt);if(dog.y===0)dog.vy=0;dog.happy=Math.max(0,dog.happy-dt);dog.full=Math.max(0,dog.full-dt);dog.shake=Math.max(0,dog.shake-dt);boostShow=Math.max(0,boostShow-dt);revShow=Math.max(0,revShow-dt);
  if((tummyT+=dt)>25){tummyT=0;st.tummy=Math.max(0,st.tummy-1);save()}if(st.treats<3&&(treatT+=dt)>40){treatT=0;st.treats++;save()}
  if(scene==='track'&&R.state!=='done')updTrack(dt)}
 {const drv=scene==='track'&&R.state==='drive'&&!popOpen;engine.set(drv||scene==='garage'&&(revShow>0||tab==='engine'),drv?(R.gr?R.s:Math.hypot(R.vx,R.vy))/R.ph.max:.25,drv?keys.gas:revShow>0,st.cfg.engine);setBoost(drv&&R.boosting,{small:'orange',big:'blue',mega:'purple'}[st.cfg.boost])}
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);
 if(scene==='home'||scene==='tracks')drawHome(T);else if(scene==='garage')drawGarage(T);else drawTrack(T);
 requestAnimationFrame(frame)}
go('home');requestAnimationFrame(frame);
document.fonts&&document.fonts.ready.then(updJar);

// Test hook for automated driving tests: only active when the address ends in ?debug
if(location.search.includes('debug'))window.__rw={R,keys,st,startTrack,go,TRK:()=>TRK,slope,h};
