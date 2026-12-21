const q=new URLSearchParams(location.search);
const $=id=>document.getElementById(id);
const BR=[
 {n:'مصر الجديدة',a:'83 شارع الميرغني',sched:'السبت · الاثنين · الأربعاء — 3 إلى 10 مساءً',
  open:{6:[15,22],1:[15,22],3:[15,22]}},
 {n:'التجمع الخامس',a:'مركز UMC · شارع التسعين الشمالي',sched:'الأحد · الثلاثاء · الخميس — 2 إلى 8 مساءً',
  open:{0:[14,20],2:[14,20],4:[14,20]}},
 {n:'الهرم',a:'شارع المنصورية',sched:'الجمعة 2–10 مساءً · السبت والاثنين والثلاثاء 9 صباحًا–4 عصرًا',
  open:{5:[14,22],6:[9,16],1:[9,16],2:[9,16]}}
];
const DN=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function cairoToday(){
 if(q.get('today')){const[a,b,c]=q.get('today').split('-').map(Number);return new Date(Date.UTC(a,b-1,c))}
 const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const[a,b,c]=p.split('-').map(Number);return new Date(Date.UTC(a,b-1,c));
}
const DAYS=[];const base=cairoToday();
for(let i=0;i<21;i++){const d=new Date(base.getTime()+i*864e5);
 DAYS.push({date:d,d:d.getUTCDate(),m:d.getUTCMonth(),y:d.getUTCFullYear(),wd:d.getUTCDay(),name:DN[d.getUTCDay()]})}
