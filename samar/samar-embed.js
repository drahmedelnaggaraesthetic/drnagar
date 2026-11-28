(function(){
 if(window.__samarInline)return;window.__samarInline=1;
 var CHAT_URL=window.SAMAR_CHAT_URL||'/samar/',IMG=window.SAMAR_IMG||'/samar/samar.png';
 var EN=(window.SAMAR_LANG||document.documentElement.lang||'').toLowerCase().indexOf('en')===0;
 var L=EN?{name:'Samar',sub:'Your smart companion',line:'Whatever is on your mind, I am here. Take your time.',q:['Preparing for surgery','Recovery period','Travelling from outside Egypt'],ask:'Questions? Ask Samar',vn:'Listen to Samar',lb:'Your smart companion',vc:'Open Samar chat',vr:'↻ Try again',al:'Open Samar, your smart companion',close:'Close'}
 :{name:'سمر',sub:'مرافقتك الذكية',line:'أهلًا بحضرتك. خد وقتك، وأنا سامعاك.',q:['التحضير قبل العملية','فترة التعافي','السفر من برّه مصر'],ask:'عندك سؤال؟ اسألي سمر',vn:'اسمع سمر',lb:'مرافقتك الذكية',vc:'افتح محادثة سمر',vr:'↻ جرّب تاني',al:'افتح سمر، مرافقتك الذكية',close:'إغلاق'};
 var dir=EN?'ltr':'rtl',KEYS=['prep','recovery','travel'];
 var css=document.createElement('style');css.id='samar-inline-css';
 css.textContent=
 '.smr-hbtn{position:relative;padding:0!important;overflow:visible!important;width:34px!important;height:34px!important;min-width:0!important;flex:none}.dre-brandline:has(.smr-hbtn){gap:4px!important}html[lang^=en] .dre-brandline:has(.smr-hbtn) .dre-wordmark>span{font-size:20px!important}.smr-hbtn img{width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:50% 18%;display:block}'+
 '.smr-hbtn .smr-dot{position:absolute;right:1px;bottom:1px;width:10px;height:10px;border-radius:50%;background:#3ccf7a;border:2px solid #14110c}'+
 '.smr-hcard{position:fixed;top:78px;left:12px;right:12px;max-width:340px;margin:0 auto;z-index:99999;direction:'+dir+';background:linear-gradient(180deg,#1b160e,#100d08);border:1px solid rgba(211,175,109,.45);border-radius:20px;padding:14px;color:#f1e7d3;box-shadow:0 22px 60px rgba(0,0,0,.55);transform-origin:top center;transform:scale(.94) translateY(-10px);opacity:0;pointer-events:none;transition:transform .35s cubic-bezier(.2,.9,.25,1.05),opacity .22s}'+
 '.smr-hcard.on{transform:none;opacity:1;pointer-events:auto}'+
 '.smr-hd{display:flex;gap:10px;align-items:center;margin-bottom:10px}.smr-hd img{width:38px;height:38px;border-radius:50%;object-fit:cover;object-position:50% 18%;border:1px solid #d3af6d}.smr-hd b{display:block;font-size:14px;color:#d3af6d}.smr-hd span{font-size:11px;color:#a89873}'+
 '.smr-x{all:unset;cursor:pointer;margin-inline-start:auto;color:#a89873;font-size:22px;padding:4px 8px}'+
 '.smr-g{font-size:14px;line-height:1.8;margin:0 0 8px;color:#f1e7d3}'+
 '.smr-q{all:unset;cursor:pointer;display:block;width:100%;box-sizing:border-box;font-size:13.5px;color:#f1e7d3;border:1px solid rgba(211,175,109,.4);border-radius:14px;padding:10px 12px;margin-top:7px;transition:background .2s,transform .12s;touch-action:manipulation}'+
 '.smr-q:active{transform:scale(.97)}.smr-q:hover{background:rgba(211,175,109,.12)}.smr-q:focus-visible,.smr-x:focus-visible{outline:2px solid #d3af6d;outline-offset:2px}'+
 '.smr-sec{direction:'+dir+';margin:22px auto;padding:18px;border:1px solid rgba(211,175,109,.35);border-radius:24px;background:radial-gradient(120% 140% at 100% 0%,rgba(211,175,109,.10),transparent 55%),linear-gradient(180deg,#15110a,#0e0b07);color:#f1e7d3;max-width:760px;width:calc(100% - 28px);box-sizing:border-box}'+
 '.smr-sec .smr-hd img{width:56px;height:56px;border:1.5px solid #d3af6d}.smr-sec .smr-hd b{font-size:16px}.smr-sec .smr-hd span{font-size:12px}'+
 '.smr-row{display:flex;flex-wrap:wrap;gap:8px}.smr-row .smr-q{width:auto;flex:1 1 140px;text-align:center;margin-top:4px}'+
 '.smr-ln{direction:'+dir+';display:flex;align-items:center;gap:12px;margin:26px auto;padding:10px 14px;max-width:560px;border-top:1px solid rgba(211,175,109,.25);border-bottom:1px solid rgba(211,175,109,.25);color:#cdbd98;font-size:14px;cursor:pointer;background:none;text-align:start;width:calc(100% - 28px)}'+
 '.smr-ln img{width:34px;height:34px;border-radius:50%;object-fit:cover;object-position:50% 18%;border:1px solid #d3af6d;flex:none}.smr-ln b{color:#d3af6d;font-weight:600}.smr-ln .ar{margin-inline-start:auto;color:#d3af6d}'+
 '.smr-ln.lt{color:#4a3d24;border-color:rgba(138,106,42,.35)}.smr-ln.lt b,.smr-ln.lt .ar{color:#8a6a2a}.smr-ln.lt img{border-color:#8a6a2a}'+
 '@keyframes smrRing{0%{box-shadow:0 0 0 0 rgba(211,175,109,.35)}70%{box-shadow:0 0 0 9px rgba(211,175,109,0)}100%{box-shadow:0 0 0 0 rgba(211,175,109,0)}}@keyframes smrWave{0%,100%{transform:scaleY(.5)}50%{transform:scaleY(1)}}@keyframes smrIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'+
 '#smr-vn{position:absolute;left:10px;bottom:10px;z-index:4;display:flex;flex-direction:column;align-items:flex-start;gap:5px;direction:ltr;animation:smrIn .8s .4s both;font-family:inherit}'+
 '#smr-vn .rw{display:flex;align-items:center;gap:7px}#smr-vn .lb{display:block;padding-left:3px;font-size:11px;letter-spacing:.3px;color:#d8c9a6;text-decoration:none;text-shadow:0 1px 6px rgba(0,0,0,.8);opacity:.9;direction:'+dir+'}'+
 '#smr-vn .av{display:block;width:40px;height:40px;border-radius:50%;flex:none;border:1px solid rgba(211,175,109,.6);animation:smrRing 3.2s ease-out infinite;-webkit-tap-highlight-color:transparent}#smr-vn .av img{display:block;width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:50% 18%}'+
 '#smr-vn .bub{display:flex;align-items:center;gap:9px;padding:5px 13px 5px 5px;margin:0;border:0;border-radius:20px;border-bottom-left-radius:6px;background:rgba(16,13,8,.58);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:inset 0 0 0 1px rgba(211,175,109,.28);cursor:pointer;color:#e6c88a;font:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation}'+
 '#smr-vn .p{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,#e2c47f,#b98e4a);display:flex;align-items:center;justify-content:center;flex:none}#smr-vn .w{display:flex;align-items:center;gap:2px;height:18px}#smr-vn .w i{display:block;width:2px;border-radius:2px;background:#d3af6d;opacity:.35;transform-origin:center}'+
 '#smr-vn .w i.on{opacity:.95}#smr-vn.pl .w i{animation:smrWave 1.2s ease-in-out infinite}#smr-vn.pl .w i:nth-child(2n){animation-delay:.18s}#smr-vn.pl .w i:nth-child(3n){animation-delay:.4s}'+
 '#smr-vn .d{font-size:11.5px;color:#cdbf9f;font-variant-numeric:tabular-nums;min-width:28px;text-align:left}#smr-vn.er .d{color:#e2c47f}#smr-vn .bub:focus-visible,#smr-vn .av:focus-visible{outline:2px solid #d3af6d;outline-offset:2px}'+
 '@media (prefers-reduced-motion:reduce){*{transition-duration:.01ms!important}#smr-vn *{animation:none!important}}';
 document.head.appendChild(css);
 function go(k){location.href=CHAT_URL+(CHAT_URL.indexOf('?')<0?'?':'&')+'topic='+k}
 function btns(){return L.q.map(function(t,i){return '<button class="smr-q" data-k="'+KEYS[i]+'">'+t+'</button>'}).join('')}
 function bind(root){root.querySelectorAll('.smr-q').forEach(function(q){q.onclick=function(){go(q.dataset.k)}})}
 var card=null;
 function ensureCard(){if(card)return;card=document.createElement('div');card.className='smr-hcard';card.setAttribute('role','dialog');card.setAttribute('aria-label',L.name);
  card.innerHTML='<div class="smr-hd"><img src="'+IMG+'" alt=""><div><b>'+L.name+'</b><span>'+L.sub+'</span></div><button class="smr-x" aria-label="'+L.close+'">×</button></div><p class="smr-g">'+L.line+'</p>'+btns();
  document.body.appendChild(card);bind(card);card.querySelector('.smr-x').onclick=function(){tog(false)}}
 function tog(on){ensureCard();card.classList.toggle('on',on);var b=document.getElementById('smr-hbtn');if(b)b.setAttribute('aria-expanded',on)}
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&card)tog(false)});
 document.addEventListener('click',function(e){if(card&&card.classList.contains('on')&&!card.contains(e.target)&&!(e.target.closest&&e.target.closest('#smr-hbtn')))tog(false)});

 var VSRC=CHAT_URL.split('?')[0].replace(/\/?$/,'/')+'audio/samar/o-open.mp3',vA=null,vTotal=0;
 function vfmt(x){x=Math.max(0,Math.round(x));return Math.floor(x/60)+':'+('0'+x%60).slice(-2)}
 function vnStop(){if(vA){try{vA.pause()}catch(e){}}}
 function ensureVN(frame){
  if(document.getElementById('smr-vn'))return;
  if(getComputedStyle(frame).position==='static')frame.style.position='relative';
  var el=document.createElement('div');el.id='smr-vn';
  var hs=[45,75,100,60,85,50,95,65,80,55,90,60];
  el.innerHTML='<div class="rw"><a class="av" href="'+CHAT_URL+'" aria-label="'+L.vc+'"><img src="'+IMG+'" alt=""></a><button type="button" class="bub" aria-label="'+L.vn+'"><span class="p"><svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path class="ic" d="M8 5v14l11-7z" fill="#141a24"/></svg></span><span class="w" aria-hidden="true">'+hs.map(function(h){return '<i style="height:'+h+'%"></i>'}).join('')+'</span><span class="d">'+(vTotal?vfmt(vTotal):'0:20')+'</span></button></div><a class="lb" href="'+CHAT_URL+'">'+L.lb+'</a>';
  frame.appendChild(el);
  var b=el.querySelector('.bub'),ic=el.querySelector('.ic'),d=el.querySelector('.d'),bars=[].slice.call(el.querySelectorAll('.w i'));
  function icon(p){ic.setAttribute('d',p?'M7 5h4v14H7zM13 5h4v14h-4z':'M8 5v14l11-7z')}
  function prog(){if(!vA)return;var f=vTotal?vA.currentTime/vTotal:0;bars.forEach(function(x,i){x.className=i<f*bars.length?'on':''});if(vTotal)d.textContent=vfmt(vTotal-vA.currentTime)}
  function reset(){el.classList.remove('pl');icon(false);bars.forEach(function(x){x.className=''});if(vTotal)d.textContent=vfmt(vTotal)}
  function fail(){el.classList.remove('pl');el.classList.add('er');icon(false);d.textContent=L.vr;vA=null}
  function init(){vA=new Audio();vA.preload='auto';vA.src=VSRC;
   vA.addEventListener('loadedmetadata',function(){if(isFinite(vA.duration)){vTotal=vA.duration;d.textContent=vfmt(vTotal)}});
   vA.addEventListener('timeupdate',prog);vA.addEventListener('ended',reset);
   vA.addEventListener('pause',function(){var c=document.getElementById('smr-vn');if(c){c.classList.remove('pl')}icon(false)});
   vA.addEventListener('playing',function(){el.classList.add('pl');icon(true)});
   vA.addEventListener('error',fail)}
  b.addEventListener('click',function(){el.classList.remove('er');if(vA&&!vA.paused){vA.pause();return}if(!vA)init();var r=vA.play();if(r&&r.catch)r.catch(fail)});
  if(!vTotal){try{var m=new Audio();m.preload='metadata';m.src=VSRC;m.addEventListener('loadedmetadata',function(){if(isFinite(m.duration)&&!vTotal){vTotal=m.duration;d.textContent=vfmt(vTotal)}})}catch(e){}}
 }
 var PROC=/#\/(rhino|facelift|face|body|recovery|travel)(\?|$|\/)/;
 function apply(){
  var ico=document.getElementById('dsr-ico');
  if(ico&&!document.getElementById('smr-hbtn')){var b=document.createElement('button');b.type='button';b.id='smr-hbtn';b.className=ico.className+' smr-hbtn';b.setAttribute('aria-label',L.al);b.setAttribute('aria-expanded','false');b.innerHTML='<img src="'+IMG+'" alt=""><span class="smr-dot"></span>';ico.parentNode.insertBefore(b,ico.nextSibling);b.onclick=function(e){e.stopPropagation();tog(!(card&&card.classList.contains('on')))}}
  var h=location.hash||'#/';
  var home=(h==='#/'||h===''||h==='#');
  var oldSec=document.getElementById('smr-sec');if(oldSec)oldSec.remove();
  var frame=document.querySelector('.dre7-cover-frame');
  if(home&&frame)ensureVN(frame);
  if(!home){vnStop();var vn=document.getElementById('smr-vn');if(vn)vn.remove()}
  var ln=document.getElementById('smr-ln');
  if(PROC.test(h)&&!ln){var route=document.querySelector('.dre-route');var anchor=route||document.querySelector('aside.dre-clinical-note');if(anchor){ln=document.createElement('button');ln.id='smr-ln';ln.className='smr-ln';ln.type='button';ln.innerHTML='<img src="'+IMG+'" alt=""><span><b>'+L.ask.split('؟')[0]+(EN?'':'؟')+'</b> '+(EN?'':'اسألي سمر')+'</span><span class="ar">'+(EN?'→':'←')+'</span>';
    if(EN)ln.querySelector('span').innerHTML='<b>Questions?</b> Ask Samar';(route?route.appendChild(ln):anchor.parentNode.insertBefore(ln,anchor));ln.onclick=function(){tog(true);window.scrollTo({top:0,behavior:'smooth'})}}}
  var rt=document.querySelector('.dre-route');
  if(ln&&rt){if(ln.parentNode!==rt||rt.lastElementChild!==ln)rt.appendChild(ln);ln.classList.toggle('lt',rt.classList.contains('dre-ivory'))}
  if(!PROC.test(h)&&ln)ln.remove();
 }
 var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(apply,120)}).observe(document.body,{childList:true,subtree:true});
 window.addEventListener('hashchange',function(){setTimeout(apply,200)});apply();
 var __n=0,__iv=setInterval(function(){apply();if(++__n>30)clearInterval(__iv)},500);window.addEventListener('load',function(){setTimeout(apply,300)});
 window.__samarToggle=tog;
})();
