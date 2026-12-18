const button = (text, className = 'send') => '<button type="button" class="'+className+'">'+text+'</button>';
const card = (title, contents, style='') => '<div class="paper monthly '+style+'"><h3>'+title+'</h3>'+contents+'</div>';

export const monthlyGames = {
  2: {
    hint:'慢慢向右拉，把太阳升到雪山顶',
    content:card('雪山下的除夕','<div class="dawn-picture"><i></i></div><input aria-label="升起太阳" type="range" min="0" max="100" value="0" class="dawn-slider">','dawn'),
    bind($,art,note,done,fx){
      $('.dawn-picture').append(art(1));
      let last=-1;
      $('.dawn-slider').oninput = event => {
        const progress = +event.target.value / 100;
        $('.dawn').style.setProperty('--rise', progress);
        const key=Math.floor(progress*5);if(key!==last){fx?.('dawn',key);last=key}
        if (progress >= .97) done('雪山被照亮了。新年快乐！');
      };
    }
  },
  3: {
    hint:'点一下每串烧烤，给它翻个面',
    content:card('广州 · 河边烧烤','<div class="grill">'+[1,2,3].map(n=>'<button type="button" class="skewer" aria-label="翻第 '+n+' 串"><i></i><i></i><i></i></button>').join('')+'</div>'),
    bind($,art,note,done,fx){
      const grill = $('.grill');
      for (const [index,skewer] of [...grill.children].entries()) {
        skewer.onclick=()=>{
          if (skewer.classList.contains('turned')) return;
          skewer.classList.add('turned');
          skewer.setAttribute('aria-pressed','true');
          fx?fx('grill'):note(index);
          if (grill.querySelectorAll('.turned').length === 3) done('三串都烤好了。那天的河风，还记得吗？');
        };
      }
    }
  },
  4: {
    hint:'写下四月还记得的一件小事',
    content:'<form class="paper monthly letter april"><h3>四月 · 给自己留一页</h3><input aria-label="四月的回忆" maxlength="36" placeholder="那个春天，我还记得……" required autocomplete="off"><button class="send">夹进立体书</button></form>',
    bind($,art,note,done,fx){
      const field = $('input');
      try { field.value = sessionStorage.getItem('april-memory') || ''; } catch {}
      $('form').onsubmit = event => {
        event.preventDefault();
        const text = field.value.trim();
        if (!text) { field.focus(); return; }
        try { sessionStorage.setItem('april-memory',text); } catch {}
        done('「'+text+'」');
      };
    }
  },
  5: {
    hint:'选一件陶坯，再点碗架或杯架，把四件作品归位',
    content:card('景德镇 · 我的第一窑','<div class="pottery-rack">'+button('碗架 0/2','rack bowl')+button('杯架 0/2','rack cup')+'</div><div class="pottery-pieces">'+['杯','碗','杯','碗'].map((shape,i)=>'<button type="button" class="pot '+(shape==='碗'?'bowl':'cup')+'" aria-label="'+shape+(i<2?'一':'二')+'">'+shape+'</button>').join('')+'</div>'),
    bind($,art,note,done,fx){
      let selected, count=0;
      for (const piece of $('.pottery-pieces').children) {
        piece.onclick = ()=>{
          selected?.classList.remove('chosen');
          selected=piece;
          piece.classList.add('chosen');
        };
      }
      for (const rack of $('.pottery-rack').children) {
        let placed=0;
        rack.onclick = ()=>{
          if (!selected) return;
          const isBowl = rack.classList.contains('bowl');
          if (isBowl !== selected.classList.contains('bowl')) {
            $('.guide').textContent='试试放到另一边的架子上。';
            return;
          }
          placed++;count++;
          rack.textContent=(isBowl?'碗架 ':'杯架 ')+placed+'/2';
          selected.disabled=true;
          selected.classList.add('stored');
          selected=null;
          fx?fx('pot',count):note(count);
          if (count===4) done('两个碗，两个杯子，都是我亲手捏的。');
        };
      }
    }
  },
  6: {
    hint:'拨开左边和右边的叶子，看一眼雨林里的自己',
    content:card('西双版纳 · 走进热带雨林','<div class="rainforest">'+button('拨开左边','leaf left')+button('拨开右边','leaf right')+'</div>'),
    bind($,art,note,done,fx){
      const scene = $('.rainforest');
      scene.prepend(art(4));
      for (const [index,leaf] of [...scene.querySelectorAll('button')].entries()) {
        leaf.onclick=()=>{
          leaf.classList.add('parted');leaf.disabled=true;
          fx?fx('leaf'):note(index+1);
          if (scene.querySelectorAll('.parted').length===2) done('穿上傣族服饰的那一天，留在了这片雨林里。');
        };
      }
    }
  },
  9: {
    hint:'先拆信封，再把信纸展开',
    content:card('寄给第一次做产品的我','<div class="reply"><div class="reply-note">第一款产品，从零做到了上线。<br>谢谢愿意试用、也愿意告诉我感受的每个人。</div>'+button('拆开信封','reply-flap')+'</div>'),
    bind($,art,note,done,fx){
      const flap = $('.reply-flap');
      let opened=false;
      flap.onclick=()=>{
        if (!opened) {
          opened=true;
          $('.reply').classList.add('open');
          flap.textContent='展开信纸';
          fx?fx('tear'):note(0);
          return;
        }
        fx?.('page');
        $('.reply').classList.add('unfolded');
        flap.hidden=true;
        done('收到大家好评的那一刻，真的很开心。');
      };
    }
  },
  10: {
    hint:'左右拨一拨收音机，找到想听的一台',
    content:card('十月 · 给自己留点学习时间','<div class="radio"><output>白噪声</output><div>'+button('上一台','previous')+button('下一台','next')+'</div></div>'+button('听这一台','send listen')),
    bind($,art,note,done,fx){
      const stations = ['白噪声','播客','视频教程','窗边音乐'];
      let station=0;
      function tune(direction) {
        station=(station+direction+stations.length)%stations.length;
        $('output').value=stations[station];
        fx?fx('radio',station):note(station);
      }
      $('.previous').onclick=()=>tune(-1);
      $('.next').onclick=()=>tune(1);
      $('.listen').onclick=()=>done('今天，留一点时间给「'+stations[station]+'」。');
    }
  }
};
