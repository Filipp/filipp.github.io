'use strict';
// Track the segment swept since the last frame in CSS pixels. The camera moves
// more slowly, so using its coordinates here would put the splash behind the cursor.
function makeWaveBrush(){
  const stroke=new Float32Array(4),spring=new Float32Array(4);
  const frame={stroke,spring,radius:0,power:0,first:false};
  let moved=null,previous=null,inside=false;
  function reset(){moved=previous=null;inside=false}
  return {
    reset,
    leave(){inside=false},
    get active(){return moved!==null},
    move(x,y,now){
      if(!inside){stroke[0]=x;stroke[1]=y}
      stroke[2]=x;stroke[3]=y;inside=true;moved=now;
    },
    step(now,width,height){
      if(moved===null)return null;
      const age=Math.max(0,now-moved);
      if(age>=1300){reset();return null}
      frame.first=previous===null;
      const dt=frame.first?1/60:Math.min(.08,Math.max(.001,(now-previous)/1000));
      previous=now;
      // Exact damped spring solution. Each particle returns to its moving
      // point on the wave at the same rate on 30 Hz and 120 Hz displays.
      const a=5.8,b=7,decay=Math.exp(-a*dt),c=decay*Math.cos(b*dt),s=decay*Math.sin(b*dt)/b;
      spring.set([c+a*s,s,-(a*a+b*b)*s,c-a*s]);
      frame.radius=Math.max(42,Math.min(110,width*.062,height*.115));
      const speed=Math.hypot(stroke[2]-stroke[0],stroke[3]-stroke[1])/dt;
      frame.power=(1-smoothRange(45,180,age))*(1+.32*Math.min(1,speed/1500));
      return frame;
    },
    advance(){stroke[0]=stroke[2];stroke[1]=stroke[3]}
  };
}

// The Canvas fallback uses the same displacement and velocity relative to the
// moving surface as the WebGL transform feedback buffers.
function scatter2D(state,k,x,y,frame){
  const {stroke,spring,radius,power}=frame;
  let dx=state[k],dy=state[k+1],vx=state[k+2],vy=state[k+3];
  if(power>0){
    const sx=stroke[2]-stroke[0],sy=stroke[3]-stroke[1];
    let rx=x+dx*radius-stroke[0],ry=y+dy*radius-stroke[1];
    const along=Math.max(0,Math.min(1,(rx*sx+ry*sy)/Math.max(1,sx*sx+sy*sy)));
    rx=(rx-sx*along)/radius;ry=(ry-sy*along)/radius;
    const dist2=rx*rx+ry*ry;
    if(dist2<1){
      const a=(k*.404508497+.17)%1,b=(k*.10355339+.35)%1;
      rx+=(a-.5)*.064;ry+=(b-.5)*.064;
      const twist=1.7*(a-.5),tx=rx-ry*twist,ty=ry+rx*twist;
      const len=Math.max(.001,Math.sqrt(tx*tx+ty*ty));
      const ux=tx/len,uy=ty/len;
      const kick=power*(11+16*b)*(1-dist2)**2;
      const impulse=Math.max(0,kick-vx*ux-vy*uy);
      vx+=impulse*ux;vy+=impulse*uy;
    }
  }
  state[k]=spring[0]*dx+spring[1]*vx;
  state[k+1]=spring[0]*dy+spring[1]*vy;
  state[k+2]=spring[2]*dx+spring[3]*vx;
  state[k+3]=spring[2]*dy+spring[3]*vy;
}

