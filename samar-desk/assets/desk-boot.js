/* back-forward cache: a page Safari restores from its cache is reloaded once, so
   the visitor never gets an old DOM with the new assets. Covers both signals: the pageshow
   persisted flag and a navigation entry of type back_forward. After the reload the type is
   "reload", so this can never loop. */
(function(){try{
function navType(){try{var n=performance.getEntriesByType("navigation")[0];return n?n.type:""}catch(x){return""}}
function once(){
  try{if(sessionStorage.getItem("dreBf"))return;sessionStorage.setItem("dreBf","1")}catch(x){return}
  location.reload()}
addEventListener("pageshow",function(e){
  if(e.persisted){once();return}
  try{sessionStorage.removeItem("dreBf")}catch(x){}
  if(navType()==="back_forward")once()})}catch(x){}})();
