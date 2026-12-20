const C=[
{t:"وصفة قرارٍ <span class='red'>دقيقة</span>",h:"وصفة قرار دقيقة",s:"اللي محتاجة تعرفيه قبل أي قرار",b:"قبل ما تقرري، اعرفي: إيه اللي هيتغير فعلاً، وإيه حدوده، وإيه بديلك لو استنيتي. القرار الصح مش الأسرع… القرار اللي فاهماه.",c:"اسألي عن قرارِك واتساب"},
{t:"الحقيقة عن <span class='red'>النتيجة</span>",h:"الحقيقة عن النتيجة",s:"طبيعية… مش نسخة من صورة",b:"النتيجة الطبيعية مش نسخة من صورة. ملامحك وجسمك ليهم حدود، وشغلي أوصلك لأحسن نسخة منكِ… مش لشكل حد تاني.",c:"ناقشي نتيجتك واتساب"},
{t:"حقكِ <span class='red'>تسألي</span> قبل أي حاجة",h:"حقك تسألي",s:"أسئلة تحميكِ قبل العملية",b:"اسألي عن خبرة الدكتور، والمكان، والتخدير، والمتابعة بعد العملية. اللي يضايقه سؤالك… ما يطمنكيش.",c:"اسألي سؤالك واتساب"},
{t:"إمتى أقولك <span class='red'>لأ</span>",h:"إمتى أقولك لأ",s:"لأ اللي تحميكِ",b:"لو التوقيت غلط، أو توقعك أكبر من الممكن، أو العملية مش هتفيدك… هقولك لأ. دي حماية ليكِ، مش رفض ليكِ.",c:"خدي رأي صريح واتساب"},
{t:"التخدير والألم <span class='red'>بصراحة</span>",h:"التخدير والألم بصراحة",s:"من حقك تعرفي قبل، مش بعد",b:"هتحسي بإيه؟ وإمتى؟ وإيه خطة الألم من أول ساعة؟ من حقك تعرفي قبل العملية، مش تتفاجئي بعدها.",c:"اسألي عن التخدير واتساب"},
{t:"التعافي مش <span class='red'>أسبوع</span> وخلاص",h:"التعافي على مراحل",s:"النتيجة بتتشكل مع الوقت",b:"التورم بيهدى على مراحل، والنتيجة بتتشكل مع الوقت. اللي يستعجلك في الحكم على النتيجة… بيظلمك.",c:"اسألي عن تعافيك واتساب"},
{t:"الندبة… <span class='red'>الحقيقة كاملة</span>",h:"الندبة… الحقيقة كاملة",s:"جزء من الخطة من أول يوم",b:"أي جراحة ليها أثر، ومكانه وشكله جزء من الخطة من أول يوم. اسألي عنه قبل العملية، مش بعدها.",c:"اسألي عن الندبة واتساب"},
{t:"قبل قرار <span class='red'>تندمي</span> عليه",h:"قبل قرار تندمي عليه",s:"الرأي التاني حماية، مش شك",b:"رأي تاني مش شك… دي حماية. خصوصاً لو اتقالك اعملي بسرعة، أو اتوعدتي بنتيجة مضمونة.",c:"خدي رأي تاني واتساب"},
{t:"جسمك بيقول <span class='red'>إيه</span>؟",h:"جسمك بيقول إيه؟",s:"تفاصيل صغيرة تغيّر الخطة",b:"تحاليل، أدوية، تدخين، وحمل أو رضاعة… تفاصيل صغيرة ممكن تغيّر التوقيت والخطة كلها. قوليها كلها.",c:"ابعتّي تفاصيلك واتساب"},
{t:"رسالتي <span class='red'>ليكِ</span>",h:"رسالتي ليكِ",s:"من الدكتور، قبل ما تقرري",b:"أنا مش هعملك عملية مش محتاجاها، ومش هوعدك بالمستحيل. هقولك الحقيقة كاملة، وانتِ تقرري بهدوء.",c:"ردي على الدكتور واتساب"}];
const q=new URLSearchParams(location.search);
const stage=document.getElementById('stage'),book=document.getElementById('book'),stack=document.getElementById('stack');
const root=document.documentElement.style;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const easeOQ=p=>1-Math.pow(1-p,4);
let cur=0,flipping=false,opened=false,writeTimers=[];
const papers=C.map((d,i)=>{const el=document.createElement('div');el.className='paper';
 el.innerHTML=`<img class="sheet" src="../assets/rx-sheet.webp" alt=""><div class="zone"><div class="title">${d.t}</div><div class="body">${d.b.split(' ').map(w=>`<span class="word">${w}</span>`).join(' ')}</div></div><div class="endRow"><div class="stamp">د. أحمد النجار<br>جراحة التجميل<br>وتنسيق القوام</div><img class="sig" src="../assets/signature-blue.webp" alt=""></div><div class="shade"></div>${i<9?'<button class="mark" aria-label="التالي">الروشتة التالية</button>':''}`;
 stack.appendChild(el);return el;});
