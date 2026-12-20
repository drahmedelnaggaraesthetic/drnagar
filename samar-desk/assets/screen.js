const st=document.getElementById('stage');
const qs=new URLSearchParams(location.search);
const tParam=qs.get('t');
/* Points anchored to the PHOTO itself (image coords %), well inside the monitor
   display (image x 7-44.5%, y 28.5-52.5%), so they track the screen at any
   viewport size instead of floating outside it. */
const pts=[[13,42],[20,36],[27,40],[34,35]];
let d='';
st.innerHTML=`
<div class="scene" id="scene"><div class="photo" id="photo"></div><div class="dim"></div>
<svg class="sky" id="sky" preserveAspectRatio="none">
<path class="thread" id="thread" d=""/>
${pts.map((p,i)=>`<circle class="star ${i%2?'cool':''}" data-i="${i}" r="3"/>`).join('')}
<circle class="halo" id="halo" r="17"/>
</svg>
<div class="glass" id="glass"><div class="refl" id="refl">التورّم ده طبيعي؟</div></div></div>
<div class="chrome"><b>مكتب سمر</b><span id="closeBtn">اسحبي ✕</span></div>
<div class="bottom">
  <div class="q fade" data-at=".68" id="qTitle">التورّم ده <em>طبيعي؟</em></div>
  <div class="rows">
    <div class="row fade" data-at=".76"><span class="lbl" id="lbl1">الطبيعي</span><span class="body" id="line1">تورّم يزيد أول ٣ أيام، ويهدى من الخامس.</span></div>
    <div class="row fade" data-at=".83"><span class="lbl w" id="lbl2">انتبهي</span><span class="body" id="line2">حرارة، أو ألم بيزيد مش بيقلّ.</span></div>
  </div>
  <div class="askrow fade" data-at=".88"><input id="qInput" type="text" aria-label="سؤالك" autocomplete="off"><button id="askBtn" type="button">اسألي</button></div>
  <div class="foot fade" data-at=".92"><span id="backBtn"><svg class="bk-arrow" width="48" height="12" viewBox="0 0 48 12" aria-hidden="true"><path d="M1 6h44M39 1.5 45.5 6 39 10.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>من هنا مكتب سمر</span></span><span class="src" id="srcLine">المصدر ظاهر · المكتبة الطبية</span></div>
</div>`;
function layout(){
 /* replicate background: url 18% 20%/cover on the 900x1125 hero photo */
 const W=st.clientWidth,H=st.clientHeight;
 const sc=Math.max(W/900,H/1125),dw=900*sc,dh=1125*sc;
 const ox=(W-dw)*.18,oy=(H-dh)*.20;
 const M=(x,y)=>[ox+x/100*dw,oy+y/100*dh];
 const sky=document.getElementById('sky');
 sky.setAttribute('viewBox',`0 0 ${W} ${H}`);
 let dd='';pts.forEach((p,i)=>{const[x,y]=M(p[0],p[1]);
  if(i===0)dd=`M${x} ${y}`;else{const[px,py]=M(pts[i-1][0],pts[i-1][1]);dd+=` Q${(px+x)/2} ${(py+y)/2-11} ${x} ${y}`}});
 document.getElementById('thread').setAttribute('d',dd);
 document.querySelectorAll('.star').forEach(el=>{const p=pts[+el.dataset.i];const[x,y]=M(p[0],p[1]);
  el.setAttribute('cx',x);el.setAttribute('cy',y);});
 const[hx,hy]=M(27,40),halo=document.getElementById('halo');
 halo.setAttribute('cx',hx);halo.setAttribute('cy',hy);
 /* glass + reflection clipped to the monitor display quad in the photo */
 const quad=[[7.5,29.5],[44,27.8],[44,50.8],[7.5,53.5]].map(q=>M(q[0],q[1]));
 document.getElementById('glass').style.clipPath=
  'polygon('+quad.map(q=>`${q[0]/W*100}% ${q[1]/H*100}%`).join(',')+')';
 const[rx,ry]=M(9,41),[rx2]=M(43,41),refl=document.getElementById('refl');
 refl.style.left=rx+'px';refl.style.width=(rx2-rx)+'px';refl.style.top=ry+'px';
}
layout();addEventListener('resize',layout);
const clamp=x=>Math.max(0,Math.min(1,x));
const seg=(t,a,b)=>clamp((t-a)/(b-a));
const ease=x=>1-Math.pow(1-x,3);
function render(t){
 const push=ease(seg(t,.05,.58));
 document.getElementById('scene').style.transform='none'; /* stable: no zoom/push */
 document.getElementById('photo').style.filter=`brightness(${.94-push*.44}) saturate(${.96-push*.31})`;
 const th=document.getElementById('thread');
 const L=th.getTotalLength();
 th.style.strokeDasharray=L;
 th.style.strokeDashoffset=L*(1-ease(seg(t,.40,.70)));
 document.querySelectorAll('.star').forEach(s=>{
   const i=+s.dataset.i;
   s.style.opacity=ease(seg(t,.44+i*.07,.58+i*.07));
 });
 document.getElementById('halo').style.opacity=ease(seg(t,.64,.80))*.9;
 document.getElementById('refl').style.opacity=ease(seg(t,.56,.76));
 document.querySelectorAll('.fade').forEach(el=>{
   const at=+el.dataset.at, k=ease(seg(t,at,at+.09));
   el.style.opacity=k;
   el.style.transform=`translateY(${(1-k)*18}px)`;
 });
}
let rafId=null,t0=performance.now();const DUR=3400;
function play(){cancelAnimationFrame(rafId);t0=performance.now();
 (function tick(now){const t=clamp((now-t0)/DUR);render(t);
   if(t<1)rafId=requestAnimationFrame(tick);})(t0);}
