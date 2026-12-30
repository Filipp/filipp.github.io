'use strict';
(()=>{
  const brand=$('brand'),canvas=$('brandModel');
  const bytes=Uint8Array.from(atob(logoSource.glb),v=>v.charCodeAt(0));
  const jsonEnd=20+new DataView(bytes.buffer).getUint32(12,true);
  const model=JSON.parse(new TextDecoder().decode(bytes.subarray(20,jsonEnd)));
  const binary=bytes.subarray(jsonEnd+8);
  const pieces=model.nodes.map(node=>{
    const primitive=model.meshes[node.mesh].primitives[0];
    const [path,hex]=logoSource.curves[node.name];
    const [family,id]=node.name.split('_'),i=Number(id)-1;
    const type=family==='Type',left=family==='Iris';
    const position=node.translation,[x,y]=position;
    // Alternate the letters in height and fan the two end marks out from their own centres.
    const shift=type
      ? [x*.24,(i%2?1:-1)*.075,.066*Math.cos(i*1.6)]
      : [(left?-.165:.165)+(x-(left?-.55:.54))*.98,y*1.12+.011*Math.sin(i*2),.083*Math.sin(i*2.7)];
    const color=hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255);
    return {primitive,position,shift,color,type,path:new Path2D(path),index:i,phase:(x+.61)/1.22};
  });
  const graphite=Array(3).fill(61/255);
  // Column-major rotation. Yaw turns the word around its vertical axis.
  function rotate(yaw,pitch){
    const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch);
    return [c,0,-s,s*b,a,c*b,s*a,-b,c*a];
  }
  const mul=(r,p)=>[0,1,2].map(i=>r[i]*p[0]+r[i+3]*p[1]+r[i+6]*p[2]);
  function transform(part,rotation,amount,mx,my){
    const local=rotate(amount*(.45*Math.sin(part.index*1.58+.64)+.28*mx),
                       amount*(.38*Math.cos(part.index*2.2)-.24*my));
    const axes=[0,3,6].flatMap(i=>mul(rotation,local.slice(i,i+3)));
    const center=mul(rotation,part.position.map((p,i)=>p+amount*part.shift[i]));
    // The front pieces travel farther than the back ones. Use the same centres for WebGL and SVG.
    const travel=amount*(.044+.45*part.shift[2]);
    center[0]+=mx*travel;
    center[1]+=my*travel*.51;
    return {part,axes,center};
  }

  function renderer(gl){
    const program=gl.createProgram();
    function compile(type,src){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    compile(gl.VERTEX_SHADER,`
      attribute vec3 point, normal;
      uniform mat3 axes;
      uniform vec3 center;
      uniform vec4 projection;
      varying vec3 vNormal, vPoint;
      varying float front;
      void main(){
        vec3 p=axes*point+center;
        float w=1.0-p.z*.335;
        gl_Position=vec4(p.xy*projection.xy+projection.zw*w, -p.z*.65, w);
        vNormal=axes*normal;
        front=abs(normal.z);
        vPoint=p;
      }`);
    compile(gl.FRAGMENT_SHADER,`
      precision highp float;
      varying vec3 vNormal, vPoint;
      varying float front;
      uniform vec3 tint;
      uniform vec2 light;
      uniform float darkInk;
      void main(){
        vec3 n=normalize(vNormal);
        vec3 eye=normalize(vec3(0.,0.,2.985)-vPoint);
        vec3 ray=reflect(-eye,n);
        vec3 key=normalize(vec3(-.44+light.x*.44,.65+light.y*.26,.91));
        float lit=max(dot(n,key),0.);
        float top=max(n.y,0.);
        float side=max(-n.x,0.);
        float facing=max(dot(n,eye),0.);
        float rim=pow(1.-facing,3.);
        float strip=ray.x+.42*ray.y-light.x*.58+.40-vPoint.y*1.5;
        float broad=exp(-strip*strip*14.);
        float edge=exp(-pow(abs(strip)*14.,2.));
        float sky=smoothstep(.57,.65,ray.y)*(1.-smoothstep(.73,.88,ray.y));
        float bounce=exp(-pow(abs(ray.y+.59)*10.,2.));
        float sheen=(.17*broad+.11*edge+.75*sky+.21*bounce)*(.32+.68*facing);
        vec3 base=tint*(.21+.53*lit+.25*facing+.21*top+.11*side);
        base*=mix(.67,1.,smoothstep(.05,.88,front));
        base+=vec3(.085)*rim;
        base+=vec3(.95,.97,.97)*sheen*(.84-.5*darkInk);
        base+=vec3(.12)*sin(front*3.14159);
        base+=vec3(.012)*smoothstep(.02,.12,vPoint.y);
        gl_FragColor=vec4(base,1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const point=gl.getAttribLocation(program,'point'),normal=gl.getAttribLocation(program,'normal');
    const u={};
    for(const name of ['axes','center','projection','tint','light','darkInk'])u[name]=gl.getUniformLocation(program,name);
    // Both buffers address the same packed GLB offsets.
    for(const target of [gl.ARRAY_BUFFER,gl.ELEMENT_ARRAY_BUFFER]){
      gl.bindBuffer(target,gl.createBuffer());gl.bufferData(target,binary,gl.STATIC_DRAW);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.enableVertexAttribArray(point);gl.enableVertexAttribArray(normal);
    const offset=id=>{
      const a=model.accessors[id];
      return (model.bufferViews[a.bufferView].byteOffset||0)+(a.byteOffset||0);
    };
    return (objects,projection,lx,ly,ink)=>{
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform4fv(u.projection,projection);gl.uniform2f(u.light,lx,ly);
      for(const {part,axes,center} of objects){
        const {attributes,indices}=part.primitive;
        gl.vertexAttribPointer(point,3,gl.FLOAT,false,0,offset(attributes.POSITION));
        gl.vertexAttribPointer(normal,3,gl.FLOAT,false,0,offset(attributes.NORMAL));
        gl.uniform3fv(u.tint,part.type&&ink?graphite:part.color);
        gl.uniform1f(u.darkInk,part.type&&ink?1:0);
        gl.uniformMatrix3fv(u.axes,false,axes);
        gl.uniform3fv(u.center,center);
        gl.drawElements(gl.TRIANGLES,model.accessors[indices].count,gl.UNSIGNED_SHORT,offset(indices));
      }
    };
  }

  // Keep the original SVG paths interactive in browsers without a WebGL context.
  function vectorRenderer(ctx){
    return (objects,projection,lx,ly,ink)=>{
      const w=canvas.width,h=canvas.height;
      ctx.resetTransform();ctx.clearRect(0,0,w,h);
      objects.sort((a,b)=>a.center[2]-b.center[2]);
      for(const {part,axes:r,center:p} of objects){
        const s=w*.5*projection[0]/(1-.335*p[2]);
        const [x,y]=part.position, tint=part.type&&ink?graphite:part.color;
        const steps=6;
        for(let i=0;i<=steps;i++){
          const z=(i/steps-.5)*.047*Math.sign(r[8]);
          ctx.setTransform(s*r[0]/1000,-s*r[1]/1000,-s*r[3]/1000,s*r[4]/1000,
            (1+projection[2])*w/2+s*(p[0]+z*r[6]),(1-projection[3])*h/2-s*(p[1]+z*r[7]));
          ctx.translate(-640-x*1000,-123.0225+y*1000);
          const l=i===steps?.85+.16*Math.abs(r[8])+.12*lx*x:.32+.32*i/steps;
          ctx.fillStyle='rgb('+tint.map(c=>Math.round(c*l*255)).join(',')+')';
          ctx.fill(part.path,'evenodd');
        }
      }
    };
  }
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
  let draw=gl?renderer(gl):vectorRenderer(canvas.getContext('2d'));

  const smooth=t=>t*t*(3-2*t);
  const pointer={x:0,y:0,toX:0,toY:0};
  let progress=0,target=0,raf=0,last=0;
  function frame(now){
    raf=0;
    const dt=Math.max(0,now-last);
    last=now;
    // Drive both directions from the same timeline so quick reversals retrace the same paths.
    progress=reduced.matches?target:clamp(progress+Math.sign(target-progress)*dt/(target?490:390),0,1);
    const amount=smooth(progress);
    const mx=pointer.x=reduced.matches?0:deckMotion.advance(pointer.x,pointer.toX,dt,80);
    const my=pointer.y=reduced.matches?0:deckMotion.advance(pointer.y,pointer.toY,dt,80);
    // Crossfade the gallery camera into a close-up view relative to the stationary header slot.
    const ambient=reduced.matches?0:1-amount;
    const vx=camera.x*ambient,vy=-camera.y*ambient;
    const rotation=rotate(-.065+.04*amount+.095*vx,.14-.045*amount-.085*vy);
    const objects=pieces.map(part=>{
      const t=clamp((progress-part.phase*.16)/.84,0,1);
      return transform(part,rotation,smooth(t),mx,my);
    });
    const scale=1.515/1.36*(1-.11*amount);
    const sy=scale*canvas.width/canvas.height;
    brand.style.setProperty('--caption-opacity',String(1-smooth(Math.min(1,progress*3))));
    draw(objects,[scale,sy,scale*.021*vx,sy*.005*vy],
      .56*vx+amount*(.88*mx-.25),.42*vy+amount*(.72*my+.2),root.dataset.theme==='light');
    if(progress!==target||mx!==pointer.toX||my!==pointer.toY)raf=requestAnimationFrame(frame);
  }
  function animate(){
    if(raf||document.hidden)return;
    last=performance.now();raf=requestAnimationFrame(frame);
  }
  function resize(){
    const box=canvas.getBoundingClientRect();
    const w=Math.round(box.width*3),h=Math.round(box.height*3);
    if(!w||!h)return;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    animate();
  }
  function track(e){
    if(!target||reduced.matches||e.pointerType==='touch')return;
    const box=brand.getBoundingClientRect();
    pointer.toX=clamp(2*(e.clientX-box.left)/box.width-1,-1,1);
    pointer.toY=clamp(1-2*(e.clientY-box.top)/box.height,-1,1);
    animate();
  }
  function assemble(){
    target=0;
    pointer.toX=pointer.toY=0;
    animate();
  }
  brand.addEventListener('pointerenter',e=>{
    if(e.pointerType==='touch')return;
    target=1;
    track(e);
    animate();
  });
  brand.addEventListener('pointermove',track,{passive:true});
  brand.addEventListener('pointerleave',assemble);
  brand.addEventListener('pointercancel',assemble);
  window.addEventListener('blur',assemble);
  canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
  canvas.addEventListener('webglcontextrestored',()=>{draw=renderer(gl);animate()});
  new ResizeObserver(resize).observe(canvas);
  new MutationObserver(animate).observe(root,{attributes:true,attributeFilter:['data-theme']});
  camera.onChange=()=>{if(progress!==1)animate()};
  function resetPointer(){
    pointer.x=pointer.y=pointer.toX=pointer.toY=0;
    animate();
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      cancelAnimationFrame(raf);raf=0;progress=target=0;
      resetPointer();
    }else animate();
  });
  reduced.addEventListener('change',resetPointer);
  resize();
})();
