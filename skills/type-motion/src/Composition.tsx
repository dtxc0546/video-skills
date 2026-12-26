import {palette,split} from './Readability';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {Cues,checkText,useLocalType} from './Local';
import {KineticText,BlurReveal,Transition,ease} from './Motion';
import type input from '../short.json';

function fit(word:string,max:number,space:number,min:number){
  checkText(word);
  const ctx=document.createElement('canvas').getContext('2d')!;
  ctx.font='500px Display, Chinese';
  const ratio=ctx.measureText(word).width/500-.012*(word.length-1);
  const size=Math.min(max,space/ratio);
  if(size<min) throw Error('Shorten this text: '+word);
  return {word,size,width:ratio*size};
}
export function TypeMotion({lines,colors,website,productName,audio}:typeof input){
  const f=useCurrentFrame();
  const {durationInFrames,fps}=useVideoConfig();
  if(!useLocalType())return null;
  if(durationInFrames!==450||fps!==30||lines.length!==3)throw Error('Expected 3 lines, 450 frames at 30 fps');
  const i=f<120?0:f<300?1:2;
  const t=f-[0,120,300][i];
  const ctx=document.createElement('canvas').getContext('2d')!;
  ctx.font='200px Display, Chinese';
  const [head,tail]=split(lines[i],v=>ctx.measureText(v).width);
  const a=head?fit(head,420,1390,80):null,b=fit(tail,420,i===2?1170:1550,80);
  const [bg,fg,spot]=palette(colors)[i];
  const brand=fit(productName.trim(),94,412,30),site=fit(website.trim(),44,412,18);
  const rise=ease(t,i===0?12:10,i===0?43:37);
  const overshoot=Math.min(.15,1640/b.width-1);
  const zoom=.30+(.70+overshoot)*ease(t,8,67)-overshoot*ease(t,69,103);
  const scale=i===1?zoom:1;
  const x=i===1?960-b.width*scale/2:94;
  const r=.102*b.size,dx=x+b.width+1.35*r,dy=(head?845:700)-r;
  const pop=ease(t,i===1?106:39,i===1?123:56);
  // Keep the wipe moving until the cut, even when a phrase is very short.
  const wipeStart=i===0?104:163;
  const cut=i===0?120:180;
  const exit=i===2?0:Math.pow(Math.max(0,(t-wipeStart)/(cut-wipeStart)),1.45);
  const spin=i===2?ease(t,0,93):t/140;
  return <AbsoluteFill style={{background:bg}}>
    <Cues audio={audio} events={[[45,"click"],[94,"sweep"],[230,"click"],[274,"sweep"],[345,"click"]]}/>
    <svg viewBox="0 0 1920 1080" fill={fg} fontFamily="Display, Chinese">
      <defs><clipPath id="lower"><rect y="480" width="1920" height="470"/></clipPath></defs>
      <g transform={`translate(1720 200) rotate(${spin*90})`} fill={spot}>
        {Array.from({length:12},(_,k)=><rect key={k} x="-13" y="-110" width="26" height="83" transform={`rotate(${30*k})`}/>)}
      </g>
      {a&&<KineticText {...a} x={94+(i===0?0:(1-ease(t,0,19))*-1530)} y={390}/>}
      <g clipPath={i===1||!head?undefined:'url(#lower)'}>
        <KineticText {...b} x={x} y={(head?845:700)+(i===1?Math.max(0,zoom-1)*260:650*(1-rise))} scale={scale}/>
      </g>
      {!/[!?:;,。！？]$/.test(tail)&&<circle cx={dx} cy={dy-150*(1-pop)} r={r*pop} fill={spot}/>}
      <g transform="translate(112 983)">
        {[0,1,2].map(k=><rect key={k} x={k*66} width="54" height="9" fill={i===k?spot:fg}/>)}
      </g>
      {i===2&&<BlurReveal p={ease(t,45,82)}>
        <KineticText {...brand} x={1810-brand.width} y={908}/>
        <KineticText {...site} x={1810-site.width} y={984}/>
      </BlurReveal>}
      <Transition x={dx} y={dy} r={r} p={exit} color={palette(colors)[(i+1)%3][0]}/>
    </svg>
  </AbsoluteFill>
}
