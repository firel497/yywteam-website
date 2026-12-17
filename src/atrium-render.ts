import { vertices, type Point, type Surface } from "./skyline";

export type Camera = {yaw:number; pitch:number; focus:number; zoom:number};
export const home:Camera = {yaw:-.293,pitch:.202,focus:29,zoom:1.28};
const range = 209;

export function project([x,y,z]: Point, cam:Camera) {
  const c=Math.cos(cam.yaw),s=Math.sin(cam.yaw),h=Math.cos(cam.pitch),v=Math.sin(cam.pitch);
  const lateral = c*x+s*z, front = c*z-s*x, dy=y-cam.focus;
  const depth = range-(front*h+dy*v);
  return [.5+lateral*cam.zoom/depth,.5-(dy*h-front*v)*cam.zoom/depth,depth];
}

// One light pass per context. The architecture is fixed so the depth
// texture is shared by every camera position and every frame.
const lightSpace = `
vec3 lightProject(vec3 p){
  return vec3((p.x+1.41*p.z)/170.,(p.y-1.28*p.z-30.)/162.,-p.z/200.);
}`;
const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec2 material;
layout(location=2) in vec2 uv;
uniform vec4 camera;
uniform float range;
uniform bool baking;
${lightSpace}
out vec3 world;
out vec2 panel;
flat out vec2 finish;
out float distanceToEye;
void main() {
  float c=cos(camera.x), s=sin(camera.x), h=cos(camera.y), v=sin(camera.y);
  vec3 p=position-vec3(0.,camera.z,0.);
  float front=c*p.z-s*p.x;
  float d=range-(front*h+p.y*v);
  vec2 plane=vec2(c*p.x+s*p.z,p.y*h-front*v);
  gl_Position=vec4(plane*camera.w*2.,1.05*d-30.,d);
  if (baking) gl_Position=vec4(lightProject(position),1.);
  distanceToEye=d;
  world=position;panel=uv;finish=material;
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 world;
in vec2 panel;
flat in vec2 finish;
in float distanceToEye;
uniform float time;
uniform vec3 accent;
uniform highp sampler2DShadow lightMap;
uniform bool baking;
${lightSpace}
out vec4 color;
float hash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
  vec2 g=floor(p), f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(g),hash(g+vec2(1,0)),f.x),mix(hash(g+vec2(0,1)),hash(g+vec2(1,1)),f.x),f.y);
}
void main(){
  if(baking) { color=vec4(1.);return; }
  vec3 n=normalize(cross(dFdx(world),dFdy(world)));
  vec3 dir=normalize(vec3(-.65,.59,.46));
  float sun=max(0.,dot(n,dir));
  vec3 coord=lightProject(world+n*.12)*.5+.5;
  coord.z-=.00052;
  float direct=1.;
  if(all(greaterThan(coord.xy,vec2(0.))) && all(lessThan(coord.xy,vec2(1.)))){
    direct=texture(lightMap,coord);
  }
  float light=finish.x*(.66+.47*sun);
  vec2 uv=panel;
  vec2 cell=floor(uv);
  vec2 edge=abs(fract(uv)-.5);
  vec2 aa=clamp(fwidth(uv),.01,.48);
  float seam=1.-max(smoothstep(.44-aa.x,.51+aa.x,edge.x),smoothstep(.45-aa.y,.51+aa.y,edge.y));
  float grain=hash(gl_FragCoord.xy)*.03;
  vec3 base=vec3(.98,.969,.94);
  float m=finish.y;
  if(m<.5){
    light*=.97+.045*hash(cell);
    light*=.94+.06*seam;
  }else if(m<1.5){
    base=vec3(.49,.55,.57);
    light*=.5+hash(cell)*.47+.33*seam;
    light+=sin(uv.x*1.2+world.y*.1)*.16;
    light+=min(.72,.58*pow(max(0.,n.y+.36),5.));
    if(hash(cell+19.)>.982) base=vec3(1.7,1.29,.91);
  }else if(m<2.5){
    base=accent;
    light*=1.15;
  }else if(m<3.5){
    base=vec3(.74,.76,.755);
    light*=.94+.09*sin(uv.x*4.);
  }else if(m<4.5){
    base=vec3(.91,.9,.86);
    light*=.89+.11*seam+.046*hash(cell);
  }else{
    base=vec3(1.4,1.13,.94);
  }
  vec3 rgb=base*light+grain;
  rgb*=mix(vec3(.58,.61,.68),vec3(1.),direct);
  rgb+=.042*(1.-direct);
  float height=world.y;
  float haze=smoothstep(176.,340.,distanceToEye)*.98;
  float low=1.-smoothstep(-32.,24.,height);
  if(height<38.){
    vec2 p=world.xz*.049+vec2(time*.046,height*.056);
    float clouds=noise(p)*.53+noise(p*2.7)*.29+noise(p*6.8)*.13+noise(p*13.3)*.05;
    low=1.-smoothstep(-14.,20.,height-(clouds-.44)*55.);
  }
  float fog=1.-(1.-haze)*(1.-low);
  rgb=mix(rgb,vec3(.984,.974,.947),fog);
  color=vec4(rgb,1.);
}`;

export function renderCity(canvas:HTMLCanvasElement,city:Surface[]) {
  const gl = canvas.getContext("webgl2",{alpha:true,antialias:true,powerPreference:"low-power"});
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
    const shader=gl.createShader(type);
    if(!shader) return;
    gl.shaderSource(shader,source);gl.compileShader(shader);
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buffer=gl.createBuffer();
  const data=vertices(city);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(const [slot,size,offset] of [[0,3,0],[1,2,3],[2,2,5]]) {
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot,size,gl.FLOAT,false,28,offset*4);
  }
  gl.enable(gl.DEPTH_TEST);
  const lightMap=gl.createTexture();
  const pass=gl.createFramebuffer();
  const bake=gl.getUniformLocation(program,"baking");
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D,lightMap);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,2048,2048);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  gl.bindFramebuffer(gl.FRAMEBUFFER,pass);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,lightMap,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  gl.bindTexture(gl.TEXTURE_2D,null);
  gl.uniform1i(bake,1);
  gl.viewport(0,0,2048,2048);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES,0,data.length/7);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.deleteFramebuffer(pass);
  gl.bindTexture(gl.TEXTURE_2D,lightMap);
  gl.uniform1i(bake,0);
  const camera=gl.getUniformLocation(program,"camera");
  const clock=gl.getUniformLocation(program,"time");
  const accent=gl.getUniformLocation(program,"accent");
  gl.uniform1f(gl.getUniformLocation(program,"range"),range);
  return {
    draw(cam:Camera,time:number,orange:boolean) {
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(camera,cam.yaw,cam.pitch,cam.focus,cam.zoom);
      gl.uniform1f(clock,time);
      if(orange) gl.uniform3f(accent,1.39,.323,.053);
      else gl.uniform3f(accent,.22,.685,1.19);
      gl.drawArrays(gl.TRIANGLES,0,data.length/7);
    },
    dispose(){ gl.deleteTexture(lightMap);gl.deleteProgram(program);gl.deleteBuffer(buffer); }
  };
}

// Software fallback for disabled or lost WebGL contexts. Use the same
// projection and surfaces as the live scene, drawing far to near once.
export function drawStill(canvas: HTMLCanvasElement,city:Surface[],orange:boolean) {
  const ctx=canvas.getContext("2d");
  if (!ctx) return;
  const size=canvas.width;
  ctx.clearRect(0,0,size,size);
  const panels=city.map(({corners,kind,shade})=>{
    const points=corners.map(p=>project(p,home));
    return {
      points, kind, shade, depth:points.reduce((s,p)=>s+p[2],0)/4,
      height:corners.reduce((s,p)=>s+p[1],0)/4
    };
  }).sort((a,b)=>b.depth-a.depth);
  const colors=[[249,245,234],[133,148,157],orange ? [281,66,10] : [58,171,292],[164,169,174],[224,220,213],[255,237,211]];
  for (const {points,kind,shade,depth,height} of panels) {
    const fog=Math.min(.99,Math.max(0,(depth-198)/136)+Math.max(0,(16-height)/34));
    const fill=colors[kind].map(value=>Math.round(value*shade*(1-fog)+248*fog));
    ctx.fillStyle="rgb("+fill.join(",")+")";
    ctx.strokeStyle=ctx.fillStyle;
    ctx.lineWidth=.6;
    ctx.beginPath();
    for(const [x,y] of points) ctx.lineTo(x*size,y*size);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}
