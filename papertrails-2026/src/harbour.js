import * as T from 'three';

// Each printed layer pivots at the water line. All distances are local to the January card.
export function harbour(root,layer,surface){
 const folds=[],lights=[],cream='#ffe4a6',dark='#613325',gold='#eda848';
 function print(w,h,paint){
  const c=surface(w,h),p=c.getContext('2d');
  p.lineJoin=p.lineCap='round';
  function path(d,fill,stroke=dark,width=3){
   const a=new Path2D(d);
   if(fill){p.fillStyle=fill;p.fill(a)}
   if(stroke){p.strokeStyle=stroke;p.lineWidth=width;p.stroke(a)}
  }
  paint(p,path);return c;
 }
 function sheet(art,x,z,w,h,delay,parent=root){
  const hinge=new T.Group();parent.add(hinge);hinge.position.set(x,.014,z);
  const face=layer(hinge,art,w,h,h/2,0);
  face.material.emissiveMap=face.material.map;face.material.emissive.setHex(0xffc982);face.material.emissiveIntensity=0;
  folds.push({hinge,delay,material:face.material});return hinge;
 }
 const buildings=[[-1.39,.37,.8],[-1.09,.33,1.18],[-.78,.3,.85],[.68,.41,1.23],[1,.33,1.74],[1.3,.31,1.06],[1.52,.22,.72]];
 for(const [i,[x,w,h]] of buildings.entries()){
  const ink=['#507474','#a64b2e','#39545b','#bb6939','#385866','#826549','#b94c29'][i];
  const tower=print(144,480,(p,line)=>{
   line('M6 478V95L25 78V53L72 19L118 53V78L138 95V478Z',ink,cream,7);
   line('M71 22V477H8L8 96L27 79V55Z','#321e232f',null);
   line('M8 99H138 M27 77H117 M72 18V4',null,gold,5);
   for(let r=0;r<14;r++)for(let j=0;j<5;j++){
    p.fillStyle=(r*3+j*7+i)%5<2?'#ffcf78':'#49292687';p.fillRect(16+j*23,113+25*r,13,13);
   }
   if(i===4)line('M8 478L135 351L8 225L135 99 M135 478L8 351L135 225L8 99',null,cream,6);
  });
  const g=sheet(tower,x,-.23,w,h,.04+i*.072);
  lights.push(g.children[0].material);
 }
 const wheel=print(380,390,(p,line)=>{
  line('M100 383L188 166L277 383',null,dark,22);
  line('M100 383L188 166L277 383',null,cream,11);
  p.translate(190,168);
  for(let j=0;j<16;j++){
   p.rotate(Math.PI/8);line('M0 0V-137',null,cream,4);
   line('M-12 -157H12L15 -134H-15Z','#d44425',cream,4);
  }
  for(const r of [135,119,19]){p.beginPath();p.arc(0,0,r,0,Math.PI*2);p.strokeStyle=cream;p.lineWidth=7;p.stroke()}
 });
 sheet(wheel,-1.02,.015,1.04,1.01,.39);
 const water=print(1100,112,(p,line)=>{
  line('M7 65 Q50 20 112 48 T242 43 T385 41 T533 42 T681 37 T830 35 T966 35 L1090 65 Q880 150 7 81Z','#397778',cream,6);
  for(let n=0;n<30;n++)line('M'+(65+(n*149)%963)+' '+(51+n*13%37)+'h'+(16+n%5*7),null,n%3?cream:gold,3);
 });
 sheet(water,0,.12,3.52,.34,.48);
 const boat=print(440,364,(p,line)=>{
  line('M238 18V315 M99 115V303 M355 116V312',null,cream,11);
  for(const [x,y,k] of [[103,104,.66],[240,12,1],[363,102,.68]]){
   p.save();p.translate(x,y);p.scale(k,k);
   line('M0 6 Q-142 112 -110 255 Q-20 213 34 251 Q-9 128 0 6Z','#e63219',cream,8);
   for(let r=0;r<6;r++){
    const y=79+r*27;
    line('M'+(-51-r*12)+' '+y+'q47 -24 '+(52+r*17)+' -1',null,'#8c261d',5);
   }
   line('M0 2L67 18L0 29Z','#ffb72d',cream,3);p.restore();
  }
  line('M15 271 Q203 335 428 266 L366 334 Q214 368 65 330Z','#692e21',cream,9);
  line('M64 304Q207 350 383 301',null,gold,8);
 });
 const sail=sheet(boat,0,.31,1.03,.85,.58);
 const sparkArt=print(96,96,(p,line)=>line('M48 1Q54 42 95 48Q54 54 48 95Q42 54 1 48Q42 42 48 1Z','#fffbd6','#ffc442',5));
 const gleam=new T.CanvasTexture(sparkArt);gleam.colorSpace=T.SRGBColorSpace;
 const spark=new T.SpriteMaterial({map:gleam,depthWrite:false});
 const stars=Array.from({length:25},()=>{const s=new T.Sprite(spark);root.add(s);return s});
 const clamp=v=>Math.min(1,Math.max(0,v));
 return (t,active)=>{
  for(const {hinge,delay,material} of folds){
   material.emissiveIntensity=.19;
   const v=clamp((t-delay)/.71)-1;
   hinge.rotation.x=1.56*(2.6*v*v*v+1.6*v*v);
   hinge.visible=active||t>0;
  }
  lights.forEach((m,i)=>m.emissiveIntensity=.1+.52*clamp((t-.56-i*.073)*4));
  const q=clamp((t-.7)/1.52);
  sail.position.x=-.43+1.47*q*q*(3-2*q);
  sail.rotation.z=Math.sin(q*Math.PI*3)*.047;
  stars.forEach((s,i)=>{
   const a=i*2.4,b=clamp((t-.56-i%6*.105)/1.45);
   s.visible=active&&b>0&&b<1;
   if(!s.visible)return;
   const radius=.52+1.34*(1-(1-b)**3);
   s.position.set(radius*Math.cos(a),.42+radius*.79*Math.abs(Math.sin(a)),.38+.12*Math.cos(i));
   s.scale.setScalar((.065+i%4*.024)*Math.sin(b*Math.PI));
  });
 };
}

