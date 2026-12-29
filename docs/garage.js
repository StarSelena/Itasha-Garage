'use strict';
const $ = id => document.getElementById(id);
const cars = {
  giulia: {
    model:'2017　Alfa Romeo Giulia', title:'月之暗面', artist:'Kimi',
    trim:'蒙特卡洛蓝　·　2.0T 280HP 豪华版', paint:'#134e96',
    zip:'Giulia-Kimi', size:179,
    views:[['duet','车门近景'], ['side','左侧全景'], ['angle','左前视角'], ['detail','人物特写'], ['other','右侧近景']]
  },
  focus: {
    model:'2021　Ford Focus', title:'千问与流风', artist:'Qwen',
    trim:'波普蓝　·　三厢 EcoBoost 180 自动 ST Line', paint:'#208aec',
    zip:'Focus-Qwen', size:54,
    views:[['side','左侧全景'],['angle','左前视角'],['detail','左侧车门'],['fuel','油箱盖'],['other','右侧全景'],['rear','后侧视角'],['passenger','右侧车门'],['mark','千问标识']]
  },
  mazda6: {
    model:'2014　Mazda6', title:'山路追风', artist:'DRACO 55',
    trim:'经典红　·　2.0L 自动经典型', paint:'#c70f2b',
    zip:'Mazda6-DRACO55', size:174,
    views:[['side','左侧全景'],['angle','左前视角'],['other','右侧全景'],['detail','白龙特写'],['silver','迎光模拟'],['fuji','富士山概念图']]
  }
};
const versions = {
  prisma:['giulia','prisma','折光','沿着 Kimi 指尖的棱镜看过去，一缕彩光在前轮上方融进了银带。'],
  perla:['giulia','perla','月白','银发顺着前门的弧度散开，发尾和拉花之间留了一小段心跳。'],
  stella:['giulia','stella','星芒','最早的 Kimi 闭着眼睛吹长笛。笛声从前门出发，化成一道银白色的弧线。'],
  compare:['giulia','prisma','折光与月白','拖动分界线，对比两幅立绘和前门的光带。下方可以切换机位。'],
  focus:['focus','qwen','千问','发梢和折扇旁的细线一路卷向前轮。左后方的油箱盖上还藏着小小的千问。'],
  mazda6:['mazda6','draco','大白龙','前门放 55 号，后门留给回眸的白龙。换到迎光模拟，看看她眼里那一点亮光。']
};
const captions = {
  'focus-fuel':'左后方的小乘客，手里也拿着一把折扇。',
  'mazda6-silver':'眼睛、耳坠和星芒上的反光位置示意。实际亮度随材料和光线变化。',
  'mazda6-fuji':'AI 辅助创作的场景概念图。其余视角可以看 Blender 模型上的贴图细节。'
};
const dimensions={
 "prisma-angle": [2160,1215],
 "prisma-side": [2160,860],
 "prisma-detail": [2160,1215],
 "prisma-duet": [2560,933],
 "prisma-other": [2160,710],
 "perla-angle": [2160,1215],
 "perla-side": [2160,860],
 "perla-detail": [2160,1215],
 "perla-duet": [2560,933],
 "perla-other": [2160,710],
 "stella-angle": [2160,1215],
 "stella-side": [2160,860],
 "stella-detail": [2160,1215],
 "stella-duet": [2560,933],
 "stella-other": [2160,710],
 "qwen-angle": [2160,1202],
 "qwen-rear": [2160,1214],
 "qwen-detail": [2160,842],
 "qwen-fuel": [1480,1094],
 "qwen-passenger": [2160,842],
 "qwen-side": [2160,868],
 "qwen-other": [2160,868],
 "qwen-mark": [1680,1074],
 "draco-angle": [2160,981],
 "draco-side": [2160,875],
 "draco-other": [2160,875],
 "draco-detail": [2160,1404],
 "draco-silver": [2160,1090],
 "draco-fuji": [1672,941]
};
const file = (prefix,id,folder='') => 'img/'+folder+prefix+'-'+id+'.webp';
const mobile = matchMedia('(max-width: 800px)');
const pad = n => String(n).padStart(2,'0');
function current(el,on,value='true'){
  if(on) el.setAttribute('aria-current',value);
  else el.removeAttribute('aria-current');
}
function show(el,src,alt){
  if(el.getAttribute('src')!==src)el.src=src;
  el.alt=alt;
}
let section, view=0, art;
function refresh(){
  const [key,id] = location.hash.substring(1).split('/');
  const next = Object.hasOwn(versions,key) ? key : 'prisma';
  const [group,prefix,edition,note] = versions[next];
  const car = cars[group];
  const changed = section!==next;
  section=next;
  art=car;
  view=Math.max(0,car.views.findIndex(v=>v[0]===id));
  const [angle,label]=car.views[view];
  const comparing=next==='compare';
  const isKimi=group==='giulia';
  document.title=edition+' · '+car.model.slice(5)+' | Itasha Garage';
  $('title').textContent=car.title;
  $('name').textContent=car.artist;
  $('model').textContent=car.model.toUpperCase();
  $('car').textContent=car.model.slice(5);
  $('trim').textContent=car.trim;
  $('paint').style.background='linear-gradient(150deg,#adc9ec,'+car.paint+' 45%,#0d1120)';
  $('variants').hidden=!isKimi;
  $('overlay').hidden=!comparing;
  $('large').hidden=comparing;
  $('space').hidden=!isKimi;
  $('space').href='giulia/#'+prefix;
  $('size').textContent=car.size+' MB';
  $('download').href='https://github.com/StarSelena/Itasha-Garage/releases/download/v1.0.0/'+car.zip+'.zip';
  document.querySelectorAll('[data-car]').forEach(el=>current(el,group===el.dataset.car,'page'));
  document.querySelectorAll('[data-ver]').forEach(el=>{
    current(el,next===el.dataset.ver);
    el.href='#'+el.dataset.ver+(isKimi&&view?'/'+angle:'');
  });
  const folder = mobile.matches || navigator.connection?.saveData ? 'm/' : '';
  const [w,h]=dimensions[prefix+'-'+angle];
  $('main').style.aspectRatio=w+'/'+h;
  show($('main'),file(prefix,angle,folder),car.model+' · '+(comparing?'折光':edition)+' · '+label);
  if(comparing)show($('second'),file('perla',angle,folder),'Giulia · 月白 · '+label);
  $('large').href=file(prefix,angle);
  $('caption').textContent=edition+'　/　'+label;
  $('story').textContent=captions[next+'-'+angle]||note;
  $('count').textContent=pad(view+1)+' / '+pad(car.views.length);
  const rail=$('rail');
  if(changed){
    rail.style.setProperty('--views',car.views.length);
    rail.style.setProperty('--compact',car.views.length===8?4:3);
    rail.replaceChildren(...car.views.map(([key,title],idx)=>{
      const button=document.createElement('button');
      const img=document.createElement('img');
      img.src=file(prefix,key,'s/');
      img.alt='';
      button.append(img,document.createTextNode(title));
      button.addEventListener('click',()=>go(idx));
      return button;
    }));
  }
  [...rail.children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===view)));
}
function go(index){
  const n=(index+art.views.length)%art.views.length;
  history.replaceState(null,'','#'+section+(n?'/'+art.views[n][0]:''));
  refresh();
}
$('split').addEventListener('input',()=>{
  $('stage').style.setProperty('--split',$('split').value+'%');
  $('split').setAttribute('aria-valuetext','折光 '+$('split').value+'%，月白 '+(100-$('split').value)+'%');
});
$('prev').onclick=()=>go(view-1);
$('next').onclick=()=>go(view+1);
window.addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowLeft')go(view-1);
  if(e.key==='ArrowRight')go(view+1);
});
let touch;
$('stage').addEventListener('touchstart',e=>{
  touch=section!=='compare'&&e.touches.length===1?e.touches[0]:null;
},{passive:true});
$('stage').addEventListener('touchend',e=>{
  if(!touch||e.touches.length)return;
  const dx=e.changedTouches[0].clientX-touch.clientX;
  const dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>48&&Math.abs(dx)>2*Math.abs(dy))go(view+(dx>0?-1:1));
  touch=null;
},{passive:true});
let timer;
$('share').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(location.href);
    $('toast').textContent='已复制当前视角的链接';
    clearTimeout(timer);
    timer=setTimeout(()=>$('toast').textContent='',2400);
  }catch{window.prompt('复制当前视角的链接',location.href)}
};
mobile.addEventListener('change',refresh);
window.addEventListener('hashchange',refresh);
refresh();
