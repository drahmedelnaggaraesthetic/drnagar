const layers={desk:'layer-desk',screen:'layer-screen',calendar:'layer-calendar',notebook:'layer-notebook'};
function show(name){
  Object.entries(layers).forEach(([k,id])=>document.getElementById(id).classList.toggle('on',k===name));
  const fr=document.getElementById('fr-'+name);
  if(fr&&fr.contentWindow)fr.contentWindow.postMessage({type:'restart'},'*');
}
const stage=document.getElementById('stage');
['gesturestart','gesturechange','gestureend'].forEach(t=>addEventListener(t,e=>e.preventDefault(),{passive:false}));
addEventListener('touchstart',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
function swipeReset(animate){
  stage.style.transition=animate?'transform .38s cubic-bezier(.22,.8,.24,1),opacity .38s ease':'none';
  stage.style.transform='';stage.style.opacity='';
}
addEventListener('message',e=>{
  const d=e.data||{};
  if(d.type==='open'&&layers[d.page])show(d.page);
  else if(d.type==='back')show('desk');
  else if(d.type==='close'&&parent!==window)parent.postMessage({type:'samar-desk-close'},'*');
  else if(d.type==='swipe-move'){
    stage.style.transition='none';
    const dy=Math.max(0,d.dy||0),dx=Math.min(0,d.dx||0);
    stage.style.transform=`translate3d(${dx*.85}px,${dy*.92}px,0)`;
    stage.style.opacity=String(1-Math.min(.35,(dy-dx)/900));
  }
  else if(d.type==='swipe-end'){
    const dy=d.dy||0,dx=d.dx||0;
    if(dy>78||dx<-78||(d.vy||0)>.4||(d.vx||0)<-.4){
      stage.style.transition='transform .34s cubic-bezier(.3,.7,.3,1),opacity .34s ease';
      stage.style.transform=dx<-78&&dy<60?'translate3d(-105%,0,0)':'translate3d(0,105%,0)';
      stage.style.opacity='0';
      setTimeout(()=>{if(parent!==window)parent.postMessage({type:'samar-desk-close'},'*');
        setTimeout(()=>{swipeReset(false);show('desk')},420);},300);
    }else swipeReset(true);
  }
});
