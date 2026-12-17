import { memo } from "react";

// The cover uses a more compact cut alongside the three lines of the name.
export function Wordmark({ cover = false }: { cover?: boolean }) {
  if (!cover) return <svg viewBox="0 0 493 100" aria-hidden="true" fill="currentColor" className="wordmark">
    <g transform="translate(18) skewX(-10)">
      <path d="M-18 0h37l34 40 34-40h35L68 64v36H38V64z"/>
      <path d="M128 0h37l34 40 34-40h35l-54 64v36h-30V64z"/>
      <path d="M278 0h33l22 65 26-65h31l24 65 25-65h36l-44 100h-35l-23-61-25 61h-34z"/>
    </g>
  </svg>;
  return <svg viewBox="0 0 396 100" aria-hidden="true" className="wordmark">
    <defs>
      <linearGradient id="title-light" x1=".3" y1="0" x2=".37" y2="1">
        <stop stopColor="#21211f" />
        <stop offset=".56" stopColor="#1f1f1c" />
        <stop offset="1" stopColor="#282825" />
      </linearGradient>
      <linearGradient id="title-highlight" x1="0" y1="0" x2="1" y2=".2">
        <stop stopColor="var(--tone-bright, #ff6125)" stopOpacity="0" />
        <stop offset=".29" stopColor="var(--tone-bright, #ff6125)" stopOpacity=".77" />
        <stop offset=".52" stopColor="var(--tone-bright, #ff6125)" />
        <stop offset=".62" stopColor="var(--tone-bright, #ff6125)" />
        <stop offset="1" stopColor="var(--tone-bright, #ff6125)" stopOpacity="0" />
      </linearGradient>
      <clipPath id="title-shape"><use href="#cover-letters" /></clipPath>
    </defs>
    <g id="cover-letters" fill="url(#title-light)" transform="skewX(-9)">
      <path d="M0 0h36l24 37 25-37h34L75 63v37H44V63z"/>
      <path d="M127 0h36l24 37 25-37h34l-44 63v37h-31V63z"/>
      <path d="M253 0h31l12 60 18-60h27l17 60 12-60h26l-23 100h-30l-16-54-17 54h-31z"/>
    </g>
    <g clipPath="url(#title-shape)">
      <rect className="title-reflection" width="165" height="100" fill="url(#title-highlight)" />
    </g>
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
