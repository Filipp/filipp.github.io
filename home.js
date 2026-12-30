'use strict';
(()=>{
  const home=$('home'),portal=$('portal'),sky=$('sky'),names=$('name'),reel=$('montage');
  const slab=portal.querySelector('.slab');
  const mobile=matchMedia('(max-width:760px), (pointer:coarse)');
  let lastGeometry='';
  const footer=stage.querySelector('footer'),heading=$('currentTitle'),showcase=$('showcase');
  const primary=[home],secondary=[$('announce'),footer,heading,showcase];
  const property=(name,value)=>stage.style.setProperty('--'+name,value);
  const localize=[...document.querySelectorAll('[data-en]')].map(el=>[el,el.textContent]);
  reel.poster=url('media/intro.webp');
  reel.muted=true;
  let playIntro=!saveData&&!reduced.matches,failed=false,art,axis,distance,width,height,raf=0,dirty=true;
  let logical=0,auto=null,scrollTimer=0,touching=false,focusNext=false;
  let clock=0,last=0,drawn=-1000;
  let field=makeField($('field'));
  const brush=makeWaveBrush();
  function disturb(e){
    if(scene.reading||!e.isPrimary||reduced.matches||scene.p!==0||viewer.open||dialog.open)return;
    brush.move(e.clientX,e.clientY,performance.now());
    start();
  }
  document.addEventListener('pointermove',disturb,{passive:true});
  document.addEventListener('pointerdown',disturb,{passive:true});
  root.addEventListener('pointerleave',brush.leave);
  document.addEventListener('pointercancel',brush.leave);
  document.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')brush.leave()});
  window.addEventListener('blur',brush.leave);
  function playLabel(){
    const active=playIntro&&!failed;
    const label=active?t('Приостановить заставку','Pause preview'):t('Включить заставку','Play preview');
    const control=$('motionToggle');
    setLabel(control,label);control.title=label;
    control.innerHTML=icon(active?'pause':'play');control.hidden=failed;
  }
  scene.language=()=>{
    for(const [el,ru] of localize)el.textContent=t(ru,el.dataset.en);
    setLabel($('homeNav'),t('Навигация','Navigation'));
    setLabel($('viewerClose'),t('Закрыть','Close'));
    setLabel($('viewerPrev'),t('Предыдущее изображение','Previous image'));
    setLabel($('viewerNext'),t('Следующее изображение','Next image'));
    setLabel($('viewer'),t('Галерея','Gallery'));
    const reach=document.querySelector('.reach');
    reach.title=t('Написать в Telegram','Message on Telegram');
    setLabel(reach,reach.title);
    playLabel();
  };
  scene.language();
  // Wait for routing before requesting the intro on a direct project or résumé link.
  let pageReady=false;
  document.addEventListener('DOMContentLoaded',()=>{pageReady=true;media()},{once:true});
  function media(){
    if(!pageReady)return;
    if(!scene.reading&&playIntro&&!failed&&(mobile.matches?scene.p===0:scene.p<.70)&&!document.hidden&&!viewer.open&&!dialog.open){
      if(!reel.hasAttribute('src'))reel.src=url(matchMedia('(max-width: 760px), (pointer: coarse)').matches?'media/intro-mobile.mp4':'media/intro.mp4');
      if(reel.paused)reel.play().catch(e=>{
        if(e.name!=='AbortError'){playIntro=false;playLabel()}
      });
    }else reel.pause();
    playback();
  }
  $('motionToggle').onclick=()=>{playIntro=!playIntro;playLabel();media();refresh()};
  reel.addEventListener('error',()=>{failed=true;playLabel()});
  document.addEventListener('visibilitychange',()=>{last=0;brush.reset();media();refresh()});
  reduced.addEventListener('change',()=>{brush.reset();playIntro=!saveData&&!reduced.matches;playLabel();media();refresh()});

  $('field').addEventListener('webglcontextlost',e=>e.preventDefault());
  $('field').addEventListener('webglcontextrestored',()=>{brush.reset();field=makeField($('field'));field.size();refresh()});

  function updateView(p){
    const view=p===0?'home':p===1?'work':'moving';
    if(view===root.dataset.view)return;
    if(view==='work')brush.reset();
    root.dataset.view=view;
    for(const el of primary)el.inert=view!=='home';
    for(const el of secondary)el.inert=view!=='work';
    if(view!=='moving'&&focusNext){
      (view==='home'?names:heading).focus({preventScroll:true});focusNext=false;
    }
  }
  // A soft edge of small dots moves through the original shot, revealing the live project underneath.
  const dots=$('dots');
  function dissolve(p){
    // Avoid rebuilding a path with hundreds of arcs per frame on a phone.
    if(mobile.matches){
      slab.style.clipPath='none';
      slab.style.opacity=String(1-smoothRange(.39,.80,p));
      return;
    }
    if(p<=0||p>=1){
      slab.style.clipPath='none';
      slab.style.opacity=p===1?'0':'1';
      return;
    }
    const n=40,row=1/n,edge=1.27-p*1.54;
    const full=clamp(edge-.26,0,1);
    let path=full?'M0 0H1V'+full+'H0Z':'';
    for(let j=Math.max(0,Math.floor(full*n)-1);j<Math.min(n,Math.ceil((edge+.25)*n));j++){
      const y=(j+.5)/n;
      for(let i=0;i<n;i++){
        const x=(i+.5)/n,curve=.046*Math.sin(7*x+p*3.5)+.018*Math.cos(14*x-p*5);
        const r=.73*row*smoothRange(-.16,.19,edge-y+curve);
        if(r<.0004)continue;
        const rad=r.toFixed(5),dia=(2*r).toFixed(5);
        path+='M'+(x-r).toFixed(5)+' '+y.toFixed(5)+'a'+rad+' '+rad+' 0 1 1 '+dia+' 0a'+rad+' '+rad+' 0 1 1 -'+dia+' 0Z';
      }
    }
    dots.setAttribute('d',path);
    slab.style.opacity='1';
    slab.style.clipPath='url(#pulse)';
  }
  function render(p){
    const previous=scene.p;
    scene.p=p;
    updateView(p);
    const fade=1-smoothRange(.035,.37,p),reveal=smoothRange(.65,.97,p);
    const fly=smoothRange(.04,.75,p),swell=mobile.matches?0:Math.sin(Math.PI*fly);
    const w=art+(width-art)*fly+width*.075*swell;
    const h=art+(height-art)*fly+height*.075*swell;
    const lift=axis*fly;
    scene.sx=w/width;scene.sy=h/height;scene.dy=lift-axis;
    if(mobile.matches){
      // Keep video layout constant throughout the handoff to the card.
      portal.style.transform=`translate3d(-50%,calc(-50% + ${lift}px),0) scale(${w/art},${h/art})`;
      reel.style.transform=`scale(${Math.max(w,h)/w},${Math.max(w,h)/h})`;
    }else{
      property('displayW',w+'px');property('displayH',h+'px');property('screenY',lift+'px');
    }
    $('mast').style.setProperty('--fade',fade);
    property('fade',fade);property('arrive',reveal);property('start',smoothRange(.394,.44,p));
    property('room',.91+.09*smoothRange(.16,.91,p));
    sky.style.opacity=1-smoothRange(.34,mobile.matches ? .65 : .87,p);
    room.style.scale=String(1+.045*(1-smoothRange(.04,.92,p)));
    dissolve(mobile.matches?p:clamp((p-.41)/.31,0,1));
    const split=smoothRange(.01,.49,p);
    names.style.opacity=1-smoothRange(.1,.45,p);
    names.firstElementChild.style.transform='translate3d('+(-split*53)+'vw,'+split*14+'vh,0) rotate('+(-split*7)+'deg)';
    names.lastElementChild.style.transform='translate3d('+split*53+'vw,'+split*14+'vh,0) rotate('+split*7+'deg)';
    names.nextElementSibling.style.opacity=fade;
    names.nextElementSibling.style.transform='translateY('+split*85+'px)';
    if(p===1||p===0||(mobile.matches ? previous===0||previous===1 :
      (p>=.43)!==(previous>=.43)||(p>=.70)!==(previous>=.70)))media();
    hint.classList.remove('visible');
    paint();
  }
  function effects(now){
    const p=scene.p;
    const x=reduced.matches?0:camera.x,y=reduced.matches?0:camera.y;
    const time=reduced.matches?0:clock;
    const view=1-smoothRange(.06,.41,p);
    const arc=Math.sin(Math.PI*smoothRange(.01,.406,p));
    portal.style.setProperty('--ry',((x*7+Math.sin(time*.58)*2.1)*view-arc*12)+'deg');
    portal.style.setProperty('--rx',((-y*6+Math.sin(time*.7)*1.6)*view+arc*4)+'deg');
    portal.style.translate=(-x*8*view)+'px '+((-y*6+Math.sin(time*.91)*3)*view)+'px';
    if((mobile.matches ? p===0 : p<.88)&&(dirty||now-drawn>=30||(!mobile.matches&&(brush.active||p!==logical)))){
      const frame=brush.step(now,innerWidth,innerHeight);
      field.draw(time,p,x,y,root.dataset.theme==='dark',frame);
      if(frame)brush.advance();
      drawn=now;
    }
  }
  function loop(now){
    raf=0;
    if(scene.reading)return;
    const elapsed=last?Math.min(70,Math.max(0,now-last)):16;
    last=now;
    if(playIntro&&!reduced.matches&&!viewer.open)clock+=elapsed*.001;
    if(auto){
      const f=clamp((now-auto.time)/auto.duration,0,1);
      const y=f===1?auto.end:auto.start+(auto.end-auto.start)*deckMotion.ease(f);
      if(f===1)auto=null;
      scrollTo(0,Math.round(y));
      positionAt(y,true);
    }
    const p=reduced.matches?(logical<.5?0:1):deckMotion.advance(scene.p,logical,elapsed,77);
    const limit=elapsed*(scene.p>.36&&scene.p<.74?.00122:.00184);
    const next=reduced.matches?p:mobile.matches?deckMotion.mobileFrame(scene.p,logical,elapsed):
      Math.abs(p-logical)<.0015?logical:clamp(p,scene.p-limit,scene.p+limit);
    if(dirty||next!==scene.p)render(next);
    if(next<1)effects(now);
    dirty=false;
    if(auto||(!reduced.matches&&next!==logical)||((mobile.matches?next===0:next<1)&&!reduced.matches&&(playIntro||brush.active)&&!viewer.open))start();
  }
  function start(){
    if(!scene.reading&&!raf&&!document.hidden)raf=requestAnimationFrame(loop);
  }
  function refresh(){dirty=true;start()}
  scene.refresh=refresh;
  const logoCamera=camera.onChange;
  camera.onChange=()=>{logoCamera?.();if(scene.p<1&&!playIntro){drawn=-1000;start()}};

  // Three stops share real page positions. Beyond the introduction to the
  // artist, reading (including the entire résumé) uses normal document scroll.
  const gate=deckMotion.wheelGate(),stop=deckMotion.createStop();
  let bio=0,edge=0,origin=0,releaseTimer=0,sectionTarget=null;
  let lastExit=-1,fromTouch=false,heard=false;
  reduced.addEventListener('change',()=>{lastExit=-1;departure(scrollY)});
  function geometry(){
    if(scene.reading)return;
    const top=scene.sectionTop?.('about');
    bio=Number.isFinite(top)?Math.max(distance+1,top):distance+stage.offsetHeight;
  }
  scene.geometry=geometry;
  function departure(y){
    const gap=Math.max(1,bio-distance);
    const v=clamp((y-distance)/gap,0,1);
    if(lastExit===v)return;
    const resetStyles=lastExit===-1;
    lastExit=v;
    // On touch screens let the sticky stage leave with the document. A
    // JS counter-translation runs behind asynchronous compositor scrolling.
    if(mobile.matches&&!resetStyles)return;
    if(v===0||reduced.matches||mobile.matches){
      stage.style.removeProperty('transform');
      stage.style.removeProperty('opacity');
      stage.style.removeProperty('--deck-ui');
      return;
    }
    const f=smoothRange(0,1,v);
    property('deck-ui',1-smoothRange(0,.15,v));
    stage.style.transform='translate3d(0,'+Math.round(gap*v*(1-.23*f))+'px,0) perspective(1350px) rotateX('+(-6*f)+'deg) scale('+(1-.16*f)+')';
    stage.style.opacity=String(1-smoothRange(.08,.98,v));
  }
  function positionAt(y,immediate=false){
    const past=y>distance+2;
    if(scene.past!==past){
      scene.past=past;root.classList.toggle('past',past);playback();
    }
    departure(y);
    const value=y<=1?0:y>=distance-1?1:y/distance;
    if(value!==logical){
      logical=value;start();
    }
    if(immediate&&scene.p!==value)render(reduced.matches?Math.round(value):value);
  }
  let braking=false;
  function releaseBrake(){
    if(!braking)return;
    root.style.removeProperty('overflow-y');
    braking=false;
  }
  function resetGesture(){
    releaseBrake();
    clearTimeout(releaseTimer);clearTimeout(scrollTimer);
    stop.reset();gate.reset();sectionTarget=null;fromTouch=false;heard=false;
  }
  function quietAfterInput(){
    clearTimeout(releaseTimer);
    if(!touching)releaseTimer=setTimeout(()=>{releaseBrake();stop.reset();fromTouch=false;heard=false},210);
  }
  function cancelFlight(){
    if(!auto)return;
    auto=null;focusNext=false;
    positionAt(scrollY);
  }
  function flyTo(end,focus=false){
    releaseBrake();
    clearTimeout(scrollTimer);clearTimeout(releaseTimer);
    stop.reset();sectionTarget=null;fromTouch=false;
    focusNext=focus;
    const startY=scrollY,span=Math.abs(end-startY);
    const part=Math.min(1,span/Math.max(1,Math.max(end,startY)>distance?bio-distance:distance));
    const duration=mobile.matches?160+part*360:240+part*610;
    if(!heard&&span>14)sound.sweep(Math.sign(end-startY),.55+.45*part,reduced.matches?360:duration);
    heard=false;
    if(reduced.matches||span<2){
      auto=null;scrollTo(0,end);positionAt(end,true);refresh();return;
    }
    if(startY<distance&&end>=distance)for(const card of live.values()){
      const cover=card.querySelector('img');
      if(!cover.hasAttribute('src'))cover.src=entries.find(p=>p.id===card.dataset.id).cover;
    }
    if(nativeStops){
      auto=null;sectionTarget=end;
      scrollTo({top:end,behavior:'smooth'});
      return;
    }
    auto={start:startY,end,time:performance.now(),duration};
    start();
  }
  function glide(end,focus=false){flyTo(end*distance,focus)}
  function verticalWheel(e){
    if(scene.reading||viewer.open||dialog.open||dragging||e.ctrlKey||e.metaKey||e.shiftKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY)*1.5)return;
    releaseBrake();sectionTarget=null;
    verticalUntil=e.timeStamp+155;
    wheelSum=0;coasting=false;
    const dy=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1);
    const direction=Math.sign(dy),y=scrollY;
    if(!bio)geometry();
    // Never consume native scrolling in articles or in the résumé. A fling
    // coming from below may stop at the gallery, but never changes its item.
    if(!auto&&y>=bio-1&&y<=bio+1&&dy>0&&!reduced.matches){
      // A long fling should finish at About before the next gesture reads the CV.
      if(gate.isTail(dy,e.timeStamp)){
        if(e.cancelable)e.preventDefault();
        return;
      }
    }
    if(!auto&&(reduced.matches||y>bio+1||y>=bio-1&&dy>0||y<=1&&dy<0)){
      if(!fromTouch)origin=y;
      gate.reset();edge=distance;quietAfterInput();
      if(stop.wheel(y,edge,dy,e.timeStamp)){
        if(e.cancelable)e.preventDefault();
        gate.feed(dy,e.timeStamp);land();
      }
      return;
    }
    if(e.cancelable)e.preventDefault();
    if(auto&&Math.sign(auto.end-auto.start)===direction){
      gate.feed(dy,e.timeStamp);
      return;
    }
    if(auto&&Math.sign(auto.end-auto.start)!==direction&&Math.abs(dy)<2)return;
    const step=gate.feed(dy,e.timeStamp);
    if(!step)return;
    const dest=deckMotion.nextScene(y,step,distance,bio);
    if(dest!==null)flyTo(dest);
    else if(auto){cancelFlight();settle()}
  }
  function land(){
    if(!heard&&Math.abs(origin-edge)>2){sound.sweep(Math.sign(edge-origin),.74,400);heard=true}
    clearTimeout(scrollTimer);auto=null;focusNext=false;
    if(Math.abs(scrollY-edge)>1){
      // Cancel residual momentum once instead of fighting it on every frame.
      if(fromTouch&&!braking){root.style.overflowY='hidden';braking=true}
      scrollTo({top:edge,behavior:'instant'});
    }
    positionAt(edge);quietAfterInput();
  }
  function settle(){
    clearTimeout(scrollTimer);
    if(scene.reading||touching||auto||reduced.matches||sectionTarget!==null)return;
    const y=scrollY;
    if(y<=1||y>=bio-1||Math.abs(y-distance)<=1)return;
    scrollTimer=setTimeout(()=>{
      if(scene.reading||touching||auto||dialog.open||viewer.open)return;
      const pos=scrollY,low=pos<distance?0:distance,high=pos<distance?distance:bio;
      if(pos<=low+1||pos>=high-1)return;
      const fraction=(pos-low)/(high-low);
      const threshold=origin<=low+1 ? .09 : origin>=high-1 ? .91 : .5;
      flyTo(fraction>threshold?high:low);
    },mobile.matches?88:128);
  }
  function scrollEvent(){
    if(auto||scene.reading)return;
    const y=scrollY;
    if(fromTouch&&!heard&&origin<=bio+1&&Math.abs(y-origin)>32&&(origin<bio-1||y<origin)){
      sound.sweep(Math.sign(y-origin),.89,480);heard=true;
    }
    if(sectionTarget!==null){
      if(Math.abs(y-sectionTarget)<1)resetGesture();
    }else if((fromTouch||!nativeStops)&&stop.crossed(y,edge)){
      // A long drag can pass a CSS snap point before inertia even starts.
      land();return;
    }else if(touching||fromTouch)quietAfterInput();
    if(!touching&&!fromTouch&&sectionTarget===null){
      if(logical===0)origin=0;
      else if(logical===1&&lastExit===0)origin=distance;
      else if(lastExit===1)origin=bio;
    }
    positionAt(y);
    if(sectionTarget===null&&!useScrollEnd())settle();
  }
  // Wait for the browser's snap to end before resolving a partial drag.
  function useScrollEnd(){return nativeStops&&'onscrollend' in document}
  document.addEventListener('scrollend',()=>{
    if(useScrollEnd()&&!scene.reading&&!touching)settle();
  },{passive:true});
  window.addEventListener('scroll',scrollEvent,{passive:true});
  window.addEventListener('wheel',verticalWheel,{passive:false,capture:true});
  window.addEventListener('touchstart',e=>{
    if(scene.reading||dialog.open||viewer.open)return;
    touching=true;resetGesture();cancelFlight();
    if(!nativeStops||!bio)geometry();
    origin=scrollY;
    if(e.touches.length!==1)return;
    fromTouch=true;
    const atWork=Math.abs(origin-distance)<=1;
    // A second flick can arrive while the intro is still animating out.
    const entering=atWork&&scene.p<1;
    edge=atWork&&!entering?bio:distance;
    stop.begin(entering?0:origin,edge);
  },{passive:true});
  for(const name of ['touchend','touchcancel'])window.addEventListener(name,e=>{
    if(!touching||e.touches.length)return;
    touching=false;quietAfterInput();
    if(!useScrollEnd())settle();
  },{passive:true});
  window.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')resetGesture()},{passive:true});
  window.addEventListener('keydown',e=>{
    if(scene.reading||dialog.open||viewer.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(!e.repeat)resetGesture();
    if(e.key===' '&&e.target.closest('button,a'))return;
    if(scene.past&&(e.key==='PageUp'||e.key==='ArrowUp'||(e.key===' '&&e.shiftKey))){
      if(scrollY<=bio+1&&!reduced.matches){
        e.preventDefault();e.stopImmediatePropagation();
        if(!e.repeat)flyTo(distance,true);
        return;
      }
      edge=distance;stop.begin(scrollY,edge);quietAfterInput();
    }
  },true);
  scene.toSection=top=>{
    resetGesture();geometry();
    if(top<=bio+1&&scrollY<=bio+1){flyTo(top);return}
    if(Math.abs(top-scrollY)>32)sound.sweep(Math.sign(top-scrollY),.8);
    sectionTarget=top;auto=null;focusNext=false;
    scrollTo({top,behavior:reduced.matches?'instant':'smooth'});
  };
  scene.toWork=focus=>{
    resetGesture();
    if(scrollY>distance+1)scene.toSection(distance);
    else glide(1,focus);
  };
  scene.suspend=()=>{
    resetGesture();touching=false;
    auto=null;clearTimeout(scrollTimer);cancelAnimationFrame(raf);raf=0;last=0;
    brush.reset();media();hint.classList.remove('visible');
  };
  scene.restore=(place,top)=>{
    resetGesture();
    clearTimeout(scrollTimer);auto=null;focusNext=false;
    // The hidden journey uses a collapsed layout while reading a project.
    distance=Math.max(1,$('journey').offsetHeight-stage.offsetHeight);
    logical=place==='home'?0:1;
    const dest=top??(logical*distance);
    geometry();lastExit=-1;departure(dest);
    scene.past=dest>distance+2;
    root.classList.toggle('past',scene.past);
    scrollTo(0,dest);render(logical);media();refresh();
  };
  scene.workTop=()=>distance;
  scene.syncMedia=media;
  document.addEventListener('keydown',e=>{
    if(scene.reading||scene.past||dialog.open||viewer.open||e.altKey||e.ctrlKey||e.metaKey||dragging)return;
    if(e.key===' '&&(e.shiftKey||e.target.closest('button,a')))return;
    if(logical===1&&['ArrowDown','PageDown',' '].includes(e.key)){
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat&&!auto)scene.toSection(scene.sectionTop('about'));
    }else if(['ArrowDown','PageDown',' ','End'].includes(e.key)&&logical<1){
      e.preventDefault();e.stopImmediatePropagation();if(auto?.end!==distance)glide(1,true);
    }else if(['ArrowUp','PageUp','Escape','Home'].includes(e.key)&&(scene.p>0||auto)){
      e.preventDefault();e.stopImmediatePropagation();if(auto?.end!==0)glide(0,true);
    }
  },true);
  let nativeStops=false;
  function measure(){
    const dimensions=[stage.clientWidth,stage.clientHeight,devicePixelRatio].join('/');
    if(mobile.matches&&dimensions===lastGeometry)return;
    lastGeometry=dimensions;
    nativeStops=mobile.matches&&CSS.supports('scroll-snap-stop:always')&&getComputedStyle($('journey'),'::after').scrollSnapStop==='always';
    if(!touching)resetGesture();
    const oldDistance=distance;
    const atBio=lastExit===1&&Math.abs(scrollY-bio)<2;
    const atGallery=!scene.past&&logical===1&&scene.p===1;
    portal.style.removeProperty('transform');reel.style.removeProperty('transform');
    for(const prop of ['displayW','displayH','screenY'])stage.style.removeProperty('--'+prop);
    art=portal.offsetWidth;
    width=parseFloat(getComputedStyle(belt.firstElementChild).width);
    height=showcase.offsetHeight;
    axis=stage.clientHeight/2-portal.offsetTop;
    distance=Math.max(1,$('journey').offsetHeight-stage.offsetHeight);
    brush.reset();field.size();
    if(scene.reading)return;
    const landing=auto?.end;
    if(auto){auto=null;focusNext=false}
    if(atGallery||landing!==undefined&&landing===oldDistance)scrollTo(0,distance);
    else if(landing===0)scrollTo(0,0);
    geometry();
    if(atBio||landing!==undefined&&landing>oldDistance)scrollTo(0,bio);
    lastExit=-1;positionAt(scrollY,true);refresh();
  }
  window.addEventListener('resize',measure);
  document.addEventListener('DOMContentLoaded',geometry,{once:true});
  document.fonts.ready.then(geometry);
  history.scrollRestoration='manual';
  measure();render(reduced.matches?Math.round(logical):logical);effects(0);start();
})();