// A field of points on a rippled surface, with a second layer of distant dust.
function makeField(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'low-power'});
  let width=0,height=0,dpr=1;
  const compact=matchMedia('(max-width:760px), (pointer:coarse)').matches;
  function size(){
    dpr=Math.min(devicePixelRatio||1,compact?1.4:1.8,2100/innerWidth);
    width=canvas.width=Math.round(canvas.clientWidth*dpr);
    height=canvas.height=Math.round(canvas.clientHeight*dpr);
  }
  if(!gl){
    const c=canvas.getContext('2d');
    let state;
    return {size,draw(time,phase,x,y,dark,frame){
      if(!c)return;
      c.clearRect(0,0,width,height);
      c.fillStyle=dark?'rgba(51,179,174,.77)':'rgba(51,179,174,.68)';
      c.globalAlpha=1-smoothRange(.14,.92,phase);
      const rows=innerWidth<700?39:62,cols=Math.ceil(width/(3*dpr));
      if(frame){
        if(!state||state.length!==rows*cols*4)state=new Float32Array(rows*cols*4);
        else if(frame.first)state.fill(0);
      }
      for(let j=0;j<rows;j++){
        const z=j/rows;
        if(j===Math.floor(rows*.62))c.fillStyle=dark?'rgba(223,225,232,.55)':'rgba(102,112,133,.54)';
        for(let i=0;i<cols;i++){
          const u=i*3*dpr/width-.5;
          const v=.53+.15*z-.145*Math.sin(10*u+1.3*z+time*.24)**2-.032*Math.sin(19*u+6*z-time*.42);
          let px=i*3*dpr+width*.034*x*(z-.5);
          let py=height*(v+.042*y*(z-.4)+phase*phase*(.24+z*.3));
          if(frame){
            const k=(j*cols+i)*4;
            scatter2D(state,k,px/dpr,py/dpr,frame);
            px+=state[k]*frame.radius*dpr;py+=state[k+1]*frame.radius*dpr;
          }
          c.fillRect(px,py,dpr,dpr);
        }
      }
    }};
  }
  const program=gl.createProgram();
  function shader(type,source){
    const s=gl.createShader(type);
    gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
    precision highp float;
    in vec4 seed,motion;
    out vec4 inertia;
    uniform vec4 stroke,spring;
    uniform vec2 brush;
    uniform vec2 eye,screen;
    uniform float t,phase,ratio,night;
    out vec4 pigment;
    void main(){
      inertia=vec4(0.);
      float a=seed.z,b=seed.w;
      vec2 uv=seed.xy;
      float dotSize,alpha;
      const vec3 teal=vec3(51.,179.,174.)/255.;
      const vec3 mist=vec3(223.,225.,232.)/255.;
      const vec3 slate=vec3(102.,112.,133.)/255.;
      const vec3 graphite=vec3(61.)/255.;
      vec3 hue;
      float pulse=sin(t*.72+a*6.28);
      if(uv.y<0.){
        uv.y=-uv.y;
        uv+=vec2(.01*sin(t*.4+b*20.),.012*pulse)-eye*.024*(.3+a);
        uv+=(uv-.5)*phase*.85;
        dotSize=(.64+2.05*pow(a,9.));
        alpha=(.12+.40*a)*(.78+.22*sin(t*1.6+b*11.))*(1.-phase);
        hue=mix(slate,mist,night);
      }else{
        float z=uv.y;
        float u=(uv.x-.5)*(1.+.38*z)+.02*eye.x*(z-.5);
        float along=abs(u);
        float w=sin(u*9.3+z*3.7+t*.62);
        float fold=sin(u*16.5-z*5.25+w*.76-t*.41);
        float detail=sin(u*31.+z*8.+w+t*.39);
        float height=.069*w+.032*fold+.012*detail+.006*sin(61.*u+fold+z*11.);
        float slope=mix(.28,1.,smoothstep(.06,.43,along));
        float y=.555+(z-.38)*.183-slope*(.13+height)+.026*sin(4.*u+z*6.5+t*.38);
        float blur=pow(b,8.);
        uv=vec2(.5+u,y)+vec2((a-.5)*.043,pulse*.083)*blur;
        uv+=eye*vec2(.038,.042)*(z-.37);
        float spread=phase*phase*(.5+z);
        uv+=(uv-.5)*spread*.64;
        uv.y+=spread*(.43+.75*(a-.5))+.04*phase*sin(22.*u+a*8.);
        uv.x+=spread*.135*(b-.5);
        float bright=pow(max(0.,.5+.5*fold),4.);
        alpha=(.23+.40*a+.18*bright)*(.52+.48*abs(cos(8.*z+.45*w)));
        alpha*=1.-smoothstep(.57,.72,uv.y);
        alpha*=.89-.58*blur;
        alpha*=1.-smoothstep(.14,.92,phase);
        dotSize=(.64+.9*a+.53*bright+.50*pow(z,4.))*(1.+spread*.77);
        vec3 silver=mix(mix(slate,graphite,.48),mist,night);
        vec3 mineral=mix(teal*.72,teal,night);
        hue=mix(silver,mineral,.78*(1.-smoothstep(.01,.65,uv.x))+.15*bright);
        hue=mix(hue,mist,night*(.23*bright+.38*pow(a,4.)));
        // Only the wave is interactive. The distant dust keeps its parallax.
        if(brush.x>0.){
          vec2 offset=motion.xy,velocity=motion.zw;
          if(brush.y>0.){
            vec2 sweep=stroke.zw-stroke.xy;
            vec2 rel=uv*screen+offset*brush.x-stroke.xy;
            float alongStroke=clamp(dot(rel,sweep)/max(1.,dot(sweep,sweep)),0.,1.);
            vec2 delta=(rel-alongStroke*sweep)/brush.x;
            float d2=dot(delta,delta);
            if(d2<1.){
              // Seeded angular variation breaks up the rim of the splash.
              vec2 rand=fract(vec2(a*17.+b*7.,b*31.+a*5.));
              delta+=(rand-.5)*.064;
              vec2 dir=delta+vec2(-delta.y,delta.x)*(rand.x-.5)*1.7;
              dir/=max(.001,length(dir));
              float kick=brush.y*(11.+16.*rand.y)*(1.-d2)*(1.-d2);
              velocity+=max(0.,kick-dot(velocity,dir))*dir;
            }
          }
          inertia=vec4(spring.x*offset+spring.y*velocity,spring.z*offset+spring.w*velocity);
          uv+=inertia.xy*brush.x/screen;
          float energy=min(1.,dot(inertia.xy,inertia.xy)+.003*dot(inertia.zw,inertia.zw));
          dotSize+=.84*energy;
          alpha=mix(alpha,.79,energy*.73);
          hue=mix(hue,mix(teal*.58,mix(teal,mist,.43),night),energy*.68);
        }
      }
      pigment=vec4(hue,alpha);
      gl_Position=vec4(uv.x*2.-1.,1.-uv.y*2.,0.,1.);
      gl_PointSize=max(1.,dotSize*ratio*clamp(screen.x/1450.,.76,1.24));
    }`);
  shader(gl.FRAGMENT_SHADER,`#version 300 es
    precision mediump float;
    in vec4 pigment;
    out vec4 color;
    void main(){
      float f=1.-smoothstep(.15,.51,length(gl_PointCoord-.5));
      float a=f*pigment.a;
      color=vec4(pigment.rgb*a,a);
    }`);
  gl.transformFeedbackVaryings(program,['inertia'],gl.INTERLEAVED_ATTRIBS);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const vars={};
  for(const name of ['eye','screen','phase','t','ratio','night','stroke','spring','brush'])vars[name]=gl.getUniformLocation(program,name);
  let seed=127;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const cols=compact?214:620,rows=compact?64:148;
  const buffer=[];
  for(let i=0;i<1450;i++)buffer.push(rand()*1.14-.07,-rand()*.83,rand(),rand());
  for(let z=0;z<rows;z++)for(let u=0;u<cols;u++){
    buffer.push((u+rand()*.33)/cols*1.14-.07,(z+rand()*.26)/rows,rand(),rand());
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(buffer),gl.STATIC_DRAW);
  const id=gl.getAttribLocation(program,'seed');
  gl.vertexAttribPointer(id,4,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(id);
  // Ping-pong one vec4 per point (offset.xy, velocity.xy) entirely on the GPU.
  // Stop transform feedback as soon as the last impulse has settled.
  const motion=gl.getAttribLocation(program,'motion');
  const states=[gl.createBuffer(),gl.createBuffer()];
  for(const state of states){
    gl.bindBuffer(gl.ARRAY_BUFFER,state);
    gl.bufferData(gl.ARRAY_BUFFER,buffer.length*4,gl.DYNAMIC_COPY);
  }
  gl.vertexAttrib4f(motion,0,0,0,0);
  let current=0;
  gl.enable(gl.BLEND);
  return {size,draw(time,phase,x,y,dark,frame){
    gl.viewport(0,0,width,height);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.blendFunc(gl.ONE,dark?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform2f(vars.eye,x,y);gl.uniform2f(vars.screen,width/dpr,height/dpr);
    gl.uniform1f(vars.t,time);gl.uniform1f(vars.phase,phase);gl.uniform1f(vars.ratio,dpr);gl.uniform1f(vars.night,dark?1:0);
    if(frame){
      gl.uniform4fv(vars.stroke,frame.stroke);
      gl.uniform4fv(vars.spring,frame.spring);
      gl.uniform2f(vars.brush,frame.radius,frame.power);
      gl.bindBuffer(gl.ARRAY_BUFFER,states[current]);
      gl.vertexAttribPointer(motion,4,gl.FLOAT,false,0,0);
      if(frame.first)gl.disableVertexAttribArray(motion);
      else gl.enableVertexAttribArray(motion);
      current=1-current;
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,states[current]);
      gl.beginTransformFeedback(gl.POINTS);
    }else{
      gl.uniform2f(vars.brush,0,0);
      gl.disableVertexAttribArray(motion);
    }
    gl.drawArrays(gl.POINTS,0,buffer.length/4);
    if(frame){
      gl.endTransformFeedback();
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,null);
    }
  }};
}

