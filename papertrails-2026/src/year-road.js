import * as T from 'three';
import {getTile,socketsOf,OPTIONS} from './world/tiles.js';

// A permanent eastbound spine. The generated countryside continues on both banks.
export function yearRoad(wfc){
 const raw=wfc.get.bind(wfc),peek=wfc.peek.bind(wfc),cache=new Map();
 const middle=['lantern_post','bridge','village_green','village_b','lantern_post','bridge','village_green','village_b','bridge','lantern_post','village_green','village_b'];
 function match(sockets){
  return OPTIONS.find(o=>{
   const s=socketsOf(o.tileId,o.rots[0]);
   return Object.keys(sockets).every(k=>s[k]===sockets[k]);
  });
 }
 const road=x=>x%2===0?'path_straight':middle[(x-1)/2]||'lantern_post';
 function tile(c,id,rot){
  const t=getTile(id);
  return Object.freeze({...c,tileId:id,model:t.model,tags:t.tags,rot,sockets:socketsOf(id,rot)});
 }
 function adapt(c){
  if(!c||Math.abs(c.z)>2||c.x< -6||c.x>30)return c;
  const {x,z}=c,key=x*10+z;
  if(cache.has(key))return cache.get(key);
  let out=c;
  if(!z)out=tile(c,road(x),x%4===1?1:3);
  else {
   const inward=z>0?'n':'s',outer=z>0?'s':'n';
   const bank=Math.abs(z)===1;
   const sockets={...c.sockets};
   const outerCell=raw(x,Math.sign(z)*2);
   const river=road(x)==='bridge';
   const link=river && match({...outerCell.sockets,[inward]:'river'})?'river':'grass';
   if(bank){
    sockets[inward]=road(x)==='bridge'?'river':'grass';
    sockets[outer]=river?link:outerCell.sockets[inward];
    if(sockets[inward]==='river'||road(x-1)==='bridge')sockets.w='grass';
    if(sockets[inward]==='river'||road(x+1)==='bridge')sockets.e='grass';
   }else if(road(x)==='bridge'){
    sockets[inward]=link;
   }
   if(Object.keys(sockets).some(k=>sockets[k]!==c.sockets[k])){
    const opt=match(sockets);
    if(opt)out=tile(c,opt.tileId,opt.rots[0]);
    else if(!bank)out=tile(c,'river_source',z>0?2:0);
   }
  }
  cache.set(key,out);return out;
 }
 wfc.get=(x,z)=>adapt(raw(x,z));
 wfc.peek=(x,z)=>adapt(peek(x,z));
 return wfc;
}

export async function redCape(traveller,scene){
 const sheet=new Image();sheet.src='../red-cape.png';await sheet.decode();
 const puppet=new T.Group(),frames=[];
 const geo=new T.PlaneGeometry(1,1);geo.translate(0,.5,0);
 for(let n=0;n<4;n++){
  const l=Math.round(sheet.width*n/4),w=Math.round(sheet.width*(n+1)/4)-l,h=sheet.height;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d');ctx.drawImage(sheet,-l,0);
  const pixels=ctx.getImageData(0,0,w,h).data;
  let x0=w,x1=0,y0=h,y1=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels[(y*w+x)*4+3]>149){
   x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
  }
  const cut=document.createElement('canvas');cut.width=x1-x0+1;cut.height=y1-y0+1;
  cut.getContext('2d').drawImage(c,-x0,-y0);
  const map=new T.CanvasTexture(cut);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const frame=new T.Group();
  for(const d of [-.014,0]){
   const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.47,color:d?0x945135:0xffefd9});
   const card=new T.Mesh(geo,mat);card.scale.set(.79*cut.width/cut.height,.79,1);
   card.position.z=d;card.castShadow=true;frame.add(card);
  }
  puppet.add(frame);frames.push(frame);
 }
 traveller.model.visible=false;scene.add(puppet);
 const shade=new T.Mesh(new T.CircleGeometry(.21,32),new T.MeshBasicMaterial({color:0x57290f,opacity:.31,transparent:true,depthWrite:false}));
 shade.rotation.x=-Math.PI/2;shade.scale.y=.42;scene.add(shade);
 return camera=>{
  const p=traveller.position,g=traveller.gait;
  shade.position.copy(p);shade.position.y+=.012;
  puppet.position.copy(p);puppet.position.y+=.012+g.hop;
  puppet.rotation.y=Math.atan2(camera.position.x-p.x,camera.position.z-p.z);
  puppet.rotation.x=-.11;
  const index=traveller.speed>.09?Math.floor(p.x*6.5)%4:1;
  frames.forEach((frame,j)=>frame.visible=j===index);
 };
}
