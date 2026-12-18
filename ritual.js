import {monthlyGames} from './monthly-games.js';

export const stops = [
 [5.65,1,0], [10.65,2], [17.35,3], [19.62,4], [24.05,5],
 [30.35,6], [35.65,7,1], [43.52,8,2], [53.25,9], [59.8,10],
 [64.45,11,3], [75.32,12,4]
];

export function ritual(sheet,crops,resume,stop,{manual=false,fx=null,bar=document.querySelector('nav')}={}){
 const box=document.querySelector('#ritual');
 const mode=document.createElement('button');
 if(!manual)bar.prepend(mode);
 const times=stops.map(([time])=>time);
 let active=true,idx=0,ctx,dispose=()=>{},wish='';
 const set=v=>{active=v;mode.textContent=v?'互动版':'连播版';mode.title=v?'切换到连续播放':'切换到互动体验'};
 set(true);mode.onclick=()=>{idx=times.filter(t=>t<=window.__papercraft.time).length;set(!active)};
 function note(n=0){
  if(fx){fx('bell',n);return}
  try{
   ctx??=new AudioContext();ctx.resume();
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
   o.frequency.value=[523,659,784,1046,1318,1568][n%6];g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.075,t+.018);g.gain.exponentialRampToValueAtTime(.001,t+.68);o.connect(g).connect(ctx.destination);o.start();o.stop(t+.7);
  }catch{}
 }
 function art(n){
  const c=document.createElement('canvas'),[x,y,w,h]=crops[n];c.width=w;c.height=h;c.getContext('2d').drawImage(sheet,x,y,w,h,0,0,w,h);return c;
 }
 function open(intro=false,requestedMonth){
  stop();bar.inert=true;bar.style.visibility='hidden';box.hidden=false;
  const [,month,j]=intro?[]:requestedMonth ? stops.find(entry=>entry[1]===requestedMonth) : stops[idx++];
  const game = monthlyGames[month];
  let finished=false;
  const hints=['按住照片，等维港慢慢显影','把红印章拖进虚线圈里','在金色涂层上来回刮一刮','按住星星，让树上的灯亮起来','写好心愿，封好信，去看烟花'];
  const scenes=[
   '<button class="photo paper"><span></span><em>香港 · 我们的第一次旅行</em></button>',
   '<div class="paper page"><small>我的第一本独立户口簿</small><h3>户主　我自己</h3><div class="target">盖印处</div><button class="stamp" aria-label="一家之主印章">一家<br>之主</button></div>',
   '<div class="ticket paper"><small>辞职后的第一个月</small><div class="prize">1 万粉丝<br>单条视频近 200 万播放<canvas width="360" height="120"></canvas></div><em>谢谢当时那个敢试一试的我</em></div>',
   '<div class="tree"><button class="star" aria-label="点亮星星">★</button></div>',
   '<form class="paper letter"><small>寄往 2027 年的第一封信</small><div class="keepsakes"></div><label for="dream">亲爱的我，明年想和你一起</label><input id="dream" maxlength="24" placeholder="留一句话给明年的自己" autocomplete="off"><button class="send">封好这封信</button></form>'
  ];
  box.className=intro?'stage s-1':'stage month-'+month;
  box.innerHTML='<div class="center">'+(intro?'<div class="mail paper"><div class="flap"></div><button class="seal" aria-label="拆开信封">✦</button><b>给走过 2026 的我</b></div>':game?.content??scenes[j])+'</div><div class="guide">'+(intro?'轻触火漆印，拆开这一年':game?.hint??hints[j])+'</div><button class="skip">'+(intro?'直接连播':'跳过这一步')+'</button>';
  const $=s=>box.querySelector(s),hint=$('.guide');
  function done(msg,skip=false){
   if(finished)return;finished=true;dispose();dispose=()=>{};
   if(intro&&skip)set(false);
   box.classList.add('won');hint.textContent=msg;
   if(fx&&!skip){
    if(month===7)fx('stamp');
    if(month===4||month===12)fx('page');
    if(month===1)fx('photo');
    fx('win');
   }else if(!skip){note(1);setTimeout(()=>note(3),135);setTimeout(()=>note(4),270)}
   setTimeout(()=>{box.classList.add('gone')},skip?0:intro?630:1350);
   setTimeout(()=>{
    bar.inert=false;bar.style.visibility='';box.hidden=true;box.replaceChildren();
    resume(month,skip);
   },skip?160:intro?980:1700);
  }
  $('.skip').onclick=()=>done('',true);
  if(intro){
   $('.seal').onclick=()=>done('这一年，我给自己开了好几扇门');
   const chooseMusic=document.createElement('button');
   chooseMusic.className='intro-music';
   chooseMusic.textContent='选择本地配乐';
   chooseMusic.onclick=()=>document.querySelector('#music-file').click();
   box.append(chooseMusic);
   return;
  }
  if(game){game.bind($,art,note,done,fx);return}
  function hold(el,ms,msg,update){
   let raf,start,timer;
   function release(){clearTimeout(timer);cancelAnimationFrame(raf);start=null}
   function begin(){
    if(finished||start!=null)return;
    start=performance.now();note();timer=setTimeout(()=>{update(1);done(msg)},ms);
    function loop(now){
     let p=Math.min(1,Math.max(0,(now-start)/ms));update(p);
     if(p===1)done(msg);else raf=requestAnimationFrame(loop);
    }
    raf=requestAnimationFrame(loop);
   }
   el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);begin()};
   el.onpointerup=el.onpointercancel=release;
   el.onkeydown=e=>{if(e.key===' '||e.key==='Enter')begin()};el.onkeyup=release;
   el.onclick=e=>{if(!e.detail)begin()};
   dispose=release;
  }
  if(j===0){
   $('.photo span').append(art(0));
   hold($('.photo'),1350,'原来，我们的第一站是香港。',p=>$('.photo canvas').style.opacity=p);
  }
  if(j===1){
   const el=$('.stamp'),goal=$('.target');let start;
   const stamp=()=>{
    
    el.style.translate='none';el.style.left=(goal.offsetLeft+goal.offsetWidth/2-el.offsetWidth/2)+'px';el.style.top=(goal.offsetTop+goal.offsetHeight/2-el.offsetHeight/2)+'px';
    goal.textContent='';done('从今天起，我是一家之主啦！');
   };
   el.onpointerdown=e=>{start=e;el.setPointerCapture(e.pointerId);note()};
   el.onpointermove=e=>{if(start)el.style.translate=(e.clientX-start.clientX)+'px '+(e.clientY-start.clientY)+'px'};
   el.onpointerup=e=>{
    const r=goal.getBoundingClientRect();start=null;
    if(Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)<r.width*.8)stamp();else el.style.translate='none';
   };
   el.onclick=e=>{if(!e.detail)stamp()};
  }
  if(j===2){
   const c=$('canvas'),g=c.getContext('2d'),grad=g.createLinearGradient(0,0,360,110);
   ['#ba7935','#ffe5a5','#c68a3f','#f5cf80'].forEach((s,i)=>grad.addColorStop(i/3,s));g.fillStyle=grad;g.fillRect(0,0,360,120);
   g.fillStyle='#714424';g.font='bold 23px serif';g.textAlign='center';g.fillText('✦   刮 开 看 看   ✦',180,68);
   g.globalCompositeOperation='destination-out';g.lineCap='round';g.lineWidth=44;
   let prev;const cells=new Set();
   function scratch(e){
    if(!c.hasPointerCapture(e.pointerId))return;
    fx?.('scratch');
    const r=c.getBoundingClientRect(),x=(e.clientX-r.x)*360/r.width,y=(e.clientY-r.y)*120/r.height;
    g.beginPath();g.moveTo(...(prev||[x,y]));g.lineTo(x,y);g.stroke();prev=[x,y];
    if(x>=0&&x<360&&y>=0&&y<120)cells.add(Math.floor(x/30)+12*Math.floor(y/30));
    if(cells.size>=10)done('你看，真的有人在等我更新。');
   }
   c.onpointerdown=e=>{prev=null;c.setPointerCapture(e.pointerId);scratch(e)};c.onpointermove=scratch;
   c.tabIndex=0;c.setAttribute('aria-label','按回车揭晓');c.onkeydown=e=>{if(e.key==='Enter')done('你看，真的有人在等我更新。')};
  }
  if(j===3){
   $('.tree').prepend(art(9));
   for(let i=0;i<18;i++){
    const dot=document.createElement('i');dot.style.left=50+Math.sin(i*2.4)*(14+i*1.25)+'%';dot.style.top=29+i*3.55+'%';$('.tree').append(dot);
   }
   let lit=0;
   hold($('.star'),1600,'这一点小小的快乐，是我自己写出来的。',p=>{
    if(Math.floor(p*6)>lit)fx?.('bell',lit++);
    $('.tree canvas').style.filter='brightness('+(.48+p*.65)+')';
    box.querySelectorAll('i').forEach((el,k)=>el.style.opacity=+(k<p*18));
   });
  }
  if(j===4){
   for(const n of [0,1,3,5,9])$('.keepsakes').append(art(n));
   $('#dream').value=wish;
   $('form').onsubmit=e=>{
    e.preventDefault();wish=$('#dream').value.trim();
    document.querySelector('#end small')?.remove();
    if(wish){const line=document.createElement('small');line.textContent=wish;document.querySelector('#end').append(line)}
    done('寄给明年的我，记得拆开呀。');
   };
  }
 }
 return {open,mode:set,reset(t=0){idx=times.filter(x=>x<=t).length;document.querySelector('#end small')?.remove()},next:()=>active?times[idx]??Infinity:Infinity,busy:()=>!box.hidden};
}




