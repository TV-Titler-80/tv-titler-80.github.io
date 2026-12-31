/* Float textures retain signed colour differences. A radix-9 parallel
   prefix scan is sufficient for all 720 samples (9^3). With rate = 1
   the sum is the instantaneous FM phase integral. With rate < 1 it
   computes the one-pole memory of the emphasis filters. */
const studioVertex = `#version 300 es
void main(){
 vec2 a=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
 gl_Position=vec4(a,0.,1.);
}`;
const studioBase = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
uniform sampler2D raw;
uniform sampler2D buf;
uniform int heightPx,frameId,fields;
uniform float time;
out vec4 result;
const float a=1.-exp(-6.28318530718*.255/13.5);
vec4 atPx(sampler2D t,ivec2 p){
 return texelFetch(t,clamp(p,ivec2(0),ivec2(719,heightPx-1)),0);
}
vec3 unpackY(vec3 q){
 return vec3(q.x+q.z,q.x-(.114*q.y+.299*q.z)/.587,q.x+q.y);
}
bool isRed(int y){return (((y>>1)+(frameId>>1))&1)==0;}
uniform sampler2D lines;
float grain(int x,int y,int c){
 uint z=uint(x)*1597334677u^uint(y)*3812015801u^uint(frameId)*2798796415u^uint(c)*197830471u;
 z=(z^(z>>16))*0x7feb352du;z=(z^(z>>15))*0x846ca68bu;
 return float(int(z^(z>>16)))/2147483648.;
}
vec3 componentsOf(vec3 rgb){
 float y=dot(rgb,vec3(.299,.587,.114));
 return vec3(y,rgb.b-y,rgb.r-y);
}
vec4 digitize(vec3 rgb){return vec4(componentsOf(roundEven(clamp(rgb,0.,255.))),1.);}
vec3 domain(vec3 v){return v*vec3(1.,.492,.877);}
vec3 rgbOf(vec3 v){return vec3(v.x+1.14*v.z,v.x-.395*v.y-.581*v.z,v.x+2.033*v.y);}
vec2 phaseSC(ivec2 p,bool pal){
 vec2 v=texelFetch(lines,ivec2(2,p.y),0).xy;
 float theta=6.28318530718*(float(p.x)*(pal?4.43361875:3.579545)/13.5+v.x/16.);
 return vec2(cos(theta),sin(theta)*v.y);
}
`;
const studioSteps = {
  components: `
 void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  vec3 rgb=atPx(raw,p).rgb;
  if(fields==1&&((p.y+frameId)&1)!=0){
    ivec2 up=ivec2(p.x,p.y>0?p.y-1:1);
    ivec2 down=ivec2(p.x,p.y+1<heightPx?p.y+1:p.y-1);
    rgb=.32*rgb+.34*(atPx(raw,up).rgb+atPx(raw,down).rgb);
  }
  rgb=roundEven(rgb*255.);
  float y=dot(rgb,vec3(.299,.587,.114));
  result=vec4(y,rgb.b-y,rgb.r-y,1.);
 }`,
  sd: `
 uniform float level,noise,lag,crossY;
 uniform int pal;
 vec3 lineData(ivec2 p,int offset){
   int x=clamp(p.x+offset,0,719)+int(texelFetch(lines,ivec2(0,p.y),0).x);
   return domain(atPx(raw,ivec2(x,p.y)).xyz);
 }
 vec2 narrow(ivec2 p,int c){
  vec2 v=lineData(p,c).yz*4.;
  for(int j=1;j<=3;j++)v+=(lineData(p,c+j).yz+lineData(p,c-j).yz)*float(4-j);
  return v/16.;
 }
 void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  vec3 v=lineData(p,0);
  int d=int(floor(-lag));
  vec2 u=mix(narrow(p,d),narrow(p,d+1),fract(-lag));
  vec2 cs=phaseSC(p,pal==1);
  float nearY=.5*(lineData(p,-1).x+lineData(p,1).x);
  float farY=.5*(lineData(p,-3).x+lineData(p,3).x);
  vec2 uc=mix(v.yz,u,level)+(v.x-nearY)*crossY*cs;
  float yy=v.x+level*((nearY-v.x)*.44+(v.x-farY)*.09)+dot(v.yz-u,cs)*crossY+
   (texelFetch(lines,ivec2(1,p.y),0).x*.18+grain(p.x,p.y,2))*noise;
  result=digitize(rgbOf(vec3(yy,uc)));
 }`,
  deckFilter: `
 uniform float fir[9];
 uniform int span;
 void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  float y=0.;
  for(int j=-4;j<=4;j++)y+=atPx(raw,p+ivec2(j,0)).x*fir[j+4];
  vec2 cc=atPx(raw,p).yz*float(span);
  for(int j=1;j<22;j++){
   if(j>=span)break;
   ivec2 dx=ivec2(j,0);
   cc+=(atPx(raw,p+dx).yz+atPx(raw,p-dx).yz)*float(span-j);
  }
  result=vec4(domain(vec3(y,cc/float(span*span))),1.);
 }`,
  home: `
 uniform float amount,yn,cn,lag,streaks;
 float trailWeight(int row,int seed){
   float z=grain(0,max(0,row),seed);
   return z>0.?z*z:.12*z;
 }
 uniform int pal,svhs,secam;
 uniform vec4 faults;
 vec3 filtered(ivec2 p,float dx){
  ivec2 i=p+ivec2(int(floor(dx)),0);
  return mix(atPx(buf,i).rgb,atPx(buf,i+ivec2(1,0)).rgb,fract(dx));
 }
 vec2 tint(int x,int y){
  float k=svhs==1?.25:.14;
  return mix(vec2(grain(x,y,3),grain(x,y,4)),vec2(grain(x,y-2,3),grain(x,y-2,4)),k);
 }
 void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  vec4 a0=texelFetch(lines,ivec2(0,p.y),0),a1=texelFetch(lines,ivec2(1,p.y),0);
  float y=filtered(p,a0.x).x;
  vec2 c=filtered(p,a0.x-lag).yz;
  int row=p.y-(pal==1?4:2);
  if(row>=0)c=mix(c,filtered(ivec2(p.x,row),texelFetch(lines,ivec2(0,row),0).x-lag).yz,svhs==1?.22:.28);
  int b=p.x/16;
  vec2 n=mix(tint(b,p.y),tint(b+1,p.y),smoothstep(0.,1.,float(p.x&15)/16.));
  vec2 line=texelFetch(lines,ivec2(2,p.y),0).zw;
  vec3 u=domain(atPx(raw,p).rgb);
  vec2 src=domain(atPx(raw,p+ivec2(int(floor(a0.x)),0)).rgb).yz;
  if(streaks>0.){
    bool red=isRed(p.y);
    vec2 timing=vec2(trailWeight(red?p.y-2:p.y,50),trailWeight(red?p.y:p.y-2,51));
    vec2 d=filtered(p,a0.x-lag-13.).yz-c;
    float gate=smoothstep(34.,122.,max(abs(d.x),abs(d.y)));
    c+=gate*streaks*timing*d*vec2(.54,.74);
    vec2 back=filtered(p,a0.x-lag-28.).yz;
    float first=clamp((min(-d.x,1.35*d.y)-32.)/58.,0.,1.);
    float last=clamp((min(c.x-back.x,1.35*(back.y-c.y))-42.)/70.,0.,1.);
    c.y+=streaks*timing.y*(first*134.+last*72.);
  }
  float carrier=secam==1||svhs==1?0.:dot(src-c,phaseSC(p,pal==1))*.045;
  if(faults.x>0.){
    vec2 tail=filtered(p,a0.x-lag-4.).yz;
    vec2 peak=max(abs(c),abs(tail));
    float z=smoothstep(48.,116.,max(peak.x,peak.y));
    float push=faults.x*(.35+.65*clamp(max(c.y,tail.y)/110.,0.,1.))*z;
    float trail=secam==1?.18:pal==1?.23:.27;
    c=mix(c,tail,push*trail)*(1.-push*.055);
  }
  vec2 cc=(c+vec2(-c.y,c.x)*a0.y)*a0.z*vec2(1.+line.x,1.-line.x)+(a1.yz*.32+n)*cn;
  float nz=grain(p.x,p.y,5)-(p.x==0?0.:.22*grain(p.x-1,p.y,5));
  y+=a1.x*yn*.18+nz*(yn+a0.w)+carrier;
  if(faults.y!=0.){
    float d=min(faults.z>0.?float(p.x):720.,faults.w>0.?719.-float(p.x):720.);
    if(d<line.y){
      float w=1.-d/line.y, a=abs(faults.y)*w*w;
      y*=1.-a*.28;
      cc=mix(cc,faults.y>0.?vec2(36.,29.):vec2(4.,53.),a);
    }
  }
  result=digitize(rgbOf(mix(u,vec3(y,cc),amount)));
 }`,
  faultsPass: `
 uniform int slots;
 uniform bool singleLine;
 uniform float lossWeights[8];
 void main(){
   ivec2 p=ivec2(gl_FragCoord.xy);
   vec3 rgb=roundEven(unpackY(atPx(raw,p).xyz));
   for(int j=0;j<6;j++){
     if(j>=slots)break;
     vec4 ev=texelFetch(lines,ivec2(j,p.y),0);
     if(ev.y==0.)break;
     float t=float(p.x)-ev.x;
     if(t<0.||t>=ev.y)continue;
     float k=abs(ev.w);
     vec3 repl;
     if(ev.z==-1.){
       float tail=1.-t/ev.y;
       k*=(t==0.?.8:1.)*tail*tail;
       repl=vec3(ev.w>0.?255.:0.);
     }else{
       int source=int(ev.z);
       float level=0.;
       if(singleLine && source>=0){
         level=atPx(raw,ivec2(p.x,source)).x;
       }else{
         int one=source+((p.y-source)&1);
         int other=source*2+1-one;
         for(int i=-4;i<=4;i++){
           int x=clamp(p.x+i,0,719);
           float v;
           if(source<0) v=grain(x,p.y,49);
           else v=mix(atPx(raw,ivec2(x,one)).x,atPx(raw,ivec2(x,other)).x,lossWeights[5]);
           level+=v*lossWeights[abs(i)];
         }
       }
       if(source<0){
         k*=min(1.,min((t+1.)*.38,(ev.y-t)*.24));
         level=(ev.w>0.?188.:54.)+96.*level;
       }
       float lum=dot(rgb,vec3(.299,.587,.114));
       repl=vec3(level)+(rgb-lum)*(1.-lossWeights[source<0?7:6]);
     }
     rgb=roundEven(clamp(mix(rgb,repl,k),0.,255.));
   }
   result=vec4(componentsOf(rgb),1.);
 }`,
  playback: `
 uniform float weights[5];
 void main(){
   ivec2 p=ivec2(gl_FragCoord.xy);
   vec3 sum=atPx(raw,p).xyz*weights[0];
   for(int i=1;i<=4;i++){
     ivec2 offset=ivec2(i,0);
     sum+=(atPx(raw,p-offset).xyz+atPx(raw,p+offset).xyz)*weights[i];
   }
   result=digitize(unpackY(sum));
 }`,
  losses: `
 uniform vec4 events[6];
 uniform float amount,doc;
 uniform int domestic;
 void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  vec3 v=atPx(raw,p).xyz;
  for(int i=0;i<6;i++){
   vec4 ev=events[i];float t=float(p.x)-ev.y;
   if(float(p.y)!=ev.x||t<0.||t>=ev.z)continue;
   vec3 prev=atPx(raw,p-ivec2(0,2)).xyz;
   if(domestic==1){
    bool fixedEdge=ev.w<0.&&t>4.;
    vec3 drop=fixedEdge?unpackY(prev):vec3(abs(ev.w)+grain(p.x,p.y,8)*20.);
    float k=min(1.,min(t*.4,(ev.z-t)*.25))*(ev.w<0.?.92:.74);
    v=digitize(mix(unpackY(v),drop,k*amount)).xyz;
   }else{
    vec3 pick=vec3(ev.w==1.?1.:0.,ev.w==2.||ev.w==4.?1.:0.,ev.w>=3.?1.:0.);
    vec3 err=vec3(126.+grain(p.x,p.y,13)*125.,grain(p.x,p.y,14)*93.,grain(p.x,p.y,15)*93.);
    vec3 held=mix(err,prev,doc*(t<2.?.65:1.));
    v=digitize(unpackY(mix(v,held,pick*amount*min(1.,min((t+1.)*.43,(ev.z-t)*.3))))).xyz;
   }
  }
  result=vec4(v,1.);
 }`,
  sp: `
 uniform vec3 taps[9];
 uniform float spMix,yn,cn;
 void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  vec3 shift=texelFetch(lines,ivec2(0,p.y),0).xyz;
  vec3 part=fract(shift);
  ivec3 di=ivec3(floor(shift));
  vec3 orig=atPx(raw,p).rgb,filtered=vec3(0.);
  for(int i=0;i<9;i++){
   ivec2 o=p+ivec2(i-4,0);
   vec3 l=vec3(atPx(raw,o+ivec2(di.x,0)).x,atPx(raw,o+ivec2(di.y,0)).y,atPx(raw,o+ivec2(di.z,0)).z);
   o.x++;
   vec3 r=vec3(atPx(raw,o+ivec2(di.x,0)).x,atPx(raw,o+ivec2(di.y,0)).y,atPx(raw,o+ivec2(di.z,0)).z);
   filtered+=taps[i]*mix(l,r,part);
  }
  vec3 offsets=texelFetch(lines,ivec2(1,p.y),0).xyz;
  int b=p.x/4;
  filtered.x+=yn*(grain(p.x,p.y,12)-(p.x==0?0.:.28*grain(p.x-1,p.y,12))+.12*offsets.x);
  filtered.yz+=cn*(mix(vec2(grain(b,p.y,10),grain(b,p.y,11)),vec2(grain(b+1,p.y,10),grain(b+1,p.y,11)),float(p.x&3)*.25)+.18*offsets.yz);
  result=digitize(unpackY(mix(orig,filtered,spMix)));
 }`,
  low: `
 uniform float fir[9];
 void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  vec2 z=vec2(0.);
  for(int j=0;j<9;j++)z+=atPx(raw,p+ivec2(j-4,0)).yz*fir[j];
  bool red=isRed(p.y);
  vec2 initial=atPx(raw,p).yz;
  float d=red?z.y*(-1.902/255.):z.x*(1.505/255.);
  float init=red?initial.y*(-1.902/255.):initial.x*(1.505/255.);
  result=vec4(a*d+(p.x==0?(1.-a)*init:0.),d,init,0.);
 }`,
  scan: `
 uniform int stride;
 uniform float decay;
 void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  vec4 v=texelFetch(buf,p,0);
  float w=decay;
  for(int j=1;j<9;j++){
   p.x-=stride;if(p.x<0)break;
   v.x+=w*texelFetch(buf,p,0).x;
   w*=decay;
  }
  result=v;
 }`,
  modulate: `
 void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  bool red=isRed(p.y);
  vec4 v=atPx(buf,p);
  float old=p.x==0?v.z:atPx(buf,p-ivec2(1,0)).x;
  float lifted=floor((3.*v.y-2.*old)*1024.+.5)/1024.;
  float fc=red?4.40625:4.25,df=red?.280:.230;
  float freq=clamp(fc+df*lifted,3.90,4.756);
  result=vec4(freq/13.5,freq,v.z,(freq-fc)/df);
 }`,
  detect: `
 uniform float leak,noise,spots;
 void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  vec4 v=atPx(buf,p);
  int flip=((((p.y>>1)%3==0)?1:0)^(frameId&1));
  float theta=6.28318530718*(v.x+float(flip)*.5+(isRed(p.y)?1070.:650.)/4096.);
  float t=v.y/4.286-4.286/v.y;
  float bell=.115*sqrt((1.+256.*t*t)/(1.+1.5876*t*t));
  float y=atPx(raw,p).x;
  float detail=.5*(atPx(raw,p-ivec2(1,0)).x+atPx(raw,p+ivec2(1,0)).x)-y;
  float notch=detail*(.19+leak*.13)+.03*(y-.5*(atPx(raw,p-ivec2(3,0)).x+atPx(raw,p+ivec2(3,0)).x));
  float z=grain(p.x,p.y,20),old=p.x==0?0.:grain(p.x-1,p.y,20);
  float disc=v.w-leak*detail*sin(theta)*.004+noise*.29*(z-.64*old);
  if(grain(0,p.y,17)<2.*spots*spots*.27-1.){
   float ix=float(p.x)-floor(360.*(grain(0,p.y,18)+1.));
   if(ix>=0.&&ix<7.)disc+=grain(0,p.y,19)*(.65+spots*.75)*(ix<3.?1.:-.42);
  }
  float yy=y+notch+cos(theta)*bell*leak*45.+z*noise*25.+grain(0,p.y,16)*noise*1.65;
  // The reciprocal filter decays three times more slowly than pre-emphasis.
  result=vec4(a/3.*disc+(p.x==0?(1.-a/3.)*v.z:0.),disc,v.z,yy);
 }`,
  colour: `
 uniform float scMix,delayPx;
 float valueD(ivec2 p){
  p.x=clamp(p.x,0,719);
  vec4 v=atPx(buf,p);
  float old=p.x==0?v.z:atPx(buf,p-ivec2(1,0)).x;
  return (v.y+2.*old)/3.*(isRed(p.y)?(-255./1.902):(255./1.505));
 }
 float shifted(ivec2 p){
  p.x+=int(floor(delayPx));
  return mix(valueD(p),valueD(p+ivec2(1,0)),fract(delayPx));
 }
 void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  vec3 ref=atPx(raw,p).xyz;
  bool red=isRed(p.y);
  float cur=shifted(p);
  float prev=p.y<2?(red?ref.y:ref.z):shifted(p-ivec2(0,2));
  vec3 yc=vec3(atPx(buf,p).w,red?prev:cur,red?cur:prev);
  result=digitize(unpackY(mix(ref,yc,scMix)));
 }`,
  display: `
 void main(){
  ivec2 p=ivec2(int(gl_FragCoord.x),heightPx-1-int(gl_FragCoord.y));
  result=vec4(unpackY(atPx(raw,p).rgb)/255.,1.);
 }`,
};

function makeStudio() {
  const dest = canvas(720, 576);
  let gl;
  try {
    gl = dest.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
    gl.disable(gl.DITHER);
    const texture = () => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
        gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      return t;
    };
    const input = { tex: texture() },
      metadata = { tex: texture() };
    const target = () => {
      const tex = texture(),
        fb = gl.createFramebuffer();
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 720, 576);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
        throw Error('Float framebuffer');
      return { tex, fb };
    };
    const t0 = target(),
      t1 = target(),
      t2 = target();
    const programs = {};
    function shader(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
      return sh;
    }
    const vert = shader(gl.VERTEX_SHADER, studioVertex);
    for (const [name, src] of Object.entries(studioSteps)) {
      const pg = gl.createProgram(),
        frag = shader(gl.FRAGMENT_SHADER, studioBase + src);
      gl.attachShader(pg, vert);
      gl.attachShader(pg, frag);
      gl.linkProgram(pg);
      gl.deleteShader(frag);
      if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pg));
      const u = {};
      for (let i = 0; i < gl.getProgramParameter(pg, gl.ACTIVE_UNIFORMS); i++) {
        const nm = gl.getActiveUniform(pg, i).name;
        u[nm.replace(/\[0\]$/, '')] = gl.getUniformLocation(pg, nm);
      }
      gl.useProgram(pg);
      if (u.raw) gl.uniform1i(u.raw, 0);
      if (u.buf) gl.uniform1i(u.buf, 1);
      if (u.lines) gl.uniform1i(u.lines, 2);
      programs[name] = { pg, u };
    }
    gl.deleteShader(vert);
    dest.addEventListener('webglcontextlost', () => {
      studioGpu = null;
    });
    const taps = new Float32Array(27),
      events = new Float32Array(24);
    const secamFir = Float32Array.from(lumaTaps(1.76, 0));
    const pre = 1 - Math.exp((-2 * Math.PI * 0.255) / 13.5);
    const decay = [1, 1 - pre, 1 - pre / 3].map((d) => [1, 9, 81].map((i) => d ** i));
    function bind(unit, t) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
    }
    return (source, f, flow) => {
      if (gl.isContextLost()) throw Error('WebGL');
      const h = source.height;
      if (h !== dest.height) dest.height = h;
      gl.viewport(0, 0, 720, h);
      bind(0, input);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      function stage(name, output, base, extra = base) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, output?.fb || null);
        bind(0, base);
        bind(1, extra);
        const { pg, u } = programs[name];
        gl.useProgram(pg);
        if (u.frameId) gl.uniform1i(u.frameId, f);
        if (u.fields) gl.uniform1i(u.fields, +S.fields);
        if (u.time) gl.uniform1f(u.time, f / fps());
        if (u.heightPx) gl.uniform1i(u.heightPx, h);
        return u;
      }
      const run = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
      stage('components', t0, input);
      run();
      let base = t0;
      const targets = [t0, t1, t2];
      const pal = S.system === 'pal' || S.system === 'secam';
      function faultsPass(plan) {
        if (!plan) return;
        const dst = targets.find((t) => t !== base);
        bind(2, metadata);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, plan.slots, h, 0, gl.RGBA, gl.FLOAT, plan.data);
        const u = stage('faultsPass', dst, base);
        gl.uniform1i(u.slots, plan.slots);
        gl.uniform1i(u.singleLine, plan.singleLine ? 1 : 0);
        if (plan.kernel) gl.uniform1fv(u.lossWeights, plan.kernel);
        run();
        base = dst;
      }
      for (const kind of flow) {
        if (kind === 'sd' || kind === 'secam') faultsPass(satellitePlan(f, h));
        const others = targets.filter((t) => t !== base);
        let [first, second] = others;
        if (kind !== 'secam') {
          bind(2, metadata);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 3, h, 0, gl.RGBA, gl.FLOAT, prepareLines(f, h, kind));
        }
        if (kind === 'sd') {
          const u = stage('sd', first, base);
          gl.uniform1i(u.pal, +pal);
          gl.uniform1f(u.level, S.level / 100);
          gl.uniform1f(u.crossY, ((S.level / 100) * (pal ? 0.19 : 0.27) * S.cross) / 100);
          gl.uniform1f(u.noise, (S.noise * 0.22 * S.level) / 100);
          gl.uniform1f(u.lag, S.cvbsDelay * 0.0135);
          run();
          base = first;
          continue;
        }
        if (kind === 'sp' || kind === 'home') {
          const sp = kind === 'sp';
          if (sp) {
            const u = stage('sp', first, base),
              k = spFilters();
            for (let i = 0; i < 9; i++) {
              taps[3 * i] = k.y[i];
              taps[3 * i + 1] = taps[3 * i + 2] = k.c[i];
            }
            gl.uniform3fv(u.taps, taps);
            gl.uniform1f(u.spMix, S.tapeLevel * 0.01);
            gl.uniform1f(u.yn, S.tapeNoise * 0.32);
            gl.uniform1f(u.cn, S.colourNoise * 0.28);
            run();
          } else {
            const k = stage('deckFilter', second, base);
            gl.uniform1fv(k.fir, Float32Array.from(homeTaps()));
            gl.uniform1i(k.span, clamp(Math.round((0.319 * 13.5) / S.chroma), 3, 22));
            run();
            const u = stage('home', first, base, second);
            gl.uniform1i(u.pal, +pal);
            gl.uniform1i(u.secam, +(S.system === 'secam'));
            gl.uniform1i(u.svhs, +S.svhs);
            gl.uniform4fv(u.faults, homeControls());
            gl.uniform1f(u.streaks, S.system === 'secam' ? S.secamStreaks * 0.01 : 0);
            gl.uniform1f(u.yn, S.tapeNoise * 0.32);
            gl.uniform1f(u.cn, S.colourNoise * 0.21);
            gl.uniform1f(u.lag, Math.round(S.ycDelay));
            gl.uniform1f(u.amount, S.tapeLevel / 100);
            run();
          }
          base = first;
          const hits = sp ? spEvents(f, h) : tapeLosses(f, h);
          if (hits.length) {
            const u = stage('losses', second, first);
            gl.uniform1f(u.doc, S.spDoc / 100);
            gl.uniform1f(u.amount, S.tapeLevel / 100);
            gl.uniform1i(u.domestic, +!sp);
            events.fill(0);
            events.set(hits.flat());
            gl.uniform4fv(u.events, events);
            run();
            base = second;
          }
          faultsPass(lossPlan(f, h));
          if (!sp && S.tapeSoft && S.tapeLevel) {
            const dst = targets.find((t) => t !== base);
            const u = stage('playback', dst, base);
            gl.uniform1fv(u.weights, playbackKernel());
            run();
            base = dst;
          }
          continue;
        }
        function scan(pass) {
          for (let i = 0; i < 3; i++) {
            const u = stage('scan', second, base, first);
            gl.uniform1i(u.stride, [1, 9, 81][i]);
            gl.uniform1f(u.decay, decay[pass][i]);
            run();
            [second, first] = [first, second];
          }
        }
        const low = stage('low', first, base);
        gl.uniform1fv(low.fir, secamFir);
        run();
        scan(1);
        stage('modulate', second, base, first);
        run();
        [second, first] = [first, second];
        scan(0);
        const demod = stage('detect', second, base, first);
        gl.uniform1f(demod.leak, S.secamLeak / 100);
        gl.uniform1f(demod.noise, S.secamNoise / 100);
        gl.uniform1f(demod.spots, S.secamSpots / 100);
        run();
        [second, first] = [first, second];
        scan(2);
        const show = stage('colour', second, base, first);
        gl.uniform1f(show.scMix, S.secamLevel / 100);
        gl.uniform1f(show.delayPx, -S.secamDelay * 0.0135);
        run();
        base = second;
      }
      stage('display', null, base);
      run();
      return dest;
    };
  } catch (err) {
    console.warn('WebGL 2', err);
    return null;
  }
}
let studioGpu;
