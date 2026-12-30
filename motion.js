'use strict';
// Positions are measured in card widths. The two nearest cards meet edge
// to edge as they exchange stacking order, then tuck behind the new front.
const deckMotion = (() => {
  const limit = (v, min, max) => Math.min(max, Math.max(min, v));
  const smooth = v => v*v*(3-2*v);
  const near = a => .62*a + .079*Math.sin(Math.PI*a);
  const rear = r => .62 + .335*r - .052*r*r + .003*r*r*r;

  function project(d, viewX, viewY, still) {
    const side=Math.sign(d), a=Math.abs(d), f=Math.min(1,a), r=a-f;
    const scale=1-.36*f-.126*r+.009*r*r;
    const arc=Math.sin(f*Math.PI/2);
    const depth=1-scale;
    const x=side*(a<=1 ? near(f) : rear(r)) + (.125*depth-.023)*viewX;
    const y=(.102*depth-.015)*viewY;
    const yaw=-side*(17*arc+1.25*r)+2.35*viewX*scale;
    const tilt=-1.85*viewY*scale;
    // Independent image plane. Overscan covers the displacement on all edges.
    const panX=still ? 0 : .067*side*arc - .019*viewX*scale;
    const panY=still ? 0 : -.015*viewY*scale;
    const zoom=1+2*Math.max(Math.abs(panX),Math.abs(panY))+(still?0:.008*arc);
    const shade=.37*smooth(f)+.098*r;
    return {x,y,yaw,tilt,scale,panX,panY,zoom,shade};
  }

  // Exponential drag with an analytic solution, independent of frame rate.
  // A fast throw can skip multiple items. A short, deliberate pull advances one.
  function release(travel,speed,step,origin,initial){
    const momentum=limit(speed*205/step,-2.5,2.5);
    let dest=Math.round(origin+travel+momentum);
    if(dest===initial && (Math.abs(travel)>.18 || Math.abs(speed)>.45 && Math.abs(travel)>.04))
      dest+=Math.sign(travel);
    return dest;
  }
  function advance(from,to,elapsed,tau){
    const left=(from-to)*Math.exp(-elapsed/tau);
    return Math.abs(left)<.00025 ? to : to+left;
  }
  // Touch starts with implicit capture on the particular button under the finger.
  // Transfer ownership only once the direction is clear. The button then emits
  // a bubbling lostpointercapture — only a loss on the owner ends this swipe.
  function bindSwipe(owner,stream,options){
    let contact=null;
    const matches=e=>contact&&e.pointerId===contact.id;
    function move(e){
      if(!matches(e))return;
      const d=contact,dx=d.x-e.clientX,dy=d.y-e.clientY;
      if(!d.active){
        if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
        if(Math.abs(dy)>=Math.abs(dx)){contact=null;return}
        d.active=true;
        try{owner.setPointerCapture(d.id)}catch{/* A window listener also follows an uncaptured drag. */}
        options.start(d);
      }
      const dt=Math.max(4,e.timeStamp-d.time);
      d.speed=d.speed*.45+limit((d.last-e.clientX)/dt,-4,4)*.55;
      d.last=e.clientX;d.time=e.timeStamp;
      options.update(d,dx);
    }
    function finish(e,cancelled){
      if(!matches(e))return;
      const d=contact;
      contact=null;
      if(!d.active)return;
      const speed=d.speed*limit(1-(e.timeStamp-d.time)/105,0,1);
      options.end(d,cancelled,speed);
    }
    owner.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||!options.accept(e))return;
      contact={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,time:e.timeStamp,
        active:false,speed:0,touch:e.pointerType==='touch'};
    });
    stream.addEventListener('pointermove',move,{passive:true});
    stream.addEventListener('pointerup',e=>finish(e,false));
    stream.addEventListener('pointercancel',e=>finish(e,true));
    owner.addEventListener('lostpointercapture',e=>{if(e.target===owner)finish(e,true)});
    stream.addEventListener('blur',()=>{if(contact)finish({pointerId:contact.id,timeStamp:contact.time},true)});
  }

  // On phones, follow a slow drag closely and absorb short bursts of momentum.
  // Finish promptly so a second gesture can interact with the new section.
  function mobileFrame(current,goal,elapsed){
    const dt=limit(elapsed,0,34);
    const next=advance(current,goal,dt,34);
    return Math.abs(next-goal)<.002?goal:limit(next,current-dt/190,current+dt/190);
  }

  // A gesture may land on the deck once. Its momentum must not start another section.
  function createStop(){
    let side=0,held=false,last=-Infinity,speed=0,direction=0;
    function reset(){side=0;held=false;last=-Infinity;speed=direction=0}
    function begin(y,edge){
      reset();
      side=y<edge-1?1:y>edge+1?-1:0;
    }
    function wheel(y,edge,delta,now){
      const size=Math.abs(delta);
      const renewed=held&&speed<16&&size>Math.max(9,speed*2.2);
      // Mouse notches have equal deltas. A new notch after landing should be usable.
      const notch=held&&size===speed&&size>=40&&now-last>45;
      if(now-last>165||direction*delta<0||notch||renewed)begin(y,edge);
      last=now;speed=size;direction=Math.sign(delta);
      if(side*delta>0&&side*(y+delta-edge)>=-1)held=true;
      return held;
    }
    // Handles touch momentum and non-cancelable wheel events after a compositor scroll.
    function crossed(y,edge){
      if(side&&side*(y-edge)>=-1)held=true;
      return held;
    }
    return {begin,reset,wheel,crossed};
  }

  // Filter the decaying tail of a trackpad fling without blocking a reversal.
  // A new physical wheel notch or a fresh acceleration may start another step.
  function wheelGate(){
    let last=-Infinity,delta=0,sum=0,consumed=false;
    function reset(){last=-Infinity;delta=sum=0;consumed=false}
    function renewed(dy,now){
      const size=Math.abs(dy),dt=now-last,prev=Math.abs(delta);
      const notch=dt>60&&size>=40&&size===prev;
      const push=dt>24&&prev<12&&size>=Math.max(10,prev*2.5);
      return dt>176||dy*delta<0||notch||push;
    }
    function isTail(dy,now){
      if(!consumed||renewed(dy,now))return false;
      last=now;delta=dy;return true;
    }
    function feed(dy,now){
      if(renewed(dy,now))reset();
      last=now;delta=dy;
      if(consumed)return 0;
      sum+=dy;
      if(Math.abs(sum)<12)return 0;
      consumed=true;
      return Math.sign(sum);
    }
    return {feed,reset,isTail};
  }
  function nextScene(y,direction,work,bio){
    if(direction>0){
      if(y<work-1)return work;
      if(y<bio-1)return bio;
    }else if(direction<0){
      if(y>bio+1)return null;
      if(y>work+1)return work;
      if(y>1)return 0;
    }
    return null;
  }
  function ease(t){return t*t*t*(10+t*(-15+6*t))}
  return {project,release,advance,createStop,bindSwipe,mobileFrame,wheelGate,nextScene,ease};
})();
