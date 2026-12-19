import {memories} from './memories.js';
import {album} from './album.js';
import * as THREE from 'three';
import {ritual} from '../../ritual.js';
import {saveYearCard} from '../../year-card.js';

const chapters = [
  ['香港',0], ['珠峰大本营',1], ['广州河边',2], ['给四月留一页',-1],
  ['景德镇',3], ['西双版纳',4], ['我自己的家',5], ['辞职做自媒体',6],
  ['第一款产品',7], ['慢下来的日子',8], ['点亮圣诞树',9], ['寄往 2027',10]
];
export const crops=[[2,9,359,350],[366,22,357,328],[726,6,357,345],[1086,94,360,205],
 [2,367,357,342],[365,367,357,341],[749,382,318,327],[1089,380,354,309],
 [4,725,354,360],[365,711,352,367],[722,717,363,359],[1109,719,333,357]];

export async function createYearTrail({scene,world,traveller,controls,follow,views,daynight,fx}){
  const sheet = new Image();
  sheet.src = '../memory.png';
  await sheet.decode();

  const nav = document.querySelector('#year-nav');
  const title = document.querySelector('#trail-chapter');
  const action = document.querySelector('#trail-action');
  const guide=document.querySelector('#walk-guide');
  const hint=guide.querySelector('small');
  const months = document.querySelector('#trail-months');
  const memoryPanel = document.querySelector('#ritual');
  const dots = chapters.map((_,i)=>{
    const label = document.createElement('span');
    label.textContent = (i+1)+'月';
    months.append(label);
    return label;
  });


  const routeDirection = new THREE.Vector2(0,-1);
  const book=memories(scene,world,daynight,chapters,crops,sheet);

  let moving=false,started=false,elapsed=0,arrived=0,delay=0;
  const ribbon=new THREE.Group();scene.add(ribbon);
  const dash=new THREE.PlaneGeometry(.098,.166);
  const edge=new THREE.PlaneGeometry(.145,.214);
  const gold=new THREE.MeshBasicMaterial({color:0xffe495,side:THREE.DoubleSide});
  const ink=new THREE.MeshBasicMaterial({color:0xba5028,side:THREE.DoubleSide});
  let lane,waiting=false,opening=false,hold=0,card;
  const seal=document.createElement('button');
  seal.id='unfold-memory';seal.hidden=true;document.body.append(seal);
  const point=new THREE.Vector3();
  function drawPath(){
    ribbon.clear();
    const p=traveller.position,dx=anchor.x-p.x,dz=anchor.z-p.z;
    const length=Math.hypot(dx,dz);
    lane={x:p.x,z:p.z,ux:dx/(length||1),uz:dz/(length||1),length,progress:0};
    world.guideLane(lane);
    const count=Math.ceil(Math.hypot(dx,dz)/.29);
    for(let j=1;j<=count;j++){
      const x=p.x+dx*j/count,z=p.z+dz*j/count;
      const mark=new THREE.Group();
      mark.position.set(x,world.heightAt(x,z)+.037,z);
      mark.rotation.y=Math.atan2(dx,dz);
      const base=new THREE.Mesh(edge,ink),top=new THREE.Mesh(dash,gold);
      base.rotation.x=top.rotation.x=-Math.PI/2;top.position.y=.007;
      mark.add(base,top);ribbon.add(mark);
    }
  }
  function setMoving(value){
    moving=value;
    if(!moving)controls.clearTarget();
    action.textContent=moving?'暂停脚步':started?'继续走　→':'开始这一年　→';
    hint.textContent=moving?'正在走向 '+(chapter+1)+' 月 · 到站后点开回忆':started?'已暂停，点继续走就能接着看':'自动沿路走，到站后点开折纸';
    guide.classList.toggle('walking',moving);
  }
  const file=document.querySelector('#photo-file');
  const add=document.querySelector('#add-photo');
  const review=document.querySelector('#review');
  add.onclick=()=>{if(moving)setMoving(false);file.click()};
  file.onchange=async()=>{
    const photo=file.files[0];file.value='';
    if(!photo||chapter>=12)return;
    try{await book.upload(photo,chapter);add.textContent='换照片'}
    catch{add.textContent='请换张照片'}
  };
  function lookBack(){
    presenting=true;guide.hidden=true;seal.hidden=true;controls.clearTarget();nav.style.visibility='hidden';
    album(book.prints,chapters,()=>{presenting=false;guide.hidden=waiting;nav.style.visibility='';},fx);
  }
  review.onclick=lookBack;
  let chapter=0;
  let anchor;

  let presenting=false;
  let pendingView;

  const experience=ritual(book.sheet,crops,finish,()=>controls.clearTarget(),{manual:true,bar:nav,fx});

  function start(){
    document.body.classList.toggle('january',chapter===0);
    dots.forEach((dot,i)=>{
      dot.classList.toggle('visited',i<chapter);
      if(i===chapter)dot.setAttribute('aria-current','step');
      else dot.removeAttribute('aria-current');
    });
    if(chapter>=chapters.length){
      title.textContent='这一年的回忆已经收齐';
      add.hidden=true; review.textContent='再看这一年';
      views.set(2);document.querySelector('#trail-status').textContent='再见，2026　·　你好，2027';
      review.disabled=true;setTimeout(()=>{review.disabled=false;lookBack()},1200);
      world.guideLane(null);ribbon.clear();guide.hidden=true;hint.textContent='';guide.classList.remove('walking');
      action.textContent='保存年度卡片';
      return;
    }
    title.textContent=(chapter+1)+'月 · '+chapters[chapter][0];
    anchor={x:4*(chapter+1),z:0};
    elapsed=arrived=0;delay=chapter ? .85 : 0;
    if(chapter===0)document.body.classList.add('cover-page');
    drawPath();guide.hidden=false;setMoving(started);
    card=book.place(chapter,{x:anchor.x+.64,z:-.53});
    if(!chapter)action.textContent='从香港出发　→';
    add.textContent='放照片';
  }

  function openOrWalk(){
    if(presenting)return;
    if(chapter>=chapters.length){
      saveYearCard(book.sheet,crops,document.querySelector('#end small')?.textContent);
      return;
    }
    if(waiting)return;
    document.body.classList.remove('cover-page');
    started=true;
    setMoving(!moving);
  }
  function arrive(){
    moving=false;waiting=true;guide.hidden=true;
    lane.progress=lane.length;
    seal.textContent=chapter===0?'✦  点亮维港':'✦  点开 '+(chapter+1)+' 月 · '+chapters[chapter][0];
    fx('bell',2);
    pendingView=views.index;
    views.set(1);
  }
  function reveal(){
    if(!waiting||presenting||seal.hidden)return;
    waiting=false;opening=true;presenting=true;hold=0;
    nav.style.visibility='hidden';seal.hidden=true;
    if(chapter===0)views.harbour();
    fx('pop',chapter+1);
    book.unfold(chapter);
  }
  seal.onclick=reveal;
  document.querySelector('#atlas').addEventListener('click',reveal);
  function finish(){
    presenting=false;
    views.set(pendingView ?? 0);
    chapter++;
    start();
  }
  function update(dt, mapOpen){
    book.update(dt,traveller.position,chapter,follow.camera);
    nav.hidden=mapOpen;
    if(opening&&book.isUp(chapter)&&!document.hidden){
      if(!hold)hold=performance.now();
      if(performance.now()-hold>=(chapter===0?1770:480)){opening=false;fx('page');experience.open(false,chapter+1)}
    }
    if(chapter>=chapters.length||presenting||mapOpen)return;
    const p=traveller.position;
    if(waiting){
      point.copy(card.position);point.y+=.32;point.z-=.48;point.project(follow.camera);
      seal.style.left=Math.max(28,Math.min(72,(1+point.x)*50))+'%';
      seal.style.top=Math.max(35,Math.min(75,(1-point.y)*50))+'%';
      seal.hidden=false;
      return;
    }
    const distance=Math.hypot(p.x-anchor.x,p.z-anchor.z);
    lane.progress=Math.max(lane.progress,lane.length-distance);
    for(const mark of ribbon.children){
      const remaining=Math.hypot(mark.position.x-anchor.x,mark.position.z-anchor.z);
      mark.visible=remaining<distance-.23;
      mark.scale.setScalar(1+.13*Math.sin(elapsed*6+remaining*3));
    }
    if(!moving||document.hidden)return;
    if(delay>0){delay-=dt;return}
    elapsed+=dt;
    if(distance<.24||elapsed>8){
      controls.clearTarget();
      if(distance>=.24)traveller.teleport(anchor.x,anchor.z);
      arrived+=dt;
      if(arrived>.32)arrive();
    }else if(!controls.target)controls.walkTo(anchor.x,anchor.z);
  }
  document.querySelector('#trail-view').onclick=()=>views.next();
  action.onclick=openOrWalk;

  return {start,update,modal:()=>presenting||!memoryPanel.hidden};
}


