import { memo } from "react";

// The large title and the small navigation mark share the same letterforms.
export function Wordmark({ cover = false }: { cover?: boolean }) {
  return <svg viewBox="0 0 493 100" aria-hidden="true" fill="currentColor" className="wordmark">
    {cover && <defs>
      <linearGradient id="title-light" x1=".3" y1="0" x2=".37" y2="1">
        <stop stopColor="#fff" />
        <stop offset=".56" stopColor="#f2faff" />
        <stop offset="1" stopColor="#badbff" />
      </linearGradient>
      <linearGradient id="title-highlight" x1="0" y1="0" x2="1" y2=".2">
        <stop stopColor="#70c6ff" stopOpacity="0" />
        <stop offset=".29" stopColor="#83bfff" stopOpacity=".77" />
        <stop offset=".52" stopColor="white" />
        <stop offset=".62" stopColor="white" />
        <stop offset="1" stopColor="#bdf8ff" stopOpacity="0" />
      </linearGradient>
      <clipPath id="title-shape"><use href="#cover-letters" /></clipPath>
    </defs>}
    <g id={cover ? "cover-letters" : undefined} fill={cover ? "url(#title-light)" : undefined} transform="translate(18) skewX(-10)">
      <path d="M-18 0h37l34 40 34-40h35L68 64v36H38V64z"/>
      <path d="M128 0h37l34 40 34-40h35l-54 64v36h-30V64z"/>
      <path d="M278 0h33l22 65 26-65h31l24 65 25-65h36l-44 100h-35l-23-61-25 61h-34z"/>
    </g>
    {cover && <g clipPath="url(#title-shape)">
      <rect className="title-reflection" width="205" height="100" fill="url(#title-highlight)" />
    </g>}
  </svg>;
}

export function Arrow({ down = false }: { down?: boolean }) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
    <path d={down ? "M12 3v17m-7-7 7 7 7-7" : "M3 12h17m-7-7 7 7-7 7"}/>
  </svg>;
}

// Merge individual stars into a handful of paths. The seed keeps the sky
// stable across renders, resizes, and the transition into the closing shot.
function skyPaths() {
  let seed = 20231209;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const stars = ["", "", ""];
  for (let i = 0; i < 540; i++) {
    const x = Math.round(random()*1600), y = Math.round(random()*900);
    const layer = i < 410 ? 0 : i < 520 ? 1 : 2;
    stars[layer] += `M${x} ${y}h.1`;
  }
  return stars;
}
const stars = skyPaths();

export const Sky = memo(function Sky() {
  return <div className="sky" aria-hidden="true">
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" fill="white" stroke="white" strokeLinecap="round">
      {stars.map((d,i) => <path key={i} d={d} strokeWidth={[1,1.6,2.3][i]} opacity={[.38,.6,.9][i]} />)}
      <g stroke="none">
        {[[680,223],[96,584],[1085,108],[808,552],[1446,714],[430,164]].map(([x,y],i)=>
          <path key={x} transform={`translate(${x} ${y}) scale(${.65+i%3*.3})`} d="M-13 0C-1 1-1 1 0 10 1 1 1 1 13 0 1-1 1-1 0-10-1-1-1-1-13 0Z"/>)}
      </g>
    </svg>
    <div className="sunrise"><i/></div>
  </div>;
});

// Rows fan outward from the centre fold of the team's wing.
export function Crest() {
  return <svg className="crest" viewBox="-96 -26 192 202" fill="currentColor" aria-hidden="true">
    {Array.from({length: 7},(_,row)=>
      <g key={row} style={{ animationDelay: (row * 45) + "ms" }} transform={`translate(0 ${row*21})`}>
        {[1,-1].map(side=>
          <g key={side} transform={`scale(${side} 1)`}>
            {Array.from({length:Math.min(7-row,5)},(_,column)=>{
              const x=column*17+2;
              return <path key={column} opacity={1-column*.08}
                d={`M${x} ${42-column*10}l14-8 3-16-16 9Z`}/>;
            })}
          </g>)}
      </g>)}
  </svg>;
}

// A short exposure during a turn of the emblem. Rays converge on the
// badge itself, independent of the position of the cursor.
export function Exposure({onEnd}: {onEnd: () => void}) {
  return <div className="exposure" aria-hidden="true" onAnimationEnd={event => {
    if (event.target === event.currentTarget) onEnd();
  }}>
    <svg viewBox="-500 -500 1000 1000" fill="none" stroke="#c8efff" strokeLinecap="round">
      {[0,1,2].map(layer => <path key={layer} strokeWidth={.28+layer*.15} d={Array.from({length:48},(_,i)=>{
        const theta=(i*137.508+layer*41)*Math.PI/180;
        const r=95+(i*43+layer*59)%235, length=4+(i*37+layer*13)%48;
        const point=(d:number) => Math.round(Math.cos(theta)*d)+" "+Math.round(Math.sin(theta)*d);
        return "M"+point(r)+"l"+point(length);
      }).join("")}/>)}
    </svg>
  </div>;
}