const dots=document.getElementById('dots');dots.innerHTML=C.map(()=>'<i></i>').join('');
function layout(e=0){
 papers.forEach((el,i)=>{el.style.zIndex=String(20-i);
  el.style.visibility=(i<cur||i>cur+1)?'hidden':'visible';
  el.style.transform='';el.style.opacity='1';});
 if(e>0&&cur<9){const el=papers[cur];
  el.style.transformOrigin='right top';
  el.style.transform=`translate(${-118*e}%,${26*e}%) rotate(${-17*e}deg)`;
  el.style.opacity=String(e>.92?Math.max(0,(1-e)/.08):1-.25*e);}
 const d=C[cur];
 document.getElementById('num').textContent=String(cur+1).padStart(2,'0')+'/10';
 document.getElementById('cta').textContent=d.c;
 [...dots.children].forEach((x,i)=>x.classList.toggle('on',i<=cur));
 document.getElementById('hint').textContent=cur===9?'دي آخر روشتة':'شدّي الشريط الذهبي… الروشتة تنسحب بميل وتظهر اللي بعدها';}
function resetPaper(i){const el=papers[i];if(!el)return;
 el.classList.add('resetting');
 el.querySelectorAll('.word').forEach(w=>w.classList.remove('on'));
 el.querySelector('.title').classList.remove('on');
 el.querySelector('.endRow').classList.remove('show');
 void el.offsetWidth;el.classList.remove('resetting');}
function writeIn(i,fast){writeTimers.forEach(clearTimeout);writeTimers=[];
 const el=papers[i],words=[...el.querySelectorAll('.word')];
 resetPaper(i);
 if(fast==='instant'){el.querySelector('.title').classList.add('on');words.forEach(w=>w.classList.add('on'));el.querySelector('.endRow').classList.add('show');return;}
 writeTimers.push(setTimeout(()=>el.querySelector('.title').classList.add('on'),120));
 let k=0;const step=()=>{if(k<words.length){words[k++].classList.add('on');writeTimers.push(setTimeout(step,fast?55:95+Math.random()*70));}
  else writeTimers.push(setTimeout(()=>el.querySelector('.endRow').classList.add('show'),350));};
 writeTimers.push(setTimeout(step,420));}
function next(fast){if(flipping||cur>=9)return;flipping=true;writeTimers.forEach(clearTimeout);writeTimers=[];resetPaper(cur+1);
 const t0=performance.now(),dur=fast?620:980;
 const tick=t=>{let f=Math.min(1,(t-t0)/dur),e=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2;layout(e);
  if(f<1)requestAnimationFrame(tick);else{cur++;flipping=false;layout(0);writeIn(cur,fast);}};
 requestAnimationFrame(tick);}
papers.forEach(el=>{const m=el.querySelector('.mark');if(m)m.addEventListener('click',ev=>{ev.stopPropagation();next();});});
let sx=null;stack.addEventListener('pointerdown',e=>sx=e.clientX);
stack.addEventListener('pointerup',e=>{if(sx!==null&&sx-e.clientX>55)next();sx=null;});
document.getElementById('cta').onclick=()=>{const d=C[cur];
 const m='دكتور أحمد، قرأت «'+d.h+'» على الروشتة، وعاوزة أعرف أكتر.';
 location.href='https://wa.me/201210304060?text='+encodeURIComponent(m);};
window.__setT=function(t){
 const ring=document.getElementById('tapring'),item=document.getElementById('noteItem');
 const r=item.getBoundingClientRect(),sr=stage.getBoundingClientRect();
 ring.style.left=(r.left-sr.left+r.width/2)+'px';ring.style.top=(r.top-sr.top+34)+'px';
 const rp=seg(t,.7,1.3);ring.style.opacity=rp>0&&rp<1?.95:0;
 ring.style.transform='scale('+(0.6+rp*0.9)+')';
 root.setProperty('--rail',1-easeOQ(seg(t,1.2,1.9)));
 root.setProperty('--open',easeOQ(seg(t,1.2,2.15)));
 book.classList.toggle('on',t>1.2);};
let raf=null;
function playOpen(){const t0=performance.now();cancelAnimationFrame(raf);
 (function step(now){const p=clamp((now-t0)/950,0,1);window.__setT(1.2+p*.95);
  if(p<1)raf=requestAnimationFrame(step);})(t0);}
function restart(){cur=0;flipping=false;opened=true;papers.forEach((_,i)=>resetPaper(i));layout(0);playOpen();writeIn(0);}
document.getElementById('noteItem').onclick=()=>{if(!opened)restart();};
document.getElementById('closeBtn').onclick=()=>parent.postMessage({type:'close'},'*');
document.getElementById('back').onclick=()=>parent.postMessage({type:'back'},'*');
window.__flip={next,layout,go:i=>{cur=i;layout(0);writeIn(cur,'instant');},state:()=>cur};
layout(0);window.__setT(0);
if(q.get('state')==='final'){window.__setT(2.15);writeIn(0,'instant');}
if(q.has('slide')){cur=Math.min(9,Math.max(0,parseInt(q.get('slide'))-1));window.__setT(2.15);layout(0);writeIn(cur,'instant');}
addEventListener('message',e=>{if(e.data&&e.data.type==='restart')restart();});
