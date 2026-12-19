import {tool,aim} from './props.js';
import {memories} from './memories.js';
import {crops} from './year-trail.js';
import * as THREE from 'three';

const stops = [
  ['我去过的远方',0,'点亮维港','我们第一次一起旅行，去了香港。'],
  ['那些闪闪发光的小事',2,'翻开野餐篮','广州一放晴，我们就去河边烤东西。'],
  ['我终于有了自己的家',5,'转动钥匙','七月，我有了独立的户口簿。'],
  ['那个勇敢的自己',6,'刮开命运彩票','八月，我辞职了，开始做自媒体。'],
  ['我慢慢成为了喜欢的自己',9,'拆开信件','秋天到冬天，收到了四封信。'],
  ['原来我已经走了这么远',10,'点亮回忆','走到岁末，打开一路收集的行囊。']
];
const places = [
  ['香港',0,'一月，我们第一次一起旅行。'],
  ['珠峰大本营',1,'二月，在雪山下过了除夕。'],
  ['景德镇',3,'五月，捏了两个碗，两个杯子。'],
  ['西双版纳',4,'六月，穿上傣族服饰，走进热带雨林。']
];
const moments = [
  [2,'广州 · 三月','那天的河风，和刚烤好的第一串。'],
  [3,'景德镇 · 五月','两个碗，两个杯子，刚好够两个人。'],
  [4,'西双版纳 · 六月','那天穿上傣族服饰，夏天也有了颜色。']
];

