(function(){
 if(window.__samarInline)return;window.__samarInline=1;
 var CHAT_URL=window.SAMAR_CHAT_URL||'/samar/',IMG=window.SAMAR_IMG||'/samar/samar.png';
 var EN=(window.SAMAR_LANG||document.documentElement.lang||'').toLowerCase().indexOf('en')===0;
 var L=EN?{name:'Samar',sub:'Your smart companion',line:'Whatever is on your mind, I am here. Take your time.',q:['Preparing for surgery','Recovery period','Travelling from outside Egypt'],ask:'Questions? Ask Samar',al:'Open Samar, your smart companion',close:'Close'}
 :{name:'سمر',sub:'مرافقتك الذكية',line:'أهلًا بحضرتك. خد وقتك، وأنا سامعاك.',q:['التحضير قبل العملية','فترة التعافي','السفر من برّه مصر'],ask:'عندك سؤال؟ اسألي سمر',al:'افتح سمر، مرافقتك الذكية',close:'إغلاق'};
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
 '@media (prefers-reduced-motion:reduce){*{transition-duration:.01ms!important}}';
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
 var PROC=/#\/(rhino|facelift|face|body|recovery|travel)(\?|$|\/)/;
 function apply(){
  var ico=document.getElementById('dsr-ico');
  if(ico&&!document.getElementById('smr-hbtn')){var b=document.createElement('button');b.type='button';b.id='smr-hbtn';b.className=ico.className+' smr-hbtn';b.setAttribute('aria-label',L.al);b.setAttribute('aria-expanded','false');b.innerHTML='<img src="'+IMG+'" alt=""><span class="smr-dot"></span>';ico.parentNode.insertBefore(b,ico.nextSibling);b.onclick=function(e){e.stopPropagation();tog(!(card&&card.classList.contains('on')))}}
  var h=location.hash||'#/';
  var home=(h==='#/'||h===''||h==='#');
  var sec=document.getElementById('smr-sec'),cover=document.querySelector('section.dre7-cover');
  if(home&&cover&&!sec){sec=document.createElement('section');sec.id='smr-sec';sec.className='smr-sec';sec.innerHTML='<div class="smr-hd"><img src="'+IMG+'" alt=""><div><b>'+L.name+' · '+L.sub+'</b><span>'+L.line+'</span></div></div><div class="smr-row">'+btns()+'</div>';cover.parentNode.insertBefore(sec,cover.nextSibling);bind(sec)}
  if(!home&&sec)sec.remove();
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