if(tParam!==null){render(parseFloat(tParam));}else{play();}
addEventListener('message',e=>{if(e.data&&e.data.type==='restart')play();});
document.getElementById('backBtn').addEventListener('click',()=>parent.postMessage({type:'back'},'*'));
document.getElementById('closeBtn').addEventListener('click',()=>parent.postMessage({type:'close'},'*'));
(function(){
const norm=x=>(x||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').trim();
const input=document.getElementById('qInput');
const $=id=>document.getElementById(id);
function setTwo(title,l1,line1,l2,line2,src){
 $('qTitle').textContent=title;$('lbl1').textContent=l1;$('line1').textContent=line1;
 $('lbl2').textContent=l2;$('line2').textContent=line2;
 if(src)$('srcLine').innerHTML=src;
 /* gentle re-settle of the two lines only */
 document.querySelectorAll('.bottom .fade').forEach(el=>{el.style.opacity=1;el.style.transform='none';});
}
function ask(q){q=(q||'').trim();if(!q)return;const n=norm(q);
 const rf=$('refl');if(rf)rf.textContent=q.length>26?q.slice(0,26)+'…':q;
 if((window.SAMAR_DANGER||[]).some(d=>n.includes(norm(d)))){
  setTwo('دي علامة ما تستناش إجابة عامة','تواصلي الآن','كلمي العيادة فورًا ووصفي العرض وتوقيته.','انتبهي','أو اطلبي رعاية عاجلة لو الأعراض شديدة أو بتزيد.',
   '<a target="_top" href="https://wa.me/201210304060?text='+encodeURIComponent('أهلًا، عندي عرض قلقني: '+q)+'">أرسلي للعيادة على واتساب ↗</a>');
  return;}
 let best=null,bs=0;(window.SAMAR_QA||[]).forEach(e=>{let sc=0;e.k.forEach(k=>{if(n.includes(norm(k)))sc+=norm(k).length});if(sc>bs){bs=sc;best=e}});
 if(best&&bs>=3){
  setTwo(best.t,'الطبيعي',best.n,'انتبهي',best.w,
   'المصدر: مكتبة د. أحمد النجار · <a target="_top" href="'+best.s[1]+'">'+best.s[0]+' ↗</a>');
 }else{
  setTwo('السؤال ده محتاج العيادة','بصدق','سمر ما لقيتش إجابة موثوقة من المكتبة لسؤالك.','انتبهي','ومش هتخمّن — ابعتيه للعيادة.',
   '<a target="_top" href="https://wa.me/201210304060?text='+encodeURIComponent('أهلًا، سؤالي: '+q)+'">ابعتِي سؤالك على واتساب ↗</a>');
 }
}
$('askBtn').onclick=()=>ask(input.value);
input.addEventListener('keydown',e=>{if(e.key==='Enter')ask(input.value)});
/* no scroll/swipe area at all; keyboard only on direct tap of the input */
(function(){let down=null,moved=false,suppressUntil=0;
 addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,t:e.target};moved=false;},{passive:true,capture:true});
 addEventListener('pointermove',e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>9){moved=true;suppressUntil=Date.now()+700;}},{passive:true,capture:true});
 addEventListener('pointerup',()=>{if(moved)suppressUntil=Date.now()+700;down=null;},{passive:true,capture:true});
 input.addEventListener('focus',()=>{const direct=down&&down.t===input&&!moved;
   if(!direct&&Date.now()<suppressUntil)input.blur();});
})();
})();