const winOf=(bi,di)=>BR[bi].open[DAYS[di].wd]||null;
const isOpen=(bi,di)=>!!winOf(bi,di);
function nearestOpen(bi,from){
 for(let dist=0;dist<DAYS.length;dist++){
  if(from+dist<DAYS.length&&isOpen(bi,from+dist))return from+dist;
  if(from-dist>=0&&isOpen(bi,from-dist))return from-dist;
 }return from;
}
const fmtH=h=>{const h12=h%12||12;return h12+':00'};
const period=(h,ws)=>h<12?'صباحًا':(ws!==undefined&&ws<12)?(h===12?'ظهرًا':'عصرًا'):'مساءً';
let branch=0,dayIdx=nearestOpen(0,0),timeHour=18,curC=dayIdx,morph=0,anim=null;
function clampTime(){
 const w=winOf(branch,dayIdx);if(!w)return;
 timeHour=Math.max(w[0],Math.min(w[1],timeHour));
}
clampTime();
function pos(i,c,W,H){
 const o=i-c,k=morph;
 const a=o*0.30,ax=W/2+Math.sin(a)*300,ay=104+(1-Math.cos(a))*176;
 const R=Math.min(140,H/2-26);const b=-Math.PI/2+o*0.42,bx=W/2+Math.cos(b)*R,by=H/2+Math.sin(b)*R;
 return{x:ax+(bx-ax)*k,y:ay+(by-ay)*k,
        s:Math.max(.45,1-Math.abs(o)*.13),
        op:Math.max(0,1-Math.abs(o)*(.22+.05*k))};
}
function deco(W,H){
 const g='rgba(216,189,138,',gold='#dcbf8d';
 const defs=`<defs><linearGradient id="gld" x1="0" x2="1"><stop offset="0" stop-color="#dcbf8d" stop-opacity="0"/><stop offset=".5" stop-color="#f0d9a8"/><stop offset="1" stop-color="#dcbf8d" stop-opacity="0"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#f0d9a8" stop-opacity=".5"/><stop offset="1" stop-color="#f0d9a8" stop-opacity="0"/></radialGradient></defs>`;
 const R=Math.min(140,H/2-26);const peakY=104+(H/2-R-104)*morph;
 return defs
  +`<g id="decoArc" opacity="${1-morph}"><path d="M ${W/2-300} 308 A 300 176 0 0 1 ${W/2+300} 280" fill="none" stroke="url(#gld)" stroke-width="1.4"/></g>`
  +`<g id="decoRing" opacity="${morph}"><circle cx="${W/2}" cy="${H/2}" r="${R+20}" fill="none" stroke="url(#gld)" stroke-width="1.3"/><circle cx="${W/2}" cy="${H/2}" r="${R-36}" fill="none" stroke="${g}.18)"/><circle cx="${W/2}" cy="${H/2}" r="86" fill="url(#glow)" opacity=".5"/></g>`
  +`<circle cx="${W/2}" cy="${peakY}" r="44" fill="url(#glow)"/><circle cx="${W/2}" cy="${peakY}" r="3.5" fill="${gold}"/><circle cx="${W/2}" cy="${peakY}" r="13" fill="none" stroke="${g}.55)"/>`;
}
const wheel=$('wheel');let dayEls=[];
function buildWheel(){
 const W=wheel.clientWidth,H=wheel.clientHeight;
 wheel.innerHTML=`<svg viewBox="0 0 ${W} ${H}">${deco(W,H)}</svg>`;
 dayEls=DAYS.map((d,i)=>{
  const el=document.createElement('div');
  el.dataset.i=i;el.setAttribute('role','button');
  el.innerHTML=`<div class="tick"></div><div class="dnum">${d.d}</div><div class="dname">${d.name}</div><div class="odot"></div>`;
  el.addEventListener('click',()=>{if(!dragMoved&&isOpen(branch,i))animateTo(i)});
  wheel.appendChild(el);return el;
 });
 layout();
}
function layout(){
 const W=wheel.clientWidth,H=wheel.clientHeight;
 for(let i=0;i<dayEls.length;i++){
  const el=dayEls[i],p=pos(i,curC,W,H),sel=Math.abs(i-curC)<.5,open=isOpen(branch,i);
  const cls='day'+(sel&&open?' sel':'')+(open?'':' closed');
  if(el.className!==cls)el.className=cls;
  el.style.transform=`translate3d(${p.x}px,${p.y}px,0) translate(-50%,-50%) scale(${sel&&open?1.38*p.s:p.s})`;
  el.style.opacity=open?p.op:Math.min(p.op,.62);
  el.style.zIndex=sel?5:2;
  el.children[2].style.opacity=Math.abs(i-curC)<1.6?1:0;
  el.children[3].style.opacity=open&&!sel&&Math.abs(i-curC)<2.6?.85:0;
  el.children[0].style.opacity=sel?0:.7;
 }
 const cd=$('centerDate');
 const wheelTop=wheel.offsetTop,centerY=wheelTop+H/2;
 const arcY=wheelTop+258,insideY=centerY-52;
 cd.style.transform=`translateY(${arcY+(insideY-arcY)*morph}px)`;
 $('dayHrs').style.opacity=morph;
 const arc=document.getElementById('decoArc'),ring=document.getElementById('decoRing');
 if(arc)arc.setAttribute('opacity',1-morph);
 if(ring)ring.setAttribute('opacity',morph);
}
function animateTo(i,dur=520){
 if(!isOpen(branch,i))return;
 dayIdx=i;clampTime();renderMeta();
 const from=curC,to=i,t0=performance.now();cancelAnimationFrame(anim);
 const step=t=>{const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,5);
  curC=from+(to-from)*e;layout();
  if(k<1)anim=requestAnimationFrame(step);else{curC=to;layout()}};
 anim=requestAnimationFrame(step);
}
let drag=null,dragMoved=false;
wheel.addEventListener('pointerdown',e=>{
 drag={x:e.clientX,c:curC,v:0,t:performance.now()};dragMoved=false;
 cancelAnimationFrame(anim);
 try{wheel.setPointerCapture(e.pointerId)}catch(_){}
});
wheel.addEventListener('pointermove',e=>{
 if(!drag)return;
 if(Math.abs(e.clientX-drag.x)>6)dragMoved=true;
 const nc=Math.max(0,Math.min(DAYS.length-1,drag.c+(drag.x-e.clientX)/62));
 const now=performance.now();
 const iv=(nc-curC)/Math.max(1,now-drag.t)*16;drag.v=drag.v*.65+iv*.35;drag.t=now;
 curC=nc;layout();
});
function endDrag(){
 if(!drag)return;
 const raw=Math.round(curC+drag.v*1.6);drag=null;
 const target=nearestOpen(branch,Math.max(0,Math.min(DAYS.length-1,raw)));
 animateTo(target);
 setTimeout(()=>dragMoved=false,60);
}
wheel.addEventListener('pointerup',endDrag);
wheel.addEventListener('pointercancel',endDrag);
function renderMeta(){
 $('branches').innerHTML=BR.map((b,i)=>
  `<span class="${i===branch?'sel':''}" data-branch="${i}">${b.n}</span>`).join('');
 [...$('branches').children].forEach(sp=>sp.onclick=()=>setBranch(+sp.dataset.branch));
 $('addr').innerHTML=`${BR[branch].a}<br><span class="sched">${BR[branch].sched}</span>`;
 const d=DAYS[dayIdx],w=winOf(branch,dayIdx);
 $('bigDate').innerHTML=`${d.name} <em>${d.d}</em> ${MN[d.m]}`;
 $('dayHrs').textContent=w?`${fmtH(w[0])} ${period(w[0],w[0])} — ${fmtH(w[1])} ${period(w[1],w[0])}`:'';
 let th='';
 if(w){
  th+=`<span class="closed" aria-disabled="true">${fmtH(w[0]-1)}</span>`;
  for(let h=w[0];h<=w[1];h++)
   th+=`<span class="${h===timeHour?'sel':''}" data-hour="${h}">${fmtH(h)}</span>`;
  th+=`<span class="closed" aria-disabled="true">${fmtH(w[1]+1)}</span>`;
 }
 $('times').innerHTML=th;
 $('times').classList.toggle('compact',w&&(w[1]-w[0]+3)>9);
 [...$('times').children].forEach(sp=>{
  if(sp.dataset.hour)sp.onclick=()=>{timeHour=+sp.dataset.hour;renderMeta()};
 });
 $('summary').innerHTML=`<em>${d.name} ${d.d} ${MN[d.m]}</em> · ${fmtH(timeHour)} ${period(timeHour,w?w[0]:undefined)}<span class="sep"> · </span><span class="br">${BR[branch].n}</span>`;
 $('wa').href='https://wa.me/201210304060?text='+encodeURIComponent(
  `أهلاً، عاوزة أحجز استشارة: فرع ${BR[branch].n}، ${d.name} ${d.d} ${MN[d.m]} ${d.y}، الساعة ${fmtH(timeHour)} ${period(timeHour,w?w[0]:undefined)}.`);
 layout();
}
function setBranch(i){
 if(i===branch)return;
 branch=i;
 const target=isOpen(branch,dayIdx)?dayIdx:nearestOpen(branch,dayIdx);
 dayIdx=target;clampTime();renderMeta();
 const from=curC,to=target,t0=performance.now();cancelAnimationFrame(anim);
 const step=t=>{const k=Math.min(1,(t-t0)/700),e=1-Math.pow(1-k,3);
  curC=from+(to-from)*e;layout();
  if(k<1)anim=requestAnimationFrame(step);else{curC=to;layout()}};
 anim=requestAnimationFrame(step);
}
window.setBranch=setBranch;
window.__state=()=>({branch,dayIdx,timeHour,curC,morph,
 day:DAYS[dayIdx].name+' '+DAYS[dayIdx].d+' '+MN[DAYS[dayIdx].m]+' '+DAYS[dayIdx].y,
 open:DAYS.map((_,i)=>isOpen(branch,i)),
 summary:$('summary').textContent,wa:$('wa').href,
 times:[...$('times').children].map(s=>s.textContent+(s.className.includes('closed')?'✕':''))});
