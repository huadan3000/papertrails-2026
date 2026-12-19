const shapes={
  key:'<g stroke="#8f4c20" stroke-width="2.5" stroke-linejoin="round"><path fill="#edb557" d="M47 35H125V53H116V45H109V56H100V45H47Z"/><path fill="none" stroke="#fff0ac" d="M51 38H122"/><path fill="#ffc96b" fill-rule="evenodd" d="M57 39a23 23 0 1 1-46 0a23 23 0 1 1 46 0M34 50Q10 34 26 30Q31 29 34 34Q42 24 47 34Q49 40 34 50Z"/><path fill="none" stroke="#fff0ae" d="M16 38Q20 16 41 22"/><path fill="#cb4527" stroke="#9a2a18" d="M18 26Q-4 4 8 5Q22 6 19 26Q29 1 38 7Q45 18 18 26L7 54L4 40Z"/></g>',
  stamp:'<g stroke="#713019" stroke-width="2.5"><path fill="#a64524" d="M44 50Q65 39 49 26C31 0 106 0 87 26Q72 40 92 50Z"/><path fill="none" stroke="#ef9960" stroke-width="5" d="M53 22Q49 13 66 14"/><rect fill="#df974b" x="33" y="47" width="70" height="20" rx="5"/><path fill="#b92617" d="M37 63H99V71H37Z"/><path stroke="#ffe2a3" d="M38 51H96"/></g>',
  coin:'<circle cx="68" cy="40" r="34" fill="#ba6a22"/><circle cx="68" cy="36" r="32" fill="#ffd177" stroke="#9b571c" stroke-width="2"/><circle cx="68" cy="36" r="26" fill="#f1af40" stroke="#fff1ac" stroke-width="3" stroke-dasharray="3 2"/><path fill="#fff2a2" stroke="#bc6321" stroke-width="2" d="M68 15L74 29L90 31L78 42L81 57L68 49L55 57L58 42L46 31L62 29Z"/>'
};
export function tool(type,label){
  const el=document.createElement('button');
  el.className='kept-tool '+type;
  el.setAttribute('aria-label',label);
  el.innerHTML='<svg aria-hidden="true" viewBox="0 0 136 80">'+shapes[type]+'</svg>';
  return el;
}
// Tap snaps to the same target as a successful drag.
export function aim(el,target,use){
  let start,dx=0,dy=0,busy=false;
  function apply(){
    if(busy)return;
    busy=true;
    const box=el.getBoundingClientRect(),dest=target.getBoundingClientRect();
    const x=dest.left+dest.width/2-box.left-box.width/2;
    const y=dest.top+dest.height/2-box.top-box.height/2;
    const key=el.classList.contains('key');
    const pose='translate('+(x-(key?box.width*.33:0))+'px,'+(y-(key?0:box.height*.32))+'px)';
    el.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:pose,offset:.6},{transform:pose+(key?' rotateX(70deg)':' scale(.8)')}],{duration:530,fill:'forwards'}).onfinish=()=>{el.remove();use()};
  }
  el.onpointerdown=e=>{
    if(busy||!e.isPrimary)return;
    el.setPointerCapture(e.pointerId);
    start=e;dx=dy=0;
  };
  el.onpointermove=e=>{
    if(!start||start.pointerId!==e.pointerId)return;
    dx=e.clientX-start.clientX;dy=e.clientY-start.clientY;
    el.style.transform='translate('+dx+'px,'+dy+'px)';
  };
  el.onpointercancel=()=>{start=null;el.style.transform='';dx=dy=0};
  el.onpointerup=e=>{
    if(!start||start.pointerId!==e.pointerId)return;
    start=null;
    el.style.transform='';
    const r=target.getBoundingClientRect();
    if(Math.hypot(dx,dy)<7||(e.clientX>r.left-62&&e.clientX<r.right+62&&e.clientY>r.top-52&&e.clientY<r.bottom+55))apply();
    else el.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],230);
  };
  el.onclick=e=>{if(!e.detail)apply()};
  return apply;
}
