import {captions} from './memories.js';
export function album(prints,chapters,close,fx){
 const end=prints.length===12&&document.querySelector('#add-photo').hidden;
 const d=document.createElement('dialog');
 d.id='keepsake';
 d.innerHTML='<header>✦　2 0 2 6　✦</header><h2></h2><div class="spread"><svg viewBox="0 0 400 300" preserveAspectRatio="none"><path d="M50 84 H350 C413 84 413 184 350 184 H50 C-13 184 -13 284 50 284 H350" fill="none" stroke="#bb7742" stroke-width="2" stroke-dasharray="3 4"/></svg></div><p></p><button class="back">继续走</button>';
 d.querySelector('h2').textContent=end?'再见，2026。你好，2027。':'把这一年，折成一本书';
 const note=d.querySelector('p'),back=d.querySelector('.back');
 note.textContent=end?'原来，不知不觉，我已经走了这么远。':captions[prints.length-1];
 if(end)back.textContent='回到冬夜';
 chapters.forEach(([name],i)=>{
  const b=document.createElement('button'),row=Math.floor(i/4);
  b.className='souvenir';b.style.gridArea=(row+1)+' / '+(row===1?4-i%4:1+i%4);
  b.style.animationDelay=i*.09+'s';
  b.disabled=!prints[i];
  if(prints[i])b.append(prints[i]);
  const tag=document.createElement('span');tag.textContent=(i+1)+'月'+(prints[i]?' · '+name:'');b.append(tag);
  b.onclick=()=>note.textContent=captions[i];
  d.querySelector('.spread').append(b);
 });
 if(end)for(let i=0;i<4;i++){
  const burst=document.createElement('div');burst.className='burst';
  burst.style.cssText='left:'+ [10,91,23,77][i]+'%;top:'+ [23,24,10,12][i]+'%;animation-delay:'+i*.63+'s';
  for(let n=0;n<21;n++){
   const star=document.createElement('i');star.style.transform='rotate('+n*137.5+'deg) translateY('+(4+n%3*1.7)+'vmin)';burst.append(star);
  }
  burst.addEventListener('animationstart',()=>fx('fireworks'));
  burst.addEventListener('animationiteration',()=>fx('fireworks'));
  d.append(burst);
 }
 document.body.append(d);d.onclose=()=>{d.remove();close()};back.onclick=()=>d.close();d.showModal();back.focus();
}
