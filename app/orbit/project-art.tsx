import type { Project } from "../editions/work";
import "./project-art.css";

const range=(length:number)=>Array.from({length},(_,i)=>i);

function Recovery(){
  return <>
    {range(16).map(i=><ellipse key={i} cx="320" cy="165" rx="231" ry="83" transform={`rotate(${i*3-23} 320 165)`} className="orbit-line"/>)}
    <g className="art-float">
      {range(10).map(i=><ellipse key={i} cx="320" cy={185-i*2.5} rx="99" ry="98" className="coin"/>)}
      <circle cx="320" cy="162" r="83" className="edge"/>
      <path d="M289 117H354M289 141H354M301 117Q335 117 335 143Q335 169 299 169L343 211" fill="none" stroke="var(--base)" strokeWidth="11"/>
    </g>
    <path d="M108 184C63 56 448 342 547 206" className="edge trace"/>
    <path d="m528 210 21-7-1 22" className="edge"/>
  </>;
}

function Gestures(){
  return <>
    {range(13).map(i=><path key={i} className="orbit-line" d={`M0 ${150+i*3} Q65 ${155-i*3} 95 ${99+i*9} T207 ${168+i*2} M383 165Q436 ${90+i*11} 490 ${160+i*2} T649 ${126+i*5}`}/>)}
    <g className="art-float" transform="translate(0 2)">
      <path className="ink" d="M231 290L223 246Q202 228 192 199L163 138Q158 119 175 119Q185 119 210 155L200 75Q198 59 210 57Q225 55 229 74L245 133L247 42Q247 25 262 26Q275 27 275 44L281 127L303 55Q309 38 322 43Q335 48 329 66L313 145L343 96Q353 80 366 88Q378 96 369 113L336 190Q323 226 298 244L306 290Z"/>
      {range(12).map(i=><path className="palm-line" key={i} d={`M${221+i*3} ${170+i*4}q${18+i*2} -${17+i*2} ${80-i*4} -${14-i}`}/>)}
    </g>
    {range(20).map(i=><rect key={i} className="ink wave-bar" x={402+i*9} y={165-9-(i*19)%55} width="5" height={18+2*((i*19)%55)} style={{animationDelay:`${-i*.17}s`}}/>)}
  </>;
}

function Outage(){
  return <>
    {range(7).map(i=><circle key={i} className="orbit-line" cx="322" cy="164" r={29+i*31}/>)}
    {range(12).map(i=><g key={i} transform={`translate(322,164) rotate(${i*30})`}>
      <path d="M0 0V-84L-21 -126M0 -84L28 -135" className="edge"/>
      <circle cy="-84" r="5" className="ink"/><circle cx="-21" cy="-126" r="4" className="ink"/><circle cx="28" cy="-135" r="3" className="ink"/>
      <path d="M0 0V-84L-21 -126" stroke="var(--flash)" className="pulse" style={{animationDelay:`${-i*.24}s`}}/>
    </g>)}
    <circle cx="322" cy="164" r="22" fill="var(--flash)"/>
    <path d="M322 151v15m0 5v5" stroke="var(--base)" strokeWidth="5"/>
  </>;
}

function Antarctic(){
  return <>
    <circle cx="425" cy="102" r="69" fill="var(--flash)"/>
    {range(15).map(i=><path className="ice-line" key={i} d={`M-20 ${168+i*6}L85 ${104+i*8} 123 ${139+i*6} 231 ${61+i*9} 335 ${167+i*4} 412 ${108+i*8} 451 ${129+i*8} 510 ${89+i*7} 666 ${174+i*5}V340H-20Z`}/>)}
    <path className="ink" d="M176 220L246 194H406L464 220V249H176Z"/>
    <path stroke="var(--base)" d="M204 227H436" strokeWidth="12" strokeDasharray="17 6"/>
    <path className="edge" d="M204 247V263M435 247V263M360 196V109M307 196V172"/>
    <g transform="translate(360 109)"><g className="wind">
      {[0,120,240].map(a=><path className="ink" transform={`rotate(${a})`} key={a} d="M0 0L-5 -20L1 -66L6 -29Z"/>)}
    </g></g>
    {range(36).map(i=><rect key={i} className="ink" x={(i*127)%640} y={(i*37)%112} width={i%3+2} height={i%3+2}/>)}
  </>;
}

function Steps(){
  return <>
    {range(14).map(i=><ellipse key={i} className="orbit-line" cx="305" cy={277+i*4} rx={244+i*9} ry={40+i*2}/>)}
    {range(6).map(i=><g key={i} transform={`translate(${104+i*76} ${246-i*32})`}>
      <path d="M-42 0V19L0 41L52 13V-5" className="coin"/>
      <path d="M-42 0L9 -27L52 -5L0 22Z" className="ink"/>
    </g>)}
    <g className="art-float"><path className="edge" d="M483 86V13"/><path fill="var(--flash)" d="M485 13L545 31L485 50Z"/></g>
  </>;
}

const covers={reclaim:Recovery,signlink:Gestures,cascade:Outage,station:Antarctic,stepup:Steps};

export function ProjectArt({project}:{project:Project}){
  const Cover=covers[project.id];
  return <svg viewBox="0 0 640 330" className={`project-art art-${project.id}`} aria-hidden="true">
    <Cover/>
  </svg>;
}
