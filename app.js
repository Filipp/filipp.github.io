'use strict';
const $ = id => document.getElementById(id);
const root = document.documentElement;
const belt = $('belt'), dialog = $('chooser'), tiles = $('tiles'), query = $('query');
const saveData = !!navigator.connection?.saveData;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const fmt = index => String(index + 1).padStart(2, '0');
const mod = (x, n) => ((x % n) + n) % n;
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const siteBase = new URL('.',document.currentScript.src||location.href);
const local = location.protocol==='file:'||!!window.localMedia;
const files={"media/epoks.webp":"assets/media/epoks-image-01.webp","media/foton.mp4":"assets/media/foton/foton-assembly.mp4","media/foton.webp":"assets/media/foton/foton-assembly.webp","media/music-motion.mp4":"assets/media/music-motion-video-06.mp4","media/music-motion.webp":"assets/media/music-motion-image-02.webp","media/neter.webp":"assets/media/neter-image-03.webp","media/portrait.webp":"assets/filipp-asanov-portrait.webp","media/rmk-vr.mp4":"assets/media/rmk-vr-video-03.mp4","media/rmk-vr.webp":"assets/media/rmk-vr-image-01.webp","media/watches.mp4":"assets/media/watches-video-03.mp4","media/watches.webp":"assets/media/watches-video-03-poster.webp","media/cases/epoks-image-02.webp":"assets/media/epoks-image-02.webp","media/cases/epoks-image-03.webp":"assets/media/epoks-image-03.webp","media/cases/epoks-image-04.webp":"assets/media/epoks-image-04.webp","media/cases/epoks-image-05.webp":"assets/media/epoks-image-05.webp","media/cases/epoks-image-06.webp":"assets/media/epoks-image-06.webp","media/cases/epoks-image-07.webp":"assets/media/epoks-image-07.webp","media/cases/epoks-image-08.webp":"assets/media/epoks-image-08.webp","media/cases/epoks-image-09.webp":"assets/media/epoks-image-09.webp","media/cases/epoks-image-10.webp":"assets/media/epoks-image-10.webp","media/cases/epoks-image-11.webp":"assets/media/epoks-image-11.webp","media/cases/epoks-image-12.webp":"assets/media/epoks-image-12.webp","media/cases/music-motion-image-01.webp":"assets/media/music-motion-image-01.webp","media/cases/music-motion-image-03.webp":"assets/media/music-motion-image-03.webp","media/cases/music-motion-image-04.webp":"assets/media/music-motion-image-04.webp","media/cases/music-motion-image-05.webp":"assets/media/music-motion-image-05.webp","media/cases/music-motion-image-06.webp":"assets/media/music-motion-image-06.webp","media/cases/music-motion-image-07.webp":"assets/media/music-motion-image-07.webp","media/cases/music-motion-image-08.webp":"assets/media/music-motion-image-08.webp","media/cases/music-motion-image-09.webp":"assets/media/music-motion-image-09.webp","media/cases/music-motion-image-10.webp":"assets/media/music-motion-image-10.webp","media/cases/music-motion-image-11.webp":"assets/media/music-motion-image-11.webp","media/cases/music-motion-image-12.webp":"assets/media/music-motion-image-12.webp","media/cases/music-motion-video-01-poster.webp":"assets/media/music-motion-video-01-poster.webp","media/cases/music-motion-video-01.mp4":"assets/media/music-motion-video-01.mp4","media/cases/music-motion-video-02-poster.webp":"assets/media/music-motion-video-02-poster.webp","media/cases/music-motion-video-02.mp4":"assets/media/music-motion-video-02.mp4","media/cases/music-motion-video-03-poster.webp":"assets/media/music-motion-video-03-poster.webp","media/cases/music-motion-video-03.mp4":"assets/media/music-motion-video-03.mp4","media/cases/music-motion-video-04.mp4":"assets/media/music-motion-video-04.mp4","media/cases/music-motion-video-05-poster.webp":"assets/media/music-motion-video-05-poster.webp","media/cases/music-motion-video-05.mp4":"assets/media/music-motion-video-05.mp4","media/cases/neter-image-01.webp":"assets/media/neter-image-01.webp","media/cases/neter-image-02.webp":"assets/media/neter-image-02.webp","media/cases/neter-image-04.webp":"assets/media/neter-image-04.webp","media/cases/neter-image-05.webp":"assets/media/neter-image-05.webp","media/cases/neter-image-06.webp":"assets/media/neter-image-06.webp","media/cases/neter-image-07.webp":"assets/media/neter-image-07.webp","media/cases/neter-image-08.webp":"assets/media/neter-image-08.webp","media/cases/neter-image-09.webp":"assets/media/neter-image-09.webp","media/cases/neter-image-10.webp":"assets/media/neter-image-10.webp","media/cases/neter-image-11.webp":"assets/media/neter-image-11.webp","media/cases/neter-image-12.webp":"assets/media/neter-image-12.webp","media/cases/neter-image-13.webp":"assets/media/neter-image-13.webp","media/cases/neter-image-14.webp":"assets/media/neter-image-14.webp","media/cases/neter-image-15.webp":"assets/media/neter-image-15.webp","media/cases/neter-image-16.webp":"assets/media/neter-image-16.webp","media/cases/rmk-vr-image-02.webp":"assets/media/rmk-vr-image-02.webp","media/cases/rmk-vr-image-03.webp":"assets/media/rmk-vr-image-03.webp","media/cases/rmk-vr-image-04.webp":"assets/media/rmk-vr-image-04.webp","media/cases/rmk-vr-image-05.webp":"assets/media/rmk-vr-image-05.webp","media/cases/rmk-vr-image-06.webp":"assets/media/rmk-vr-image-06.webp","media/cases/rmk-vr-image-07.webp":"assets/media/rmk-vr-image-07.webp","media/cases/rmk-vr-image-08.webp":"assets/media/rmk-vr-image-08.webp","media/cases/rmk-vr-image-09.webp":"assets/media/rmk-vr-image-09.webp","media/cases/rmk-vr-image-10.webp":"assets/media/rmk-vr-image-10.webp","media/cases/rmk-vr-video-01-poster.webp":"assets/media/rmk-vr-video-01-poster.webp","media/cases/rmk-vr-video-01.mp4":"assets/media/rmk-vr-video-01.mp4","media/cases/rmk-vr-video-02-poster.webp":"assets/media/rmk-vr-video-02-poster.webp","media/cases/rmk-vr-video-02.mp4":"assets/media/rmk-vr-video-02.mp4","media/cases/rmk-vr-video-03-poster.webp":"assets/media/rmk-vr-video-03-poster.webp","media/cases/rmk-vr-video-04-poster.webp":"assets/media/rmk-vr-video-04-poster.webp","media/cases/rmk-vr-video-04.mp4":"assets/media/rmk-vr-video-04.mp4","media/cases/rmk-vr-video-05.mp4":"assets/media/rmk-vr-video-05.mp4","media/cases/watches-image-01.webp":"assets/media/watches-image-01.webp","media/cases/watches-image-02.webp":"assets/media/watches-image-02.webp","media/cases/watches-image-03.webp":"assets/media/watches-image-03.webp","media/cases/watches-image-04.webp":"assets/media/watches-image-04.webp","media/cases/watches-image-05.webp":"assets/media/watches-image-05.webp","media/cases/watches-image-06.webp":"assets/media/watches-image-06.webp","media/cases/watches-image-07.webp":"assets/media/watches-image-07.webp","media/cases/watches-image-08.webp":"assets/media/watches-image-08.webp","media/cases/watches-image-09.webp":"assets/media/watches-image-09.webp","media/cases/watches-video-01-poster.webp":"assets/media/watches-video-01-poster.webp","media/cases/watches-video-01.mp4":"assets/media/watches-video-01.mp4","media/cases/watches-video-02.mp4":"assets/media/watches-video-02.mp4","media/cases/foton/breakdown-poster.webp":"assets/media/foton/breakdown-poster.webp","media/cases/foton/foton-body-release.mp4":"assets/media/foton/foton-body-release.mp4","media/cases/foton/foton-body-release.webp":"assets/media/foton/foton-body-release.webp","media/cases/foton/foton-gcode-toolpath.mp4":"assets/media/foton/foton-gcode-toolpath.mp4","media/cases/foton/foton-houdini-node-network.mp4":"assets/media/foton/foton-houdini-node-network.mp4","media/cases/foton/foton-layer-by-layer.mp4":"assets/media/foton/foton-layer-by-layer.mp4","media/cases/foton/foton-print-20261210.mp4":"assets/media/foton/foton-print-20261210.mp4","media/cases/foton/foton-print-20261210.png":"assets/media/foton/foton-print-20261210.png","media/cases/foton/foton-print-preview.mp4":"assets/media/foton/foton-print-preview.mp4","media/cases/foton/foton-supports-and-infill.mp4":"assets/media/foton/foton-supports-and-infill.mp4","media/cases/foton/gcode-toolpath.webp":"assets/media/foton/gcode-toolpath.webp","media/cases/foton/houdini-node-network.webp":"assets/media/foton/houdini-node-network.webp","media/cases/foton/infill-detail.webp":"assets/media/foton/infill-detail.webp","media/cases/foton/print-preview-poster.webp":"assets/media/foton/print-preview-poster.webp","media/cases/foton/supports.webp":"assets/media/foton/supports.webp"};
const url=file=>new URL(files[file]||file,siteBase).href;
function pageURL(page){
  if(local)return '#/'+(page?'projects/'+page:'');
  const route=page?'projects/'+page+'/':'';
  return new URL(route+(lang?'?lang=en':'?lang=ru'),siteBase).href;
}
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const bg = ['#76bcb8','#000','#000','#20020a','#313338','#bbc2cb'];
const filters = [
  {names:['Все','All'], matches:()=>true},
  {names:['Анимация','Animation'],matches:p=>p.category.includes('animation')},
  {names:['FX','FX'],matches:p=>p.category.includes('fx')},
  {names:['Рендеры','Renders'],matches:p=>p.category.includes('render')}
];
const entries = projects.map((p,id)=>({...p,number:id,get cover(){return url('media/'+p.id+'.webp')}}));
const prefs=window.portfolioPrefs;
let lang=root.lang==='en'?1:0;
const t = (ru,en) => lang?en:ru;
let selectedFilter=0, list=entries.slice(), target=0, position=0, active=null;
let slotWidth=0, viewportWidth=0, radius=0, animation=0, lastFrame=0, moving=false;
let dragging=null, suppressClick=false, hintTimer;
// The same viewport carries the introduction and every project.
const stage=$('gallery'),viewer=$('viewer');
const sound=makeSound($('sound'),prefs);
const scene={reading:false,past:false,p:0,sx:1,sy:1,dy:0};
const smoothRange=(a,b,x)=>{
  const t=clamp((x-a)/(b-a),0,1);
  return t*t*(3-2*t);
};
const camera={x:0,y:0,toX:0,toY:0,onChange:null};
const room=$('room'), hint=$('dragHint');
const stride=()=>slotWidth*(viewportWidth>760 ? .59 : .8);
const live = new Map();
const selected = () => list[mod(target,list.length)];
const movie = document.createElement('video');
const mobilePreview=matchMedia('(max-width:760px), (pointer:coarse)');
movie.muted=true;
movie.loop=true;
movie.playsInline=true;
movie.disablePictureInPicture=true;
movie.setAttribute('aria-hidden','true');
let playingID='', requested=!saveData&&!reduced.matches, error=false;
const setLabel=(el,label)=>el.setAttribute('aria-label',label);
function updateLabel(){
  if(!active?.isConnected)return;
  const item=selected(), isVideo=item.film && !error;
  const action=active.querySelector('.media'),cue=active.querySelector('.cue');
  cue.hidden=!isVideo;
  action.tabIndex=0;
  setLabel(action,t('Открыть проект ','Open project ')+item.title[lang]);
  if(isVideo){
    cue.innerHTML=icon(requested?'pause':'play');
    setLabel(cue,requested?t('Пауза','Pause'):t('Воспроизвести','Play'));
  }
}
function playback(){
  const item=selected();
  if(mobilePreview.matches&&(scene.p!==1||scene.past)){
    movie.pause();
    movie.classList.remove('on');
    return;
  }
  if(scene.reading||scene.past||scene.p<.43||viewer.open||!active?.isConnected||active.dataset.id!==item.id||!item.film||error||dialog.open||document.hidden||!requested||dragging?.active){
    movie.pause();
    return;
  }
  if(playingID!==item.id){
    movie.classList.remove('on');
    playingID=item.id;
    movie.loop=!item.previewFrom;
    movie.src=url('media/'+item.id+'.mp4')+(item.previewFrom?'#t='+item.previewFrom:'');
  }
  const plane=active.querySelector('.plane');
  if(movie.parentElement!==plane)plane.prepend(movie);
  if(movie.paused)movie.play().catch(e=>{
    if(e.name==='AbortError'||playingID!==item.id)return;
    requested=false;
    updateLabel();
  });
}
movie.addEventListener('playing',()=>{
  const id=playingID;
  const reveal=()=>{
    if(!movie.paused&&id===playingID&&selected().id===id)movie.classList.add('on');
  };
  if(mobilePreview.matches&&movie.requestVideoFrameCallback)movie.requestVideoFrameCallback(reveal);
  else reveal();
});
movie.addEventListener('ended',()=>{
  const p=selected();
  if(p.id!==playingID||!p.previewFrom)return;
  movie.currentTime=p.previewFrom;
  playback();
});
movie.addEventListener('error',()=>{
  if(playingID===selected().id){error=true;movie.classList.remove('on');updateLabel()}
});
function styleFor(p){
  return '--cover:'+bg[p.number]+';'+(p.id==='foton'?'--focus:50% 52.3%;--movie:50% 52%;':'');
}
function makeCard(p,k){
  const card=document.createElement('article');
  card.className='card';card.dataset.id=p.id;card.dataset.key=k;
  card.style.cssText=styleFor(p);
  card.innerHTML='<button type="button" class="media" tabindex="-1"><span class="plane"><img alt="" draggable="false"></span><span class="shade"></span><span class="casePrompt">'+t('Смотреть проект','View project')+icon('out')+'</span></button><button type="button" class="cue" hidden></button>';
  const img=card.querySelector('img');
  img.fetchPriority='low';
  img.decoding='async';
  if(scene.p>0||(mobilePreview.matches&&!saveData)){
    img.src=p.cover;
    // The gallery is hidden on entry. Decode its first covers before the swipe.
    if(scene.p===0)img.decode?.().catch(()=>{});
  }
  setLabel(card.querySelector('button'),t('Выбрать ','Select ')+p.title[lang]);
  belt.append(card);
  return card;
}
function resetCards(){
  movie.pause();movie.remove();
  active=null;
  live.clear();belt.replaceChildren();
}
function paint(){
  // A pair always has one neighbour, including during a drag across the loop boundary.
  const lo=list.length===2?Math.floor(position)-(Number.isInteger(position)?mod(position,2):0):Math.floor(position)-radius;
  const hi=list.length===2?lo+1:Math.ceil(position)+radius;
  const vx=camera.x, vy=camera.y;
  room.style.transform='translate3d('+(vx*1.35)+'vw,'+(vy*1.15)+'vh,0)';
  room.lastElementChild.style.transform='translate3d('+(-vx*6.5)+'vw,'+(-vy*4)+'vh,0)';
  for(const [k,card] of live)if(k<lo||k>hi){card.remove();live.delete(k)}
  for(let k=lo;k<=hi;k++){
    const d=k-position, id=mod(k,list.length), p=list[id];
    let card=live.get(k);
    if(!card){card=makeCard(p,k);live.set(k,card)}
    if(scene.p>0){
      const cover=card.querySelector('img');
      if(!cover.hasAttribute('src'))cover.src=p.cover;
    }
    const distance=Math.abs(d);
    const {x,y,yaw,tilt,scale,panX,panY,zoom,shade}=deckMotion.project(d,vx,vy,reduced.matches);
    const layer=Math.min(distance,3);
    const spread=scene.p===1?1:distance<.01?smoothRange(.69,1,scene.p):smoothRange(.33+.065*layer,.86+.045*layer,scene.p);
    const reveal=distance<.01?1:spread;
    const sx=scale*(scene.sx+(.72-scene.sx)*(1-reveal));
    const sy=scale*(scene.sy+(.72-scene.sy)*(1-reveal));
    const fly=scene.dy+35*(1-reveal);
    card.style.transform='translate3d('+x*100*spread+'%,'+y*100*spread+'%,0) translateY('+fly+'px) perspective('+slotWidth*2.35+'px) scale('+sx+','+sy+') rotateY('+(yaw*spread+(1-reveal)*Math.sign(d)*35)+'deg) rotateX('+tilt*spread+'deg)';
    card.querySelector('.plane').style.transform='translate3d('+panX*100+'%,'+panY*100+'%,0) scale('+zoom+')';
    card.querySelector('.shade').style.opacity=shade;
    card.style.opacity=String(clamp((radius+.92-distance)/.87,0,1)*smoothRange(0,.68,reveal));
    card.style.pointerEvents=distance>radius+.45?'none':'';
    // Relative order only changes when a card crosses a half-step.
    card.style.zIndex=String(1000-(mobilePreview.matches?Math.floor(distance*2):Math.round(distance*100)));
    const isCurrent=k===target;
    if(card.classList.contains('active')!==isCurrent){
      card.classList.toggle('active',isCurrent);
      const button=card.querySelector('.media'),cue=card.querySelector('.cue');
      if(!isCurrent){
        button.tabIndex=-1;button.removeAttribute('aria-disabled');
        setLabel(button,t('Выбрать ','Select ')+p.title[lang]);
        cue.hidden=true;cue.replaceChildren();
      }
    }
    if(isCurrent&&active!==card){active=card;updateLabel()}
    if(card.contains(document.activeElement)&&distance>radius+.05)$('steps').children[mod(target,list.length)].focus({preventScroll:true});
    const hidden=String(distance>radius+.05);
    if(card.getAttribute('aria-hidden')!==hidden)card.setAttribute('aria-hidden',hidden);
  }
}
function size(){
  const card=belt.firstElementChild;
  if(!card)return;
  viewportWidth=belt.clientWidth;
  slotWidth=parseFloat(getComputedStyle(card).width);
  const maxSides=viewportWidth/slotWidth<1.7?1:viewportWidth/slotWidth<2.2?2:3;
  radius=list.length===1?0:Math.min(maxSides,Math.max(1,Math.floor((list.length-1)/2)));
  paint();
}
function updateUI(){
  const p=selected(),idx=mod(target,list.length);
  $('counter').textContent=fmt(idx)+' / '+fmt(list.length-1);
  setLabel($('counter'),$('counter').textContent+t(' · Выбрать проект',' · Choose project'));
  for(const [i,el] of [...$('steps').children].entries()) el.setAttribute('aria-current',String(i===idx));
  $('line').style.transform='translateX('+(100*idx)+'%)';
  $('currentTitle').textContent=p.title[lang];
  $('tags').innerHTML=p.tags[lang].map(label=>'<span>'+label+'</span>').join('');
  $('announce').textContent=(idx+1)+t(' из ',' of ')+list.length+'. '+p.title[lang];
}
function renderNav(){
  const label=selectedFilter?filters[selectedFilter].names[lang]:t('Все работы','All projects');
  $('browse').querySelector('span').textContent=label;
  $('browse').title=label;
  setLabel($('browse'),label);
  $('clearCategory').hidden=!selectedFilter;
  $('steps').innerHTML=list.map((p,i)=>'<button type="button" data-index="'+i+'" aria-label="'+fmt(p.number)+' · '+p.title[lang]+'">'+fmt(p.number)+'</button>').join('');
  $('indices').style.setProperty('--step',100/list.length+'%');
  $('filters').innerHTML=filters.map((f,i)=>'<button type="button" data-filter="'+i+'" aria-pressed="'+(i===selectedFilter)+'"><span>'+f.names[lang]+'</span></button>').join('');
  $('prev').disabled=$('next').disabled=list.length<2;
  updateUI();
}
function begin(){
  if(animation||document.hidden)return;
  lastFrame=performance.now();
  animation=requestAnimationFrame(animate);
}
// Track the visible centre on the continuous carousel, including the wrap from last to first.
let dialIndex=0;
function syncDial(instant=false){
  const delta=position-dialIndex;
  if(Math.abs(delta)<.55)return;
  const steps=Math.floor(Math.abs(delta)+.45);
  dialIndex+=Math.sign(delta)*steps;
  if(scene.p===1&&!scene.past&&!scene.reading&&!dialog.open&&!viewer.open&&list.length>1){
    sound.card(instant?1:steps);
  }
}
function animate(now){
  animation=0;
  const elapsed=Math.max(0,now-lastFrame);
  lastFrame=now;
  const wasMoving=moving;
  if(moving){
    position=deckMotion.advance(position,target,elapsed,104);
    moving=position!==target;
    if(target!==dialIndex)syncDial();
  }
  const {x,y}=camera;
  camera.x=deckMotion.advance(x,camera.toX,elapsed,135);
  camera.y=deckMotion.advance(y,camera.toY,elapsed,135);
  if(x!==camera.x||y!==camera.y)camera.onChange?.();
  paint();
  if(wasMoving&&Math.abs(position-target)<.015&&movie.paused)playback();
  if(moving||camera.toX!==camera.x||camera.toY!==camera.y)animation=requestAnimationFrame(animate);
}
function select(k){
  if(k===target)return;
  movie.pause();movie.classList.remove('on');active=null;error=false;
  target=k;updateUI();
}
function alignGallery(){
  if(!scene.reading&&!dialog.open&&scene.p===1&&scrollY!==scene.workTop())scene.restore('work');
}
function go(k,align=true){
  if(align)alignGallery();
  select(list.length<2?0:k);
  moving=!reduced.matches&&Math.abs(position-target)>.00025;
  if(!moving){
    position=target;
    syncDial(true);
    paint();playback();
  }else{
    paint();begin();
  }
}
function pick(idx){
  const jumps=mod(idx-target,list.length);
  go(target+(jumps>list.length/2?jumps-list.length:jumps));
}
function changeFilter(i,p=selected()){
  if(selectedFilter!==i&&dialog.open)sound.card();
  selectedFilter=i;list=entries.filter(filters[i].matches);
  moving=false;resetCards();
  dialIndex=target=position=Math.max(0,list.indexOf(p));error=false;
  renderNav();paint();size();playback();
}
$('filters').addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const i=+button.dataset.filter;
  if(i===selectedFilter)return;
  const keyboard=e.detail===0;
  changeFilter(i);search();
  if(keyboard)$('filters').children[i].focus({preventScroll:true});
});
$('steps').addEventListener('click',e=>{const el=e.target.closest('button');if(el)pick(+el.dataset.index)});
$('prev').onclick=()=>go(target-1);
$('next').onclick=()=>go(target+1);
function centerView(){
  hint.classList.remove('visible');
  camera.toX=camera.toY=0;
  if(reduced.matches)camera.x=camera.y=0;
  begin();
}
document.addEventListener('pointermove',e=>{
  if(scene.reading||scene.past||!e.isPrimary||e.pointerType!=='mouse'||reduced.matches||dialog.open||viewer.open)return;
  camera.toX=clamp(2*e.clientX/viewportWidth-1,-1,1);
  camera.toY=clamp(2*e.clientY/innerHeight-1,-1,1);
  begin();
  const show=!!e.target.closest('.card:not(.active)')&&!e.target.closest('.cue')&&!dragging;
  hint.classList.toggle('visible',show);
  if(show){
    hint.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0) translate(-50%,-50%)';
    clearTimeout(hintTimer);
    hintTimer=setTimeout(()=>hint.classList.remove('visible'),1450);
  }
},{passive:true});
document.documentElement.addEventListener('pointerleave',centerView);
window.addEventListener('blur',centerView);
belt.addEventListener('click',e=>{
  if(suppressClick&&e.detail!==0){suppressClick=false;e.preventDefault();return}
  const el=e.target.closest('.card');
  if(!el)return;
  const key=Number(el.dataset.key);
  if(key!==target){go(key);return}
  if(e.target.closest('.cue')){alignGallery();requested=!requested;updateLabel();playback();return}
  scene.openPage?.(selected().id);
});
deckMotion.bindSwipe(stage,window,{
  accept(e){
    suppressClick=false;
    if(scene.reading||dialog.open||viewer.open||list.length<2)return false;
    if(e.target.closest('.cue, .deckBottom, #home'))return false;
    // Allow a finger to start in the title or the whitespace around the card.
    if(e.pointerType==='mouse'&&!belt.contains(e.target))return false;
    return scene.p===1||(scene.p>.72&&Math.abs(scrollY-scene.workTop())<2);
  },
  start(d){
    if(scene.p!==1)scene.restore('work');
    dragging=d;
    d.origin=position;d.start=target;d.step=stride();
    d.single=d.touch||viewportWidth<=760;
    moving=false;movie.pause();hint.classList.remove('visible');
    belt.classList.add('dragging');
  },
  update(d,dx){
    const travel=dx/d.step;
    position=d.single?clamp(d.origin+travel,d.start-1,d.start+1):d.origin+travel;
    select(Math.round(position));
    // Free drags may cross several cards. Single-touch swipes settle on release.
    if(!d.single)syncDial();
    begin();
  },
  end(d,cancelled,speed){
    dragging=null;
    belt.classList.remove('dragging');
    suppressClick=true;
    const distance=position-d.origin;
    let dest=cancelled?Math.round(position):deckMotion.release(distance,speed,d.step,d.origin,d.start);
    if(d.single)dest=clamp(dest,d.start-1,d.start+1);
    if(cancelled)dialIndex=dest;
    else if(d.single&&dest!==d.start&&Math.abs(position-dest)<=.45)syncDial(true);
    // Keep the user's vertical position even if part of the gallery is offscreen.
    go(dest,false);
  }
});
// Vertical input always belongs to the page. Only deliberate sideways
// gestures in the gallery may change the selected project.
let verticalUntil=-Infinity;
let wheelSum=0,lastWheel=-Infinity,lastJump=-Infinity,lastSign=0,lastDelta=0,coasting=false;
function onGalleryWheel(e){
  if(e.ctrlKey||e.metaKey||e.defaultPrevented||dialog.open||viewer.open||dragging||scene.reading||scene.past)return;
  if(scene.p!==1||root.dataset.view!=='work'||list.length<2)return;
  const x=Math.abs(e.deltaX),y=Math.abs(e.deltaY);
  // A diagonal two-finger scroll can end with a sideways momentum tail.
  // Keep the entire sequence native until a short break between gestures.
  if(!e.shiftKey&&(x<=y*1.5||e.timeStamp<verticalUntil)){
    verticalUntil=e.timeStamp+155;
    wheelSum=0;coasting=false;
    return;
  }
  // Some browsers convert Shift+wheel to deltaX themselves.
  const raw=e.shiftKey&&y>x?e.deltaY:e.deltaX;
  if(!raw)return;
  const delta=raw*(e.deltaMode===1?18:e.deltaMode===2?innerWidth:1);
  if(e.cancelable)e.preventDefault();
  const gap=e.timeStamp-lastWheel,sign=Math.sign(delta);
  if(gap>145||sign!==lastSign){wheelSum=0;coasting=false}
  lastSign=sign;lastWheel=e.timeStamp;
  const speeding=Math.abs(delta)>lastDelta*1.35;
  lastDelta=Math.abs(delta);
  if(coasting){
    if(e.timeStamp-lastJump<260||(!speeding&&Math.abs(delta)<28))return;
    coasting=false;
  }
  wheelSum+=delta;
  if(Math.abs(wheelSum)>=35){
    lastJump=e.timeStamp;wheelSum=0;coasting=true;go(target+sign);
  }
}
stage.addEventListener('wheel',onGalleryWheel,{passive:false});
document.addEventListener('keydown',e=>{
  if(scene.reading||scene.past||scene.p!==1||viewer.open||dialog.open||e.altKey||e.ctrlKey||e.metaKey||dragging)return;
  const action=({ArrowLeft:()=>go(target-1),ArrowRight:()=>go(target+1),Home:()=>pick(0),End:()=>pick(list.length-1)})[e.key];
  if(!action)return;
  e.preventDefault();action();
  if($('track').offsetWidth&&$('indices').contains(document.activeElement))$('steps').children[mod(target,list.length)].focus({preventScroll:true});
});
function setLanguage(){
  root.lang=lang?'en':'ru';
  hint.querySelector('span').textContent=t('Тяни','Drag');
  document.title=t('Филипп Асанов — CG Artist · Предметная анимация и FX','Filipp Asanov — CG Artist · Product Animation & FX');
  setLabel($('showcase'),t('Избранные проекты','Selected work'));
  $('showcase').setAttribute('aria-roledescription',t('Карусель','Carousel'));
  sound.language(lang);
  scene.language?.();
  setLabel($('prev'),t('Назад','Back'));
  setLabel($('next'),t('Вперёд','Next'));
  $('chooseTitle').textContent=t('Все работы','All projects');
  setLabel($('close'),t('Закрыть','Close'));
  setLabel($('lang'),t('Язык','Language'));
  for(const button of $('lang').querySelectorAll('button'))button.setAttribute('aria-pressed',String(root.lang===button.dataset.locale));
  setLabel($('clearCategory'),t('Сбросить фильтр','Clear filter'));
  setLabel($('filters'),t('Фильтр работ','Project filters'));
  setLabel($('indices'),t('Выбор проекта','Project selection'));
  scene.translatePage?.();
  setLabel($('theme'),root.dataset.theme==='light'?t('Тёмная тема','Dark theme'):t('Светлая тема','Light theme'));
  query.placeholder=t('Проект, роль или программа','Project, role or software');
  setLabel(query,query.placeholder);
}
let changedLocale=false;
function useLanguage(next,save=false){
  if(save){changedLocale=true;prefs.remember(prefs.LANGUAGE_KEY,next)}
  if(lang===Number(next==='en'))return;
  lang=Number(next==='en');setLanguage();changeFilter(selectedFilter);
}
for(const button of $('lang').querySelectorAll('button')){
  button.onclick=()=>useLanguage(button.dataset.locale,true);
}
function useTheme(next){
  const dark=next==='dark';
  root.dataset.theme=next;
  scene.refresh?.();
  $('theme').innerHTML=icon(dark?'sun':'moon');
  document.querySelector('meta[name="theme-color"]').content=getComputedStyle(root).getPropertyValue('--paper').trim();
  setLabel($('theme'),dark?t('Светлая тема','Light theme'):t('Тёмная тема','Dark theme'));
}
$('theme').onclick=()=>{
  const next=root.dataset.theme==='dark'?'light':'dark';
  prefs.remember(prefs.THEME_KEY,next);useTheme(next);
};
prefs.scheme.addEventListener('change',()=>{if(!prefs.validTheme(prefs.stored(prefs.THEME_KEY)))useTheme(prefs.scheme.matches?'dark':'light')});
window.addEventListener('storage',e=>{
  if(e.key===prefs.LANGUAGE_KEY&&prefs.validLanguage(e.newValue)){changedLocale=true;useLanguage(e.newValue)}
  if(e.key===prefs.THEME_KEY&&prefs.validTheme(e.newValue))useTheme(e.newValue);
});
function normalizeSearch(value){
  return value.toLowerCase().replace(/ё/g,'е').replace(/3[\s-]*[дd]/g,'3d')
    .replace(/v?fx|эффект[а-я]*|effects?/g,'fx').replace(/[^a-zа-я0-9]+/g,' ').trim();
}
function search(){
  const terms=normalizeSearch(query.value).split(' ');
  tiles.replaceChildren();
  list.forEach(p=>{
    const data=portfolioContent.cases[p.id];
    const fields=[p.title,p.tags,p.category,filters.slice(1).filter(f=>f.matches(p)).map(f=>f.names),p.id,fmt(p.number),contributions[p.id],data.tools,
      data.text.map(copy=>[copy.role,copy.description])];
    const index=normalizeSearch(fields.flat(Infinity).join(' '));
    if(!terms.every(term=>index.includes(term)))return;
    const tile=document.createElement('button');
    tile.type='button';tile.style.cssText=styleFor(p);tile.dataset.id=p.id;
    tile.setAttribute('aria-current',String(p===selected()));
    tile.innerHTML='<span class="thumb"><img alt=""></span><span>'+fmt(p.number)+'. '+p.title[lang]+'</span>';
    tile.querySelector('img').src=p.cover;
    tile.onclick=()=>{
      dialog.close();
      if(list.includes(p))pick(list.indexOf(p));else changeFilter(0,p);
    };
    tiles.append(tile);
  });
  $('empty').hidden=!!tiles.childElementCount;
}
$('counter').onclick=()=>$('browse').click();
$('clearCategory').onclick=()=>{alignGallery();changeFilter(0);$('browse').focus({preventScroll:true})};
$('empty').onclick=e=>{
  const button=e.target.closest('button');
  if(!button)return;
  changeFilter(0);query.value=button.dataset.example||'';
  search();query.focus({preventScroll:true});
};
$('browse').onclick=()=>{
  alignGallery();
  centerView();movie.pause();query.value='';search();dialog.showModal();dialog.scrollTop=0;
  if(matchMedia('(pointer:fine)').matches)query.focus({preventScroll:true});else $('close').focus({preventScroll:true});
};
$('close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>{if(!moving)playback()});
query.addEventListener('input',search);
query.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&tiles.firstElementChild){e.preventDefault();tiles.firstElementChild.click()}
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(animation);animation=0;movie.pause()}
  else{begin();if(!moving)playback()}
});
window.addEventListener('resize',size);
reduced.addEventListener('change',()=>{requested=!saveData&&!reduced.matches;centerView();updateLabel();go(target)});
useTheme(root.dataset.theme);
setLanguage();changeFilter(0);
document.fonts.ready.then(size);
document.addEventListener('DOMContentLoaded',()=>{
  prefs.initial.then(next=>{if(!changedLocale)useLanguage(next)});
},{once:true});