let opened=false;
let calRaf=null;
function openCal(){
 cancelAnimationFrame(calRaf);
 const t0=performance.now();
 const step=t=>{
  const el=(t-t0)/1000;
  document.documentElement.style.setProperty('--rail',1-ease(el/0.55));
  document.documentElement.style.setProperty('--p',ease(el/1.1));
  const calK=ease((el-0.18)/0.55);
  $('cal').style.opacity=calK;$('cal').classList.toggle('on',calK>0.05);
  $('cal').style.transform=`translateY(${(1-calK)*18}px)`;
  morph=ease((el-0.35)/0.85);
  layout();
  if(el<1.3)calRaf=requestAnimationFrame(step);
  else{morph=1;layout();}
 };
 calRaf=requestAnimationFrame(step);
}
addEventListener('message',e=>{if(e.data&&e.data.type==='restart')openCal()});
$('calItem').addEventListener('click',openCal);
$('backBtn').addEventListener('click',()=>parent.postMessage({type:'back'},'*'));
document.getElementById('closeBtn').addEventListener('click',()=>parent.postMessage({type:'close'},'*'));

const ease=k=>k<0?0:k>1?1:1-Math.pow(1-k,3);
const seg=(t,a,b)=>ease((t-a)/(b-a));
const lerp=(a,b,k)=>a+(b-a)*k;
window.setT=function(t){
 document.documentElement.style.setProperty('--rail',1-seg(t,0.95,1.85));
 document.documentElement.style.setProperty('--p',seg(t,0.95,3.15));
 const ring=$('tapring');
 const rings=[[0.55,288,312],[3.55,197,92],[5.0,92,92],[6.45,null,null],[7.85,null,null],[9.05,300,92]];
 let shown=false;
 for(const[rt,rx,ry]of rings){
  const k=(t-rt)/0.55;
  if(k>0&&k<1){
   let x=rx,y=ry;
   if(x===null&&rt<7){const p=pos(6,2,wheel.clientWidth,wheel.clientHeight);
    x=p.x;y=wheel.offsetTop+p.y}
   if(x===null){x=197;y=$('times').offsetTop+16}
   ring.style.opacity=1-k;ring.style.left=x+'px';ring.style.top=y+'px';
   ring.style.transform=`scale(${0.5+k*1.1})`;shown=true;
  }
 }
 if(!shown)ring.style.opacity=0;
 const calK=seg(t,1.55,2.65);
 $('cal').style.opacity=calK;$('cal').classList.toggle('on',calK>0.05);
 $('cal').style.transform=`translateY(${(1-calK)*26}px)`;
 morph=seg(t,2.35,3.95);
 if(t<3.8){branch=0;dayIdx=0;timeHour=18}
 else if(t<5.25){branch=1;dayIdx=1;timeHour=18}
 else if(t<6.7){branch=2;dayIdx=2;timeHour=16}
 else if(t<8.1){branch=2;dayIdx=6;timeHour=16}
 else if(t<9.3){branch=2;dayIdx=6;timeHour=19}
 else{branch=0;dayIdx=7;timeHour=19}
 if(t<3.8)curC=0;
 else if(t<5.25)curC=lerp(0,1,seg(t,3.8,4.6));
 else if(t<6.7)curC=lerp(1,2,seg(t,5.25,6.05));
 else if(t<9.3)curC=lerp(2,6,seg(t,6.7,7.7));
 else curC=lerp(6,7,seg(t,9.3,10.1));
 buildWheel();renderMeta();
};
buildWheel();renderMeta();
addEventListener('resize',()=>{buildWheel();renderMeta()});
if(q.has('t'))setT(+q.get('t'));
else if(q.get('state')==='wheel'){
 morph=1;opened=true;
 document.documentElement.style.setProperty('--rail',0);
 document.documentElement.style.setProperty('--p',1);
 $('cal').classList.add('on');$('cal').style.opacity=1;
 buildWheel();renderMeta();
}
