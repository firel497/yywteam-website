// A closed, twisted ribbon. Coordinates and normals are baked once, independent
// of screen size. Only the camera pose and the travelling reflection change.
const TAU = Math.PI * 2;
function surface(u: number, v: number) {
  const radius = .85 + .115 * Math.cos(3 * u - .45);
  const twist = 1.5 * u + .33 * Math.sin(3 * u) + .28;
  const across = .225 * Math.cos(v);
  const rim = .054 * Math.sin(v);
  const r = radius + across * Math.cos(twist) - rim * Math.sin(twist);
  return [r * Math.cos(u), r * Math.sin(u), .29 * Math.sin(3 * u - .45) + across * Math.sin(twist) + rim * Math.cos(twist)];
}

function ribbonMesh() {
  const segments = 192, sides = 32;
  const vertices: number[] = [], indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    for (let j = 0; j <= sides; j++) {
      const u = TAU * i / segments, v = TAU * j / sides;
      const point = surface(u, v);
      const du = surface(u + .0004, v).map((n, k) => n - point[k]);
      const dv = surface(u, v + .0004).map((n, k) => n - point[k]);
      const normal = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]];
      const length = Math.hypot(...normal);
      vertices.push(...point, ...normal.map(n => n / length), u, Math.cos(v));
      if (i === segments || j === sides) continue;
      const a = i * (sides + 1) + j, b = a + sides + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) };
}

const vertexSource = `
  attribute vec3 position, normal;
  attribute vec2 ribbon;
  uniform vec3 pose;
  varying vec3 N, P;
  varying vec2 UV;
  vec3 turn(vec3 p) {
    vec3 c=cos(pose), s=sin(pose);
    p.yz=mat2(c.x,s.x,-s.x,c.x)*p.yz;
    p.xz=mat2(c.y,s.y,-s.y,c.y)*p.xz;
    p.xy=mat2(c.z,s.z,-s.z,c.z)*p.xy;
    return p;
  }
  void main() {
    P=turn(position); N=turn(normal); UV=ribbon;
    float w=1.0-P.z*.115;
    gl_Position=vec4(P.xy*.82,-P.z*.45,w);
  }
`;

const fragmentSource = `
  precision mediump float;
  varying vec3 N,P;
  varying vec2 UV;
  uniform float glint;
  void main(){
    // The central enamel badge has a shallow domed face. A back fold that
    // crosses its silhouette disappears; a front fold passes over the mark.
    vec2 projected=P.xy*.82/(1.-P.z*.115);
    float radius2=dot(projected,projected)/(.38*.38);
    if(radius2<1. && P.z<.045+.09*sqrt(max(0.,1.-radius2))) discard;
    vec3 n=normalize(N);
    vec3 eye=normalize(vec3(0.,0.,5.)-P);
    if(dot(n,eye)<0.) n=-n;
    vec3 r=reflect(-eye,n);
    float sky=smoothstep(-.5,.68,r.y);
    vec3 color=mix(vec3(.105,.16,.31),vec3(.76,.86,.97),sky);
    float horizon=smoothstep(.08,.43,abs(r.y+.22*r.x+.13));
    color*=mix(vec3(.45,.48,.62),vec3(1.),horizon);
    float windowBand=1.-smoothstep(.075,.26,abs(r.x*.72+r.y*.79-.42));
    color=mix(color,vec3(.98,.99,1.),windowBand*.84);
    float lilac=pow(max(0.,dot(r,normalize(vec3(-.86,.12,.48)))),3.);
    color=mix(color,vec3(.70,.63,.90),lilac*.69);
    float face=abs(UV.y);
    float engraving=.5+.5*cos(UV.y*100.);
    color*=1.-engraving*.08*smoothstep(.06,.82,face);
    float lip=smoothstep(.88,.99,face);
    color=mix(color,vec3(.75,.88,.99),lip*.50);
    float edge=pow(1.-max(0.,dot(n,eye)),3.);
    color+=edge*vec3(.23,.28,.34);
    float sweep=pow(max(0.,cos(UV.x-glint)),27.);
    color+=sweep*(.055+lip*.26)*vec3(.86,.93,1.);
    // Two narrow studio lights reflected in the upper and lower bevels.
    float softbox=abs(r.x*.38-r.y*.84+r.z*.24-.22);
    float kicker=pow(max(0.,dot(r,normalize(vec3(.34,-.63,.68)))),12.);
    color+=vec3(.54,.84,1.)*(1.-smoothstep(.0,.082,softbox))*(.13+.28*lip);
    color+=vec3(.2,.5,1.)*kicker*(.38+.49*edge);
    color+=vec3(.34,.65,1.)*lip*sweep*.4;
    gl_FragColor=vec4(color,1.);
  }
`;

export function createFoil(canvas: HTMLCanvasElement | OffscreenCanvas) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, depth: true, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
    const shader = gl.createShader(type);
    if (!shader) { gl.deleteProgram(program); return null; }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteProgram(program); return null; }
  const vertexBuffer = gl.createBuffer(), indexBuffer = gl.createBuffer();
  const dispose = () => { gl.deleteBuffer(vertexBuffer); gl.deleteBuffer(indexBuffer); gl.deleteProgram(program); };
  if (!vertexBuffer || !indexBuffer) { dispose(); return null; }
  const mesh = ribbonMesh();
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
  for (const [name, size, offset] of [["position",3,0],["normal",3,12],["ribbon",2,24]] as const) {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 32, offset);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0,0,0,0);
  const pose = gl.getUniformLocation(program,"pose"), glint = gl.getUniformLocation(program,"glint");
  return {
    draw(x: number, y: number, z: number, light: number) {
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(pose,x,y,z);
      gl.uniform1f(glint,light);
      gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0);
    },
    dispose,
  };
}