export async function createStory({scene,world,traveller,controls,views,follow,daynight,fx}){
  const css=document.createElement('link');
  css.rel='stylesheet';
  css.href='./story.css';
  const styled=new Promise(resolve=>{css.onload=css.onerror=resolve});
  document.head.append(css);
  const sheet = new Image();
  sheet.src = '../memory.png';
  await Promise.all([sheet.decode(),styled.then(()=>document.fonts.load('58px WarmPen')).catch(()=>{})]);
  const book = memories(scene,world,daynight,stops,crops,sheet);
  const find = selector => document.querySelector(selector);
  const nav = find('#year-nav');
  const status = find('#trail-status');
  const action = find('#trail-action');
  const guide = find('#walk-guide');
  const title = find('#trail-chapter');
  const panel = document.createElement('section');
  panel.id = 'story-panel';
  panel.hidden = true;
  document.body.append(panel);
  document.body.classList.add('story');
  const bag = find('#review');
  const photos = [];
  let stage = 'intro', index = 0, lane, card, elapsed = 0;
  const point = new THREE.Vector3();
  const seal = document.createElement('button');
  seal.id = 'unfold-memory';
  seal.hidden = true;
  document.body.append(seal);
  function art(id){
    const [x,y,w,h]=crops[id];
    const canvas=document.createElement('canvas');
    canvas.width=w;
    canvas.height=h;
    canvas.getContext('2d').drawImage(sheet,x,y,w,h,0,0,w,h);
    return canvas;
  }
  function handwrite(el,text){
    el.setAttribute('aria-label',text);
    el.textContent='';
    for(const ch of text){
      const part=document.createElement('span');
      part.textContent=ch;
      part.setAttribute('aria-hidden','true');
      el.append(part);
    }
  }
  function show(html){
    panel.innerHTML=html;
    const heading=panel.querySelector('h1');
    if(heading)handwrite(heading,heading.textContent);
    panel.hidden=false;
    nav.style.visibility='hidden';
    guide.hidden=true;
    status.hidden=true;
    seal.hidden=true;
  }
  function button(label,callback){
    const el=document.createElement('button');
    el.className='story-go';
    el.textContent=label;
    el.onclick=callback;
    panel.append(el);
    return el;
  }
  function intro(){
    show('<div class="envelope"><div class="fold"></div><div class="address"><small>二〇二六　·　岁末</small><h1>写给这一年的我</h1></div><button class="wax" aria-label="撕开火漆信封">启</button></div><p>点一下火漆，拆开这一年</p>');
    find('.wax').onclick=e=>{
      e.currentTarget.disabled=true;
      fx('tear');
      find('.envelope').classList.add('opened');
      find('#story-panel p').textContent='出发前，给自己留一点时间。';
      setTimeout(()=>{
        fx('page');
        show('<article class="letter-sheet"><h1>亲爱的我，</h1><p>还记得吗？<br>从香港的海风，到珠峰下的除夕，<br>这一年，我们走了好远。<br><br>有些日子很普通，<br>我却想再过一次。</p><em>二〇二六年，冬</em></article>');
        button('带上行囊，出发 →',walk);
      },730);
    };
  }
  function walk(){
    stage='walk';
    elapsed=0;
    panel.hidden=true;
    nav.style.visibility='';
    guide.hidden=status.hidden=false;
    handwrite(title,stops[index][0]);
    bag.textContent='行囊 · '+index;
    bag.disabled=!index;
    guide.classList.add('walking');
    guide.querySelector('small').textContent='';
    action.textContent='暂停脚步';
    views.set(0);
    const startX=traveller.position.x;
    lane={x:startX,length:4*(index+1)-startX,progress:0};
    world.guideLane(lane);
    card=book.place(index,{x:4*(index+1)+.64,z:-.53});
    status.textContent=stops[index][3];
    daynight.phase([.2,.04,.11,.28,.56,.94][index]);
  }
  action.onclick=()=>{
    stage=stage==='walk'?'pause':'walk';
    controls.clearTarget();
    action.textContent=stage==='walk'?'暂停脚步':'继续走 →';
  };
  find('#trail-view').onclick=()=>views.next();
  function reveal(){
    if(stage!=='wait')return;
    stage='opening';
    seal.hidden=true;
    nav.style.visibility='hidden';
    if(!index)views.harbour();
    fx('pop',index+1);
    book.unfold(index);
    setTimeout(()=>{
      fx('page');
      stage='play';
      [map,film,home,chance,mail,finale][index]();
    },index?1540:2830);
  }
  seal.onclick=reveal;
  find('#atlas').addEventListener('click',reveal);
  function map(){
    show('<article class="atlas-page"><small>第一站　·　旅行手记</small><h1>我去过的远方</h1><div class="itinerary"></div><div class="story-line">从香港出发，沿虚线点亮四枚邮戳</div></article>');
    const route=find('.itinerary');
    const pull=document.createElement('label');
    pull.innerHTML='向右拉开地图<input type="range" aria-label="拉开地图" value="0">';
    const line=find('.story-line');
    line.hidden=true;
    route.inert=true;
    route.after(pull);
    pull.querySelector('input').oninput=e=>{
      route.style.setProperty('--open',e.target.value/100);
      if(+e.target.value>=96){
        route.style.setProperty('--open',1);
        route.inert=false;
        pull.remove();
        line.hidden=false;
        fx('page');
      }
    };
    let next=0;
    places.forEach(([name,id,caption],i)=>{
      const pin=document.createElement('button');
      pin.append(art(id),name);
      pin.disabled=i>0;
      route.append(pin);
      pin.onclick=()=>{
        if(i!==next)return;
        pin.disabled=true;
        pin.classList.add('lit');
        fx('stamp');
        line.textContent=caption;
        next++;
        if(next<places.length)route.children[next].disabled=false;
        else {
          const pass=ticket();
          route.append(pass);
          button('把船票收进行囊 →',()=>collect(pass,()=>{index=1;walk()}));
        }
      };
    });
  }
  function ticket(){
    const pass=document.createElement('div');
    pass.className='pass';
    pass.innerHTML='<b>维港 · 双人船票</b><br>HONG KONG　01 / 2026';
    return pass;
  }
  function collect(el,done){
    panel.querySelector('.story-go').disabled=true;
    fx('win');
    el.animate([{transform:'scale(1)'},{transform:'translate(28vw,-32vh) rotate(20deg) scale(.12)',opacity:0}],{duration:630,fill:'forwards'}).onfinish=done;
  }
  function film(){
    show('<article class="film"><small>第二站　·　生活底片</small><h1>那些闪闪发光的小事</h1><div class="window"><div class="reel"></div></div><div class="story-line"></div><label>向右拉出胶卷<input type="range" min="0" max="200" value="0" aria-label="拉出拍立得胶卷"></label><button class="replace">换这张照片</button></article>');
    const reel=find('.reel'), slider=find('.film input');
    moments.forEach(([id,name],i)=>{
      const print=document.createElement('figure');
      print.append(photos[i]||art(id),name);
      reel.append(print);
    });
    let current=0;
    const line=find('.story-line');
    line.textContent=moments[0][2];
    slider.oninput=()=>{
      reel.style.transform='translateX(-'+slider.value+'%)';
      const n=Math.round(slider.value/100);
      if(n!==current){fx('photo');current=n;line.textContent=moments[n][2]}
      if(+slider.value>=195&&!find('#story-panel .story-go')){
        button('收好三张拍立得 →',()=>collect(reel.parentElement,nextStop));
      }
    };
    slider.onchange=()=>{slider.value=current*100;slider.oninput()};
    const file=find('#photo-file');
    find('.replace').onclick=()=>file.click();
    file.onchange=async()=>{
      const selected=file.files[0],slot=current;
      file.value='';
      if(!selected)return;
      const img=new Image();
      img.src=URL.createObjectURL(selected);
      try{
        await img.decode();
        photos[slot]=img;
        reel.children[slot].firstChild.replaceWith(img);
        fx('photo');
      }catch{line.textContent='图片读取失败，请换一张试试。'}
      finally{URL.revokeObjectURL(img.src)}
    };
  }
  const keeps=['维港双人船票','三张拍立得','新家的钥匙','勇气彩票','四封来信'];
  let wish='';
  function nextStop(){index++;walk()}
  function home(){
    show('<article class="home-page"><small>第三站　·　七月</small><h1>我终于有了自己的家</h1><div class="doorway"><div class="inside">户主　我自己<br><span>一家<br>之主</span></div><button class="doorleaf" aria-label="门上的锁眼">2026</button></div><p>一个人买下的房子，今天有了自己的户口簿。</p></article>');
    const door=find('.doorleaf');
    const hint=find('.home-page p');
    const slot=document.createElement('i');
    door.append(slot);
    const key=tool('key','用钥匙开门');
    hint.before(key);
    hint.textContent='把钥匙拖到锁眼，或轻点钥匙';
    door.onclick=aim(key,slot,()=>{
      door.disabled=true;
      door.classList.add('ajar');
      fx('page');
      hint.textContent='拿起印章，盖在自己的名字下面';
      const stamp=tool('stamp','盖上「一家之主」');
      hint.before(stamp);
      const imprint=find('.inside span');
      imprint.onclick=aim(stamp,imprint,()=>{
        fx('stamp');
        imprint.classList.add('signed');
        hint.textContent='一个人买下的房子，终于有了写着自己名字的户口簿。';
        const take=button('带上新家的钥匙 →',()=>collect(take,nextStop));
        take.prepend(key.querySelector('svg'));
      });
    });
  }
  function chance(){
    show('<article class="luck"><small>第四站　·　八月</small><h1>那个勇敢的自己</h1><p>辞职那天，我也不知道接下来会怎样。</p><div class="scratch-card"><b>第一个月，1 万人关注了我<br>还有一条视频，播放量近 200 万</b><canvas width="600" height="240" tabindex="0" aria-label="刮开彩票，或按回车揭晓"></canvas></div><p>用手指或鼠标刮开这张彩票</p></article>');
    const c=find('.scratch-card canvas'),g=c.getContext('2d');
    const coin=tool('coin','轻点金币揭晓，或拖动金币刮奖');
    const area=c.parentElement;
    area.after(coin);
    find('.luck p:last-child').textContent='拖动幸运币刮一刮，也可以轻点金币';
    const paint=g.createLinearGradient(0,0,600,240);
    ['#b78455','#ffdea1','#b67946'].forEach((v,i)=>paint.addColorStop(i/2,v));
    g.fillStyle=paint;g.fillRect(0,0,600,240);
    g.fillStyle='#804121';g.font='44px KaiTi';g.textAlign='center';g.fillText('✧　刮 开 看 看　✧',300,135);
    g.globalCompositeOperation='destination-out';g.lineWidth=76;g.lineCap='round';
    const cells=new Set();
    let last,done=false;
    function win(){
      if(done)return;
      done=true;coin.remove();c.remove();fx('win');
      find('.luck p:last-child').textContent='还好，那天我决定试一试。';
      button('收下这份勇气 →',()=>collect(find('.scratch-card'),nextStop));
    }
    function rub(e){
      if(done||!e.currentTarget.hasPointerCapture(e.pointerId))return;
      coin.style.translate='none';
      const base=coin.getBoundingClientRect();
      coin.style.translate=(e.clientX-base.left-base.width/2)+'px '+(e.clientY-base.top-base.height/2)+'px';
      const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*600/r.width,y=(e.clientY-r.top)*240/r.height;
      if(!last&&(x<0||y<0||x>600||y>240))return;
      const [a,b]=last||[x,y];
      g.beginPath();g.moveTo(a,b);g.lineTo(x+.01,y);g.stroke();
      for(let n=0;n<=20;n++){
        const u=Math.floor((a+(x-a)*n/20)/60),v=Math.floor((b+(y-b)*n/20)/60);
        if(u>=0&&u<10&&v>=0&&v<4)cells.add(v*10+u);
      }
      last=[x,y];fx('scratch');
      if(cells.size>=13)win();
    }
    for(const el of [coin,c]){
      let origin;
      el.onpointerdown=e=>{origin=e;last=null;el.setPointerCapture(e.pointerId);rub(e)};
      el.onpointermove=rub;
      el.onpointerup=e=>{
        coin.style.translate='none';
        if(el===coin&&origin&&Math.hypot(origin.clientX-e.clientX,origin.clientY-e.clientY)<6)win();
      };
      el.onpointercancel=()=>{coin.style.translate='none'};
    }
    coin.onclick=e=>{if(!e.detail)win()};
    c.onkeydown=e=>{if(e.key==='Enter')win()};
  }
  function mail(){
    const letters=[
      ['九月 · 第一批学员','第一款知识付费产品终于做出来了。读到大家的好评，我忍不住又读了一遍。',7],
      ['十月 · 耳机里的老师','把节奏放慢一点。听播客、跟着教程练习，也是一种往前走。',8],
      ['十一月 · 写代码的我','用 Vibe Coding 给自己种了一棵圣诞树。灯亮起来的时候，平常的一天也有了节日的味道。',9],
      ['十二月 · 合作伙伴','陆续收到品牌的合作邀请。我也开始专心录教程，把自己学会的东西讲给更多人听。',10]
    ];
    show('<article class="mailbag"><small>第五站　·　秋天到冬天</small><h1>我慢慢成为了喜欢的自己</h1><div class="postmarks"></div><section aria-live="polite">拆开一封信，看看是谁陪我走到了这里。</section></article>');
    const opened=new Set(),row=find('.postmarks'),note=find('.mailbag section');
    letters.forEach(([sender,text,id],i)=>{
      const envelope=document.createElement('button');
      envelope.textContent=sender.split(' · ')[0];envelope.setAttribute('aria-label','拆开'+sender);
      row.append(envelope);
      envelope.onclick=()=>{
        fx(opened.has(i)?'page':'tear');
        envelope.classList.add('read');
        opened.add(i);
        note.innerHTML='<b>'+sender+'</b><p>'+text+'</p>';
        note.prepend(art(id));
        if(opened.size===4&&!find('.story-go'))button('收好四封信 →',()=>collect(row,nextStop));
      };
    });
  }
  function inventory(){
    const row=document.createElement('div');
    row.className='keeps';
    keeps.slice(0,index).forEach((name,i)=>{
      const tile=document.createElement('div');
      tile.append(art(stops[i][1]),name);
      row.append(tile);
    });
    return row;
  }
  function finale(){
    show('<article class="last-page"><small>终章　·　我的行囊</small><h1>原来我已经走了这么远</h1><p>从第一次一起出发，到敢一个人做决定。</p><label for="wish">写给 2027 年的我</label><textarea id="wish" maxlength="60" placeholder="明年，我想……"></textarea></article>');
    find('.last-page p').before(inventory());
    button('封好信，点亮夜空 →',()=>{
      wish=find('#wish').value.trim();
      stage='finished';views.set(2);daynight.phase(1);fx('page');
      panel.classList.add('sky');
      show('<small>二〇二六　·　岁末</small><h1>再见 2026，你好 2027</h1><p></p>');
      find('#story-panel p').textContent=wish||'明年，也要记得收集这些闪闪发光的小事。';
      button('再放一次烟花',celebrate);
      button('打开行囊',summary);
      celebrate();
    });
  }
  function celebrate(){
    const sky=document.createElement('canvas');
    sky.className='bursts';panel.prepend(sky);
    const w=sky.width=innerWidth,h=sky.height=innerHeight,g=sky.getContext('2d');
    const start=performance.now();
    let count=0;
    const sparks=[];
    function frame(now){
      if(!sky.isConnected)return;
      const t=(now-start)/1000;
      g.clearRect(0,0,w,h);
      if(count<7&&t>=count*.58){
        const x=w*(.18+Math.random()*.64),y=h*(.12+Math.random()*.31);
        fx('bell',count++);
        for(let n=0;n<72;n++){
          const a=n*Math.PI/36,v=(.15+.21*Math.random())*Math.min(w,h);
          sparks.push({x,y,dx:v*Math.cos(a),dy:v*Math.sin(a),born:t,c:['#ffe39c','#ff9576','#fff5ca','#ffd05e'][n%4]});
        }
      }
      for(const p of sparks){
        const u=t-p.born;if(u>1.6)continue;
        g.save();g.globalAlpha=1-u/1.6;g.fillStyle=p.c;
        const d=1-Math.exp(-u*2);
        g.translate(p.x+p.dx*d,p.y+p.dy*d+70*u*u);g.rotate(u*6+p.dx);
        g.fillRect(-2,-4,4,8);g.restore();
      }
      if(t<5.3)requestAnimationFrame(frame);else sky.remove();
    }
    requestAnimationFrame(frame);
  }
  function summary(){
    const finished=stage==='finished';
    panel.classList.remove('sky');
    const previous=stage;
    stage='bag';
    controls.clearTarget();
    fx('page');
    show('<article class="letter-sheet"><small>二〇二六　·　我的行囊</small><h1>把这些日子收好</h1><div class="souvenirs"></div><p></p></article>');
    const items=find('.souvenirs');
    items.before(inventory(),ticket());
    if(index>=2)moments.forEach(([id],i)=>items.append(photos[i]||art(id)));
    find('.letter-sheet p').textContent=index>=2?(wish||'一张船票，三张拍立得。'):'第一张船票，记着我们看过的海。';
    if(finished){
      button('重看烟花',()=>{stage='play';finale();find('#wish').value=wish;find('.story-go').click()});
      button('从头再走一遍',()=>{history.replaceState(null,'',location.pathname+location.search);location.reload()});
    }else button('继续旅程 →',()=>{
      stage=previous;
      panel.hidden=true; status.hidden=false;
      nav.style.visibility='';
      guide.hidden=stage==='wait';
    });
  }
  bag.onclick=summary;
  function update(dt,mapOpen){
    book.update(dt,traveller.position,index,follow.camera);
    if(mapOpen||document.hidden)return;
    if(stage==='wait'){
      point.copy(card.position);point.y+=.4;point.project(follow.camera);
      seal.style.left=Math.max(25,Math.min(75,(point.x+1)*50))+'%';
      seal.style.top=Math.max(34,Math.min(73,(1-point.y)*50))+'%';
      seal.hidden=false;
    }
    if(stage!=='walk')return;
    elapsed+=dt;
    const goal=4*(index+1);
    lane.progress=traveller.position.x-lane.x;
    if(goal-traveller.position.x>.2&&elapsed<8){
      if(!controls.target)controls.walkTo(goal,0);
      return;
    }
    controls.clearTarget();
    if(elapsed>=8)traveller.teleport(goal,0);
    lane.progress=lane.length;
    stage='wait';
    guide.hidden=true;
    seal.textContent=stops[index][2];
    views.set(1);
    fx('bell',2);
  }
  function start(){
    if(location.hash!=='#home')return intro();
    for(index=0;index<2;index++){
      book.place(index,{x:4*(index+1)+.64,z:-.53});
      book.unfold(index);
    }
    traveller.teleport(8,0);
    walk();
  }
  return {start,update,modal:()=>!panel.hidden||stage==='opening'};
}
