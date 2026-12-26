import {AbsoluteFill,Img,staticFile,useCurrentFrame} from 'remotion';
import {useLocalType,Cues,checkText} from './Local';
import {ease} from './Motion';
import type data from '../tour.json';

const font='Display, Chinese';
const lim=(n:number)=>Math.max(-1,Math.min(n,1));
function Lines({value,max,size}:{value:string,max:number,size:number}){
 checkText(value);
 const ctx=document.createElement('canvas').getContext('2d')!;
 ctx.font='200px '+font;
 const width=(v:string)=>ctx.measureText(v).width;
 const words=value.split(' ');
 const candidates=words.map((_,i)=>[words.slice(0,i+1).join(' '),words.slice(i+1).join(' ')].filter(Boolean));
 const cost=(q:string[])=>Math.max(...q.map(width));
 const lines=width(value)*size/200<max?[value]:candidates.sort((a,b)=>cost(a)-cost(b))[0];
 const fitted=Math.min(size,200*max/cost(lines));
 if(fitted<28)throw Error('Shorten this copy: '+value);
 return <div style={{fontSize:fitted,letterSpacing:'-.047em',lineHeight:1.02,whiteSpace:'nowrap'}}>{lines.map((s,j)=><div key={j}>{s}</div>)}</div>
}
type Shot=(typeof data)['screens'][number] & {target?:string,box?:number[]};
type TourProps=Omit<typeof data,'screens'> & {screens:Shot[]};
export function Tour(p:TourProps){
 const f=useCurrentFrame(),ready=useLocalType();
 if(!ready)return null;
 const paper=p.theme==='paper',ink=paper?'#103c48':'#f7f8ee',accent=paper?'#de491c':'#b4eecc';
 const enter=ease(f,0,65),open=1-ease(f,75,144),exit=ease(f,716,795);
 const track=ease(f,276,357)+ease(f,496,577);
 const stage=(i:number)=>ease(f,97+i*220,149+i*220)*(1-ease(f,276+i*220,317+i*220));
 const mark=(size:number)=><svg width={size} height={size} viewBox="0 0 100 100">{[0,1,2].map(i=><path key={i} d={`M6 ${37+i*17}c30 -38 55 27 88 -12`} stroke={accent} strokeWidth={11} fill="none"/>)}</svg>;
 return <AbsoluteFill style={{fontFamily:font,color:ink,overflow:'hidden',background:paper?'#f5f3e9':'#07181e'}}>
  <Cues audio={p.audio} events={[[6,'click'],[78,'sweep'],[143,'latch'],[209,'click'],[284,'sweep'],[350,'latch'],[429,'click'],[504,'sweep'],[570,'latch'],[649,'click'],[726,'sweep'],[802,'latch']]}/>
  <svg width="1920" height="1080" style={{position:'absolute',opacity:.23}}>
   <g transform={`translate(${1390-track*165} ${560+exit*350}) rotate(${-30+f*.017})`}>
   {Array.from({length:26},(_,k)=><ellipse key={k} rx={305+37*k} ry={185+21*k} stroke={ink} fill="none" strokeWidth={k%5===0?2:1}/>)}</g>
  </svg>
  <AbsoluteFill style={{opacity:1-exit,transform:`translateY(${-1100*exit}px)`}}>
   <div style={{position:'absolute',left:102,top:74,display:'flex',gap:18,alignItems:'center'}}>{mark(72)}<Lines value={p.productName} max={505} size={46}/></div>
   {p.screens.map((s,i)=>{
    const d=i-track,r=Math.min(1,Math.abs(d)),portrait=s.width<s.height;
    const scale=Math.min(1120/s.width,865/s.height),w=s.width*scale,h=s.height*scale;
    const push=ease(f,156+220*i,230+220*i)*(1-ease(f,252+220*i,320+220*i));
    const zoom=1+.29*push+open*(.48-.17*enter)-.26*Math.sin(Math.PI*r);
    const x=1300+1120*d+open*270-(s.focus[0]-.5)*w*push*(s.box?.74:.32);
    const bw=s.box?s.box[2]*w+24:105,bh=s.box?s.box[3]*h+19:105;
    const y=540+85*Math.sin(r*Math.PI)-(s.focus[1]-.5)*h*push*.48;
    return <div key={i} style={{position:'absolute',left:x-w/2,top:y-h/2,width:w,height:h,opacity:1-ease(r,.45,.84),
     transform:`perspective(3000px) rotateY(${-19*open+lim(d)*24}deg) rotateZ(${-open*(8-4*enter)+lim(d)*5}deg) scale(${zoom})`,
     borderRadius:portrait?42:20,overflow:'hidden',background:'#fff',boxShadow:'0 0 0 2px #103c4821,0 6px 0 #123f4744,0 34px 60px #032b3b38'}}>
     <Img src={staticFile(s.file)} style={{width:'100%',height:'100%',objectFit:'contain'}}/>
     <div style={{position:'absolute',top:s.focus[1]*h,left:s.focus[0]*w,width:bw,height:bh,border:'3px solid '+accent,borderRadius:s.box?10:'50%',transform:`translate(-50%,-50%) scale(${1.65-push*.65})`,opacity:ease(push,.53,1),boxShadow:s.box?'0 0 0 2px #083a42,0 0 0 2400px #0018295c':'0 0 0 4px #fff9,0 0 0 2400px #102c3924'}}/>
    </div>
   })}
   <AbsoluteFill style={{background:`linear-gradient(90deg,${paper?'#f5f3e9':'#07181e'} 29%,transparent 39%)`,opacity:.93,maskImage:'linear-gradient(transparent 13%,black 26%,black 77%,transparent 94%)'}}/>
   <div style={{position:'absolute',left:103,top:365,opacity:open,transform:`translateY(${(1-enter)*60}px)`}}><Lines value={p.headline} max={705} size={149}/></div>
   {p.screens.map((s,i)=><div key={i} style={{position:'absolute',left:105,top:s.target?305:365,opacity:stage(i),transform:`translateY(${(1-stage(i))*55}px)`}}>
    <div style={{font:'bold 28px monospace',letterSpacing:3,color:accent,marginBottom:30}}>0{i+1} / 03</div>
    <Lines value={s.caption} max={535} size={s.target?84:100}/>
    {s.target&&<div style={{position:'absolute',top:283,width:510,borderTop:'2px solid '+accent+'55',paddingTop:30,color:accent,opacity:ease(f,173+i*220,213+i*220),transform:`translateY(${32*(1-ease(f,173+i*220,213+i*220))}px)`}}>
     <Lines value={s.target} max={500} size={134}/>
    </div>}
   </div>)}
   <div style={{position:'absolute',top:931,left:105,width:470,height:5,background:ink+'33'}}><div style={{width:(100*Math.min(1,f/716))+'%',height:5,background:accent}}/></div>
  </AbsoluteFill>
  <AbsoluteFill style={{justifyContent:'center',alignItems:'center',gap:26,opacity:ease(f,729,781),transform:`translateY(${(1-ease(f,728,800))*145}px)`}}>
   {mark(145)}<Lines value={p.productName} max={1300} size={178}/><div style={{color:ink,opacity:ease(f,794,842)}}><Lines value={p.website} max={1050} size={49}/></div>
  </AbsoluteFill>
 </AbsoluteFill>;
}
