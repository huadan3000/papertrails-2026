import {harbour} from './harbour.js';
import * as T from 'three';
export const captions=['我们第一次一起旅行，去了香港。','在珠峰脚下，过了一个除夕。','广州放晴，我们去河边烧烤。','这一页，留给一个平常的好日子。','两个碗，两个杯子，都是我亲手捏的。','穿上傣族服饰，走进西双版纳的夏天。','我有了自己的户口簿，是一家之主啦！','辞职后的第一个月，有了一万个人关注我。','第一次卖出自己的知识产品，还收到了好多好评。','戴上耳机，慢慢学一点新东西。','用代码给自己种了一棵圣诞树。','收到新的合作邀请，也开始专心做教程。'];
const hours=['冬晨','冬晨','春日','春日','初夏','正午','盛夏','午后','斜阳','暮秋','黄昏','冬夜'];
const light=[.21,.16,.10,.06,.025,0,.02,.12,.29,.46,.68,1];
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
export function memories(scene,world,daynight,chapters,crops,source){
 const pieces=[],photos=[],prints=[],status=document.querySelector('#trail-status');
 const sheet=surface(source.width,source.height),ctx=sheet.getContext('2d');
 ctx.drawImage(source,0,0);
 const plane=new T.PlaneGeometry(1,1);
 function layer(group,canvas,w,h,y,z,tilt=0){
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const face=new T.Mesh(plane,new T.MeshStandardMaterial({map,roughness:1,alphaTest:.46,side:T.DoubleSide}));
  face.position.set(0,y,z);face.rotation.z=tilt;face.scale.set(w,h,1);face.castShadow=true;face.receiveShadow=false;
  group.add(face);
  const edge=face.clone();edge.material=new T.MeshBasicMaterial({map,color:0xa77651,alphaTest:.46,side:T.DoubleSide});
  edge.position.z-=.016;group.add(edge);
  return face;
 }
 function print(i){
  const c=prints[i]??=surface(512,512),p=c.getContext('2d'),j=chapters[i][1];
  p.clearRect(0,0,512,512);
  if(photos[i])p.drawImage(photos[i],0,0);
  else if(j>=0){
   const [x,y,w,h]=crops[j],k=482/Math.max(w,h);
   p.drawImage(source,x,y,w,h,256-w*k/2,495-h*k,w*k,h*k);
  }else{
   p.fillStyle='#ffedc9';p.fillRect(60,86,392,394);p.fillStyle='#db8662';p.font='88px serif';p.textAlign='center';p.fillText('✿',256,263);p.font='38px KaiTi,serif';p.fillText('留一张照片',256,351);
  }
  if(j>=0 && photos[i]){
   const [x,y,w,h]=crops[j];ctx.clearRect(x,y,w,h);ctx.drawImage(c,0,0,512,512,x,y,w,h);
  }
  if(pieces[i])pieces[i].face.material.map.needsUpdate=true;
  return c;
 }
 function place(i,a){
  const root=new T.Group(),hinge=new T.Group();
  root.position.set(a.x,world.heightAt(a.x,a.z)+.018,a.z);scene.add(root);root.add(hinge);
  const face=layer(hinge,print(i),1.38,1.38,.69,0,i%2?.045:-.045);
  if(!i){
   face.material.emissiveMap=face.material.map;face.material.emissive.setHex(0xffdfbb);face.material.emissiveIntensity=.52;
   for(const c of hinge.children){c.scale.multiplyScalar(1.23);c.position.y*=1.23}
  }
  const label=surface(520,104),p=label.getContext('2d');
  p.fillStyle='#ffeac2';p.beginPath();p.moveTo(0,0);p.lineTo(520,0);p.lineTo(495,52);p.lineTo(520,104);p.lineTo(0,104);p.lineTo(25,52);p.fill();
  p.fillStyle='#a33f26';p.textAlign='center';p.font=chapters[i][2]?'58px WarmPen,Ink,KaiTi,serif':'bold 53px KaiTi,serif';p.fillText((chapters[i][2] ? '' : (i+1)+'月 · ')+chapters[i][0],260,70,431);
  layer(hinge,label,1.22,.244,.157,.057,.025);
  const foot=new T.Mesh(new T.CircleGeometry(.57,32),new T.MeshBasicMaterial({color:0x734320,transparent:true,opacity:.24,depthWrite:false}));
  foot.rotation.x=-Math.PI/2;foot.scale.y=.45;root.add(foot);
  hinge.rotation.x=-Math.PI/2;
  pieces.push({root,hinge,face,t:0,open:false,port:i===0?harbour(root,layer,surface):null});
  if(i||!daynight.night)daynight.phase(light[i]);
  status.textContent=hours[i]+'　·　'+captions[i];
  return root;
 }
 const petal=new T.BufferGeometry();
 petal.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.5,.12,0,0,1,.22,0,0,0,0,1,.22,.5,.12,0],3));
 const drift=new T.InstancedMesh(petal,new T.MeshBasicMaterial({side:T.DoubleSide}),88);
 drift.frustumCulled=false;scene.add(drift);
 const dummy=new T.Object3D(),col=new T.Color();let time=0,season=-1;
 function update(dt,pos,i,cam){
  time+=dt;
  for(const [n,m] of pieces.entries()){
   if(m.open)m.t=Math.min(1,(performance.now()-m.openedAt)/1060);
   if(m.port)m.face.material.emissiveIntensity=.26;
   if(m.port)m.port(m.open?(performance.now()-m.openedAt)/1000:0,i===0);
   const v=m.t-1;
   m.hinge.rotation.x=m.open ? -1.55*(-2.8*v*v*v-1.8*v*v)+.018*Math.sin(time*1.4+n) : -1.55;
   if(m.open)m.root.rotation.y=Math.atan2(cam.position.x-m.root.position.x,cam.position.z-m.root.position.z);
   const distance=Math.hypot(pos.x-m.root.position.x,pos.z-m.root.position.z);
   m.root.visible=distance<12;
   const s=n<i ? (n===0 ? .42 : .61) : distance<.68 ? .78 : 1;
   m.root.scale.lerp(dummyScale.setScalar(s),1-Math.exp(-dt*6));
  }
  const k=chapters[1][2] && i>=1 ? 1 : i<2||i>9?0:i<5?1:i<8?2:3;
  if(season!==k){
   season=k;
   const colors=[['#fffaf0','#ffebc3'],['#ffb1a0','#fff2cf'],['#ffe681','#e8ed9a'],['#ea712e','#ffbc46']][k];
   for(let n=0;n<drift.count;n++)drift.setColorAt(n,col.set(colors[n%2]));
   drift.instanceColor.needsUpdate=true;
  }
  for(let n=0;n<drift.count;n++){
   const t=time*(.43+n%5*.045),wrap=x=>T.MathUtils.euclideanModulo(x+5,10)-5;
   dummy.position.set(pos.x+wrap(n*4.139-pos.x+.42*Math.sin(t+n)),pos.y+4-(n*1.356+t)%4.4,pos.z+wrap(n*2.417-pos.z+.22*Math.cos(t)));
   dummy.rotation.set(.5*Math.cos(t+n),t+n,n+Math.sin(t)*1.4);
   dummy.scale.setScalar((k===0?.033:k===3?.083:.054)*(1+n%3*.16));dummy.updateMatrix();drift.setMatrixAt(n,dummy.matrix);
  }
  drift.instanceMatrix.needsUpdate=true;
 }
 const dummyScale=new T.Vector3();
 async function upload(file,i){
  const img=await createImageBitmap(file);
  const c=surface(512,512),p=c.getContext('2d'),w=img.width,h=img.height;
  let transparent=file.type==='image/png'||file.type==='image/webp';
  if(transparent){
   const probe=surface(48,48).getContext('2d');probe.drawImage(img,0,0,48,48);
   transparent=probe.getImageData(0,0,48,48).data.some((v,n)=>n%4===3&&v<120);
  }
  const k=Math.min(448/w,420/h),a=w*k,b=h*k;
  p.save();p.translate(256,456-b/2);
  if(!transparent){
   p.fillStyle='#ffebc6';p.fillRect(-a/2-16,-b/2-16,a+32,b+48);
   p.fillStyle='#d29e5caa';p.rotate(-.05);p.fillRect(-63,-b/2-32,126,44);p.rotate(.05);
  }
  p.filter='sepia(22%) saturate(88%) contrast(94%)';p.drawImage(img,-a/2,-b/2,a,b);p.restore();img.close();
  if(transparent){
   const mask=surface(512,512),q=mask.getContext('2d');q.drawImage(c,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#ffefcd';q.fillRect(0,0,512,512);
   p.globalCompositeOperation='destination-over';for(let d=0;d<6.29;d+=.25)p.drawImage(mask,10*Math.cos(d),10*Math.sin(d));
  }
  photos[i]=c;print(i);
 }
 return {place,update,upload,prints,sheet,unfold(i){pieces[i].openedAt=performance.now();pieces[i].open=true},isUp(i){return pieces[i].t===1}};
}
