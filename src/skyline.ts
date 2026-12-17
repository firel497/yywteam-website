export type Point = [number, number, number];
export type Surface = { corners: Point[]; shade: number; kind: number; tile: number; };
const stone = 0, windows = 1, vermilion = 2, metal = 3, concrete = 4, light = 5;
const distance = (a: Point,b: Point) => Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);

// Dimensions are in metres. The building is symmetric in world space.
// Each cantilever splits into a pale upper shell, a recessed glazed band
// and a deep structural keel, all following the same changing cross section.
export function makeCity() {
  const faces: Surface[] = [];
  let seed = 318;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function face(a: Point,b: Point,c: Point,d: Point,shade: number,kind = stone,tile = 1) {
    faces.push({ corners:[a,b,c,d],shade,kind,tile });
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,shade:number,kind=stone) {
    const corner = (i:number,j:number,k:number):Point => [x+i*w/2,y+j*h,z+k*d/2];
    for (const sign of [-1,1]) {
      face(corner(-1,0,sign),corner(1,0,sign),corner(1,1,sign),corner(-1,1,sign),shade,kind);
      face(corner(sign,0,-1),corner(sign,0,1),corner(sign,1,1),corner(sign,1,-1),shade*(sign===-1?.56:.89),kind);
    }
    face(corner(-1,1,-1),corner(1,1,-1),corner(1,1,1),corner(-1,1,1),Math.min(1,shade*1.28),kind);
    face(corner(-1,0,-1),corner(1,0,-1),corner(1,0,1),corner(-1,0,1),shade*.42,kind);
  }

  // Distant districts recede into height fog. Low buildings provide scale at
  // the feet of the two wings, leaving the centre of the composition open.
  for (let i=0;i<195;i++) {
    const z = -48-rand()*137;
    const x = (rand()-.4)*360;
    const h = rand()**2*56 - 13;
    const w = 3+rand()*12;
    box(x,-43,z,w,h+43,w*.83,.62+rand()*.33,rand()>.52?windows:concrete);
    box(x,h,z,w*.65,1.8,w*.56,.78,metal);
    if (i%5===0) box(x,h,z,.35,4+rand()*13,.4,.6,metal);
  }
  for(let i=0;i<116;i++) {
    const x = (rand()-.5)*232, z = rand()*98-42;
    if (Math.abs(x)<24 || (z>29 && Math.abs(x+.012*(z-30)**2)<15)) continue;
    const w = rand()*7+2, h = rand()*23-14;
    box(x,-45,z,w,h+45,w*.9,.65+rand()*.24,i%3 ? concrete:windows);
    box(x,h,z,w*.71,.8,w*.6,.71,stone);
  }

  for(const side of [-1,1]) {
    const sun = side===-1 ? .91 : 1;
    // Long blades at the rear give way to smaller spans at the entrance.
    for(let j=0;j<10;j++) {
      const f = j/9;
      const depth = -31+j*6.35;
      const height = 96 - f*64;
      const reach = 69 - 48*f;
      function span(t:number, edge:number, layer:number):Point {
        const curve = Math.pow(t,1.74);
        const x = 2.8 + 3*(1-f) + t*reach;
        const y = -7 + height*(.43*t+.57*curve) + (1-t)*layer*(33-9*f);
        const z = depth + 5*edge*(1-t*.54) - curve*6 - t*2 + layer*(1-t)*.55;
        return [side*x,y,z];
      }
      for (let k=0;k<28;k++) {
        const a = k/28,b = (k+1)/28;
        const panel = (low:number,high:number,front:number,back:number,shade:number,kind:number,tile=1) =>
          face(span(a,front,low),span(b,front,low),span(b,back,high),span(a,back,high),shade,kind,tile);
        const gloss = .17*Math.exp(-Math.pow((a-.7+f*.3)*5,2));
        const base = (.49+.32*a+gloss + .04*rand())*sun;
        panel(0,.18,1,1,base*.7,concrete);
        panel(.18,.58,.93,.93,base*.68,windows);
        panel(.18,.18,.93,1,base,metal);
        panel(.58,.58,.93,1,base*.46,metal);
        panel(.58,.61,1,1,base*.93,j===2 || j===7 ? vermilion:metal);
        panel(.61,.98,1,1,base,stone);
        panel(.98,1,1,1,.99,stone);
        panel(1,1,0,1,.91-.19*f,stone);
        panel(0,0,0,1,.34,metal);
        panel(0,1,0,0,.72,stone);
        if (k<25) {
          const p = span(a,1.01,.18), q=span(a,1.01,.58);
          face(p,span(a+.003,1.01,.18),span(a+.003,1.01,.58),q,base*.93,metal);
        }
      }
      const foot = span(0,1,0);
      box(side*9,-34,foot[2]-2.4,9,44,4.25,.59,concrete);
      box(side*13,-20,foot[2]-2.4,2,32,3,.82,stone);
    }

    // Glazed lanterns and flanking stair towers, with louvres and
    // narrow seams that remain legible when seen from the plaza.
    for(let i=0;i<4;i++) {
      const x = side*(18+2.2*i), z = 9-i*6, h = 29+i*6;
      box(x,-29,z,4,h+29,4.5,.72,windows);
      box(x-side*1.8,-29,z,.86,h+31,5.1,.93,stone);
      box(x+side*1.8,-29,z,.86,h+29,5.1,.82,stone);
      box(x,h,z,4,.65,5.3,.95,stone);
      box(x,h,z,.22,6,.3,.52,metal);
    }
    box(side*6,-31,14,4,58,28,.73,windows);
    // A stepped double skin around the central hall. The crown and fins
    // rise towards the rear, keeping the public entrance open.
    for(let r=0;r<18;r++) {
      const z = 26-r*3;
      const y = 28 + r*1.43 + Math.sin(r*.24)*3;
      const w = 6.3 + r*.23;
      box(side*(w*.5+.38),10,z,w,y-10,3,.7,windows);
      box(side*(w+.31),13,z,.62,y-12,3,.82,concrete);
      box(side*(w*.5+.45),y,z,w+.64,.54,2.65,.93,stone);
      box(side*(w+.55),y,z,.29,2,.33,.87,metal);
      box(side*(w+.29),y-13,z,.73,.36,3,.65,metal);
      box(side*(w+.29),y-9,z,.73,.36,3,.65,metal);
    }
    for(let j=0;j<12;j++){
      const x = side*(.65+j*.52);
      box(x,12,27.65,.19,16,.49,.88,stone);
    }
    box(side*1.75,46,-25,1.2,15,1.5,.81,concrete);
    box(side*1.75,61,-25,.32,10,.32,.51,metal);
    box(side*1.75,70.98,-25,.35,1.6,.35,.92,vermilion);
    for(let p=0;p<4;p++) {
      const x=side*(2.6+p*1.75);
      box(x,51,-21,1.4,5-p,1.47,.84,metal);
    }
    box(side*4.1,1,28,.4,27,.6,.95,vermilion);
    for(let i=0;i<7;i++) {
      box(side*(5+i*1.18),-24,31,.52,47+i*.86,4,.96,stone);
    }
  }
  // Elevated concourse. Horizontal terraces contrast the sloping roof.
  for(let i=0;i<5;i++){
    const w = 73-i*5, y = -11+i*3.55;
    box(0,y,4,w,1.1,66-i*2,.85,concrete);
    box(0,y+1.1,4,w-3,2.45,64-i*2,.63,windows);
  }
  box(0,6.7,10,46,1.3,44,.96,stone);
  box(0,8,18,11,14,19,.64,windows);
  for(let i=-3;i<=3;i++) box(i*1.3,8,27.7,.17,14,.24,.95,metal);

  // A banner wraps the front of the lantern. White chevrons are inlaid
  // geometry, so even the close view needs no imported texture.
  box(0,14.4,28.7,6.4,15.7,.4,.84,vermilion);
  for(const side of [-1,1]) {
    for(let row=0;row<4;row++){
      for(let col=0;col<Math.min(3,4-row);col++){
        const x=.05+col*.71, y=27.2-row*.88+col*.46;
        face([side*x,y,28.99],[side*(x+.62),y+.39,28.99],[side*(x+.62),y+1.09,28.99],[side*x,y+.7,28.99],1.17,stone);
      }
    }
  }
  for(let i=0;i<4;i++) {
    box(0,9+i*.6,30.4,12-i*.6,.3,4,.94,stone);
  }
  for(const side of [-1,1]) {
    for(let i=0;i<6;i++){
      const x=side*(15+i*1.45);
      box(x,5,33,.14,6,.14,.58,metal);
      box(x,7.4,33,.62,3.55,.13,.94,i%2===0?vermilion:metal);
    }
  }
  // The approach leads out of frame into the foreground.
  for (let i=0;i<18;i++) {
    const z = 35+i*5;
    const cross = (d:number,x:number,y:number):Point => [x-.012*(d-30)**2,y-(d-30)*.105,d];
    const strip = (x1:number,y1:number,x2:number,y2:number,shade:number,kind:number) =>
      face(cross(z-2.5,x1,y1),cross(z+2.5,x1,y1),cross(z+2.5,x2,y2),cross(z-2.5,x2,y2),shade,kind);
    strip(-5,8,5,8,.87,concrete);
    strip(-3,8.05,3,8.05,.65,metal);
    for (const sign of [-1,1]) {
      strip(5*sign,6,5*sign,8.3,.49,metal);
      strip(5*sign,8.3,4.6*sign,8.3,.97,stone);
      strip(4.75*sign,8.3,4.75*sign,9,.81,windows);
      strip(4.75*sign,9,4.75*sign,9.13,.98,light);
      strip(3.2*sign,8.13,3.57*sign,8.13,.9,vermilion);
      const [x,y] = cross(z,4.75*sign,8);
      box(x,y,z,.13,1.4,.16,.81,metal);
      if (i%3===0) box(x,-37,z,1.2,y+36,2,.71,concrete);
    }
  }
  return faces;
}

export function vertices(city:Surface[]) {
  const data = new Float32Array(city.length*6*7);
  let index = 0;
  for(const {corners:p,shade,kind,tile} of city) {
    const w = distance(p[0],p[1])*tile, h = distance(p[0],p[3])*tile;
    for(const j of [0,1,2,0,2,3]) {
      data.set(p[j],index);index+=3;
      data[index++] = shade;data[index++] = kind;
      data[index++] = j===1 || j===2 ? w : 0;
      data[index++] = j>1 ? h : 0;
    }
  }
  return data;
}
