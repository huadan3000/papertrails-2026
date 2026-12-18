/** Short, local Web Audio cues routed through the same limiter as the page and feet. */
export function createFoley(audio,music){
 const toggle=document.querySelector('#sound-switch');
 let noise,ctx,rain,output;
 const recent=new Map();
 if(music.on)music.toggle();
 function wake(){
  if(audio.muted)return;
  audio.unlock();
  if(ctx||!audio.context)return;
  ctx=audio.context;output=audio.effects;
  noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 }
 function play(type,n=0){
  if(!ctx||audio.muted||document.hidden)return;
  const now=ctx.currentTime+.007;
  if(now-(recent.get(type)??-10)<({scratch:.055,write:.065,dawn:.105,click:.06,bell:.08}[type]||.028))return;
  recent.set(type,now);
  function sound(at,hz,end,dur,amp,grain=false,attack=.003){
   const src=grain?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain(),t=now+at;
   let dest=src,freq;
   if(grain){
    src.buffer=noise;dest=ctx.createBiquadFilter();dest.type='bandpass';dest.Q.value=.83;src.connect(dest);freq=dest.frequency;
   }else freq=src.frequency;
   freq.setValueAtTime(hz,t);freq.exponentialRampToValueAtTime(end,t+dur);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+dur);
   dest.connect(g);g.connect(output);
   if(grain)src.start(t,Math.random()*.42);else src.start(t);
   src.stop(t+dur+.01);
  }
  const tone=(f,t=0,v=.046,d=.58)=>{sound(t,f,f*.999,d,v);sound(t,f*2.006,f*2,d*.5,v*.23)};
  const rustle=(t,v=1)=>{sound(t,860,4300,.34,.115*v,true,.073);sound(t+.09,3400,510,.3,.11*v,true,.028);sound(t+.19,265,131,.095,.05*v)};
  const chime=[523,659,784,988,1046,1318];
  switch(type){
   case 'click':sound(0,530,255,.075,.056);sound(0,2100,840,.045,.066,true);break;
   case 'page':rustle(0);break;
   case 'pop':rustle(0,1.15);sound(.12,240,560,.17,.043);sound(.29,360,154,.1,.059);
    if(n===1){rustle(.27,.7);rustle(.5,.6);[523,784,1046,1318].forEach((f,i)=>tone(f,.59+i*.165,.038,.85))}break;
   case 'tear':
    for(let j=0;j<17;j++)sound(.018*j,1350+Math.random()*2700,600+j*85,.06,.095+Math.random()*.1,true);
    rustle(.32,.6);break;
   case 'stamp':sound(0,172,60,.26,.23);sound(0,900,310,.14,.21,true);sound(.044,280,175,.09,.067);break;
   case 'scratch':case 'write':sound(0,type==='scratch'?3200:1750,960,.118,type==='scratch'?.13:.055,true,.012);break;
   case 'photo':sound(0,1200,410,.065,.16,true);sound(.067,1000,340,.095,.1,true);sound(.09,490,180,.08,.08);break;
   case 'grill':sound(0,4600,2300,.53,.11,true,.028);for(let k=0;k<6;k++)sound(Math.random()*.31,3400,800,.028,.075,true);break;
   case 'pot':tone(n%2?1050:870,0,.06,.37);tone(n%2?1525:1320,.009,.025,.21);break;
   case 'leaf':rustle(0,.63);sound(.13,1700,3100,.3,.045,true,.045);break;
   case 'radio':sound(0,1560,4600,.23,.08,true);tone(chime[n%6],.09,.03,.24);break;
   case 'bell':tone(chime[n%6],0,.032);break;
   case 'dawn':tone(chime[n%6],0,.026,.73);break;
   case 'win':[659,784,1046].forEach((f,i)=>tone(f,.1+i*.135,.038,.73));break;
   case 'fireworks':sound(0,128,45,.63,.16);sound(0,690,130,.74,.19,true);
    for(let j=0;j<16;j++)sound(.07+Math.random()*.58,3200,730,.087,.064,true);break;
  }
 }
 function label(){
  toggle.textContent=audio.muted?'音效关':'音效开';
  toggle.setAttribute('aria-pressed',String(!audio.muted));
 }
 label();
 toggle.onclick=()=>{audio.setMuted(!audio.muted);music.refresh();wake();label();play('click')};
 function gesture(e){
  if(e.target===toggle)return;
  wake();
  if(e.target.closest('button'))play('click');
 }
 document.addEventListener('pointerdown',gesture,true);
 document.addEventListener('keydown',e=>{if(!e.repeat)gesture(e)},true);
 document.addEventListener('input',e=>{if(e.target.matches('#ritual input:not([type=range])'))play('write')});
 document.addEventListener('click',e=>{
  if(e.target.closest('#trail-view,#review,.souvenir,.back,.skip'))play('page');
  if(e.target.closest('#trail-weather')&&ctx){
   if(rain){rain.stop();rain=null}
   if(document.querySelector('#trail-weather').getAttribute('aria-pressed')==='true'){
    rain=ctx.createBufferSource();rain.buffer=noise;rain.loop=true;
    const f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='lowpass';f.frequency.value=2100;g.gain.value=.028;
    rain.connect(f);f.connect(g);g.connect(output);rain.start();
   }
  }
 });
 return play;
}
