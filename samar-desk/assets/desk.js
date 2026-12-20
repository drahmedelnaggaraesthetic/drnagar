const st=document.getElementById('stage');
const qs=new URLSearchParams(location.search);
const tParam=qs.get('t');
const P=(x,y)=>[x*3.93,y*8.52];
const pts=[[16,36],[30,31],[46,34],[58,28]];
let d='';pts.forEach((p,i)=>{const[x,y]=P(p[0],p[1]);
 if(i===0)d=`M${x} ${y}`;else{const[px,py]=P(pts[i-1][0],pts[i-1][1]);d+=` Q${(px+x)/2} ${(py+y)/2-11} ${x} ${y}`}});
const items=[
 {n:'01',t:'شاشتها',s:'اسأليها وترد بمصدر'},
 {n:'02',t:'تقويمها',s:'احجزي موعدك'},
 {n:'03',t:'دفترها',s:'سيبي رسالتك على روشتته'}];
st.innerHTML=`
<div class="scene" id="scene"><div class="photo" id="photo"></div><div class="dim"></div><div class="shadeR" id="shadeR"></div>
<svg class="sky" viewBox="0 0 393 852" preserveAspectRatio="none">
<path class="thread" id="thread" d="${d}"/>
${pts.map((p,i)=>{const[x,y]=P(p[0],p[1]);return `<circle class="star ${i%2?'cool':''}" data-i="${i}" cx="${x}" cy="${y}" r="3"/>`}).join('')}
<circle class="halo" id="halo" cx="${46*3.93}" cy="${34*8.52}" r="17"/>
</svg>
<div class="glass"><div class="refl" id="refl">التورّم ده طبيعي؟</div></div></div>
<div class="chrome"><b>مكتب سمر</b><span id="closeBtn" style="cursor:pointer">اسحبي ✕</span></div>
<div class="rail" id="rail"><div class="spine"></div>
<div class="presence"><div class="online"><span class="dotlive"></span>سمر على مكتبها</div><small>اكتبي سؤالك، وهي ترد عليكِ</small></div>
${items.map(i=>`<div class="item"><span class="n">${i.n}</span><b>${i.t}</b><span class="s">${i.s}</span></div>`).join('')}
</div>
<div class="tapring" id="tapring"></div>
<div class="lower" id="lower"><div class="hello">أهلاً بيكِ،<br><em>أنا سمر.</em></div><p class="voice">أنا اللي بردّ عليكِ من العيادة. دوسي على الحاجة اللي محتاجاها على مكتبي نفسه.</p></div>
<div class="bottom" style="display:none">
  <div class="q fade" data-at=".68">التورّم ده <em>طبيعي؟</em></div>
  <div class="rows">
    <div class="row fade" data-at=".76"><span class="lbl">الطبيعي</span><span class="body">تورّم يزيد أول ٣ أيام، ويهدى من الخامس.</span></div>
    <div class="row fade" data-at=".83"><span class="lbl w">انتبهي</span><span class="body">حرارة، أو ألم بيزيد مش بيقلّ.</span></div>
  </div>
  <div class="foot fade" data-at=".90"><span class="go"><svg class="bk-arrow" width="48" height="12" viewBox="0 0 48 12" aria-hidden="true"><path d="M1 6h44M39 1.5 45.5 6 39 10.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>من هنا مكتب سمر</span></span><span class="src">المصدر ظاهر · المكتبة الطبية<br>فصل التعافي</span></div>
</div>`;
const clamp=x=>Math.max(0,Math.min(1,x));
const seg=(t,a,b)=>clamp((t-a)/(b-a));
const ease=x=>1-Math.pow(1-x,3);
function render(t){
 const tap=ease(seg(t,.13,.20))*(1-ease(seg(t,.20,.27)));
 const tr=document.getElementById('tapring');
 tr.style.opacity=tap*.95;
 tr.style.transform=`scale(${.55+ease(seg(t,.13,.27))*.75})`;
 const out=ease(seg(t,.21,.35));
 ['rail','lower'].forEach(id=>{const el=document.getElementById(id);
   el.style.opacity=1-out;
   el.style.transform=`translateX(${out*26}px)`;});
 document.getElementById('shadeR').style.opacity=1-out;
 const push=ease(seg(t,.21,.58));
 document.getElementById('scene').style.transform='none';
 const ph=document.getElementById('photo');
 ph.style.filter=`brightness(${.94-push*.44}) saturate(${.96-push*.31})`;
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
render(0);
const pages=['screen','calendar','notebook'];
document.querySelectorAll('.item').forEach((el,i)=>{el.style.cursor='pointer';el.addEventListener('click',()=>parent.postMessage({type:'open',page:pages[i]},'*'))});
document.getElementById('closeBtn').addEventListener('click',()=>parent.postMessage({type:'close'},'*'));
