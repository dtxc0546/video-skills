import {palette as swatches,split} from './Readability';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {checkText,Cues,useLocalType} from './Local';
import {ease} from './Motion';
import type input from '../input.json';
const starts=[0,127,254,381,508,635,762];
const ticks:[number,'click'|'sweep'][]=starts.flatMap((a,i)=>i?[[a-25,'sweep'],[a+17,'click']]:[[13,'click']]);
export function Long({productName,website,lines,colors,audio}:typeof input){
 const f=useCurrentFrame();if(!useLocalType())return null;
 if(lines.length!==6||Object.values(colors).some(v=>!/^#[a-f0-9]{6}$/i.test(v)))throw Error('Use six lines and hex colors.');
 [productName,website,...lines].forEach(checkText);
 const id=starts.filter(s=>s<=f).length-1, t=f-starts[id],end=id===6;
 const colorsByBeat=swatches(colors);
 const palette=[...colorsByBeat,...colorsByBeat,colorsByBeat[0]];
 const [paper,ink,spot]=palette[id];
 const ctx=document.createElement('canvas').getContext('2d')!;
 ctx.font='400px Display, Chinese';
 const width=(v:string)=>ctx.measureText(v).width;
 const fit=(v:string,cap:number,space:number)=>{const size=Math.min(cap,space*400/width(v));if(size<Math.min(cap,66))throw Error('Shorten '+v);return size};
 const [head,second]=split(lines[Math.min(id,5)],width);
 const phase=(n:number)=>1-(1-Math.max(0,Math.min(1,(t+8-n)/39)))**4;
 const roll=phase(9),exit=end?0:ease(t,108,126),rad=t/127;
 const logo=(x:number,y:number,r:number)=><g transform={`translate(${x} ${y}) rotate(${f*1.75}) scale(${r})`} fill={spot}>
 {Array.from({length:12},(_,j)=><rect key={j} x={-10} y={-100} width={20} height={73} transform={'rotate('+j*30+')'}/>)}</g>;
 const fs=fit(second,head?391:420,1550),fw=width(second)*fs/400;
 const right=id%2===1;
 const compact=head&&fs<205&&fit(head,382,1410)<205;
 const baseline=head?(compact?482+fs+35:863):720;
 const dot=Math.min(39,fs*.106);
 const terminal=/[!?:;,。！？]$/.test(second);
 return <AbsoluteFill style={{background:paper}}>
 <Cues audio={audio} events={ticks}/>
 <svg width={1920} height={1080} fontFamily="Display, Chinese" fill={ink}>
 {!end?<><text x={96} y={103} fontSize={fit(productName,46,720)}>{productName}</text>
 <text x={1820} textAnchor="end" y={102} fontSize={38}>0{id+1} / 06</text>
 {logo(right?220:1700,325,1.04+.2*Math.sin(rad*6))}
 {head&&<text x={right?1820:87} textAnchor={right?'end':'start'} y={482+(1-phase(0))*95} fontSize={fit(head,382,1410)} letterSpacing='-.015em'>{head}</text>}
 <g transform={`translate(${right?1700-fw:88} ${baseline})`}>
 <g transform={id%3===1?`translate(${fw*(1-roll)/2} 0) scale(${roll})`:id%3===2?`translate(${(1-roll)*1560} 0)`:`translate(0 ${(1-roll)*650})`}>
 <text fontSize={fs}>{second}</text>{!terminal&&<circle cx={fw+dot*1.4} cy={-dot} r={dot*phase(20)} fill={spot}/>}</g></g>
 <path d="M98 989H1822" stroke={ink} opacity=".16" strokeWidth="6"/>
 <path d={`M98 989h${1724*(id+rad)/6}`} stroke={spot} strokeWidth="9"/>
 {exit>0&&<circle cx={right?1748:143+fw} cy={baseline-dot} r={exit*2270} fill={palette[id+1][0]}/>}</>:
 <g textAnchor="middle">{logo(960,252,1.1)}<text x={960} y={658+(1-phase(0))*65} fontSize={fit(productName,328,1580)}>{productName}</text>
 <text x={960} y={811} fontSize={fit(website,68,1300)} opacity={phase(15)}>{website}</text></g>}
 </svg></AbsoluteFill>
}
