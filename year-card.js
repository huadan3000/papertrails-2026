const width=1080,height=1920;
const paper='#f3d8a4',ink='#673729';
const serif='KaiTi, STKaiti, SimSun, serif';

export function saveYearCard(sheet,crops,wish){
  const postcard=document.createElement('canvas');
  postcard.width=width;
  postcard.height=height;
  const ctx=postcard.getContext('2d');
  const wash=ctx.createLinearGradient(0,0,width,height);
  wash.addColorStop(0,'#f9e7bd');
  wash.addColorStop(.61,paper);
  wash.addColorStop(1,'#dca16c');
  ctx.fillStyle=wash;
  ctx.fillRect(0,0,width,height);

  let seed=2026;
  const next=()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
  for(let i=0;i<47000;i++){
    ctx.fillStyle=i%2?'#a8652d16':'#fff3bb2f';
    ctx.fillRect(next()*width,next()*height,1+next()*5,1+next()*2);
  }
  ctx.strokeStyle='#9a5d42';
  ctx.lineWidth=3;
  ctx.strokeRect(39,39,width-78,height-78);
  ctx.strokeStyle='#ae754e';
  ctx.lineWidth=1;
  ctx.strokeRect(51,51,width-102,height-102);
  ctx.textAlign='center';
  ctx.fillStyle=ink;
  ctx.font='157px Georgia, serif';
  ctx.fillText('2026',540,251);
  ctx.font='56px '+serif;
  ctx.fillText('我给自己开了几扇门',540,329);

  ctx.beginPath();
  ctx.moveTo(245,1202);
  ctx.bezierCurveTo(20,971,960,1000,796,782);
  ctx.bezierCurveTo(655,619,36,675,284,425);
  ctx.strokeStyle='#b56e4f7a';
  ctx.lineWidth=66;
  ctx.lineCap='round';
  ctx.stroke();
  ctx.strokeStyle='#ffedba';
  ctx.lineWidth=61;
  ctx.stroke();
  ctx.setLineDash([12,16]);
  ctx.lineWidth=2.5;
  ctx.strokeStyle='#9b6248';
  ctx.stroke();
  ctx.setLineDash([]);

  function sticker(index,x,y,w,angle){
    const [sx,sy,sw,sh]=crops[index];
    const h=w*sh/sw;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.shadowColor='#76452a7d';
    ctx.shadowBlur=22;
    ctx.shadowOffsetY=11;
    ctx.drawImage(sheet,sx,sy,sw,sh,-w/2,-h/2,w,h);
    ctx.restore();
  }
  sticker(1,371,588,476,-.11);
  sticker(0,745,780,336,.10);
  sticker(5,396,991,398,-.055);
  sticker(9,768,1120,239,.13);
  sticker(11,209,1120,183,-.17);
  ctx.fillStyle='#fff0cc';
  ctx.fillRect(90,1320,900,360);
  ctx.strokeStyle='#bd8362';
  ctx.setLineDash([7,8]);
  ctx.strokeRect(108,1339,864,322);
  ctx.setLineDash([]);
  ctx.fillStyle=ink;
  ctx.font='43px '+serif;
  ['在雪山下过除夕。','一个人买房，成了自己的户主。','辞职做喜欢的事，也用代码点亮了一棵树。'].forEach((line,index)=>{
    ctx.fillText(line,540,1420+84*index,840);
  });
  ctx.font='38px '+serif;
  ctx.fillText(wish?'给 2027 的我 · '+wish:'再见 2026， 你好 2027',540,1782,910);
  postcard.toBlob(blob=>{
    if(!blob)return;
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');
    link.href=url;
    link.download='2026年度纪念卡.png';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  });
}
