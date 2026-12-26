import {AbsoluteFill,Img,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {Cues,checkText,useLocalType,type Mix} from './Local';
import {layout,useScreenshot} from './Product';
import {ease} from './Motion';
import {Label} from './Label';
import type Props from '../input.json';
const text='Display, Chinese';
const center={alignItems:'center',justifyContent:'center'};
const expo=(t:number)=>1-Math.pow(1-Math.max(0,Math.min(1,t)),4);
function splitTitle(value:string){
 checkText(value);
 const ctx=document.createElement('canvas').getContext('2d')!;
 ctx.font='160px '+text;
 const measure=(s:string)=>ctx.measureText(s).width;
 const phrase=value.trim();
 const cuts=/\p{Script=Han}/u.test(phrase)
  ? Array.from(new Intl.Segmenter('zh',{granularity:'word'}).segment(phrase))
    .filter(part=>part.index>0&&part.isWordLike).map(part=>part.index)
  : Array.from(phrase).map((c,i)=>/\s/.test(c)?i:0).filter(Boolean);
 const variants=[ [phrase],...cuts.map(i=>[phrase.slice(0,i).trim(),phrase.slice(i).trim()]) ];
 const widest=(words:string[])=>Math.max(...words.map(measure));
 variants.sort((a,b)=>widest(a)-widest(b));
 const lines=measure(phrase)<780?[phrase]:variants[0];
 const size=Math.min(164,800*160/widest(lines));
 if(size<49)throw Error('Shorten headline to fit the two-line title.');
 return {lines,size};
}
function readable(hex:string){
 const rgb=[1,3,5].map(j=>parseInt(hex.slice(j,j+2),16));
 for(let i=0;i<=20;i++){
  const c=rgb.map(v=>Math.round(v+(255-v)*i/20));
  const [r,g,b]=c.map(n=>n<=10?n/3294.6:((n/255+.055)/1.055)**2.4);
  if(.2126*r+.7152*g+.0722*b>=.34)return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
 }
 return '#ffffff';
}
function Feature({value}:{value:string}){
 const ctx=document.createElement('canvas').getContext('2d')!;
 ctx.font='46px '+text;
 const width=(s:string)=>ctx.measureText(s).width;
 const words=value.trim().split(/\s+/);
 const lines=words.slice(1).map((_,i)=>[words.slice(0,i+1).join(' '),words.slice(i+1).join(' ')]);
 const max=(l:string[])=>Math.max(...l.map(width));
 const pair=lines.sort((a,b)=>max(a)-max(b))[0];
 const copy=width(value)>705&&pair?[...pair]:[value];
 const size=Math.min(46,46*652/max(copy));
 if(size<34)throw Error('Shorten this feature to two lines: '+value);
 return <div style={{fontSize:size,lineHeight:1.12,whiteSpace:'nowrap'}}>{copy.map((v,i)=><div key={i}>{v}</div>)}</div>;
}
function Mark({color,size,angle=0}:{color:string,size:number,angle?:number}){
 return <svg width={size} height={size} viewBox="-50 -50 100 100" style={{transform:`rotate(${angle}deg)`}}>
 {[0,90,180,270].map(a=><path key={a} fill={color} d="M0 -48 Q17 -17 0 -3 Q-17 -17 0 -48" transform={`rotate(${a})`}/>)}</svg>
}
export function Long({headline,screenshot,productName,website,stops,accent,hero,audio}:typeof Props){
 const clock=useCurrentFrame(),view=useVideoConfig(),im=useScreenshot(screenshot),ready=useLocalType();
 if(!im||!ready)return null;
 if(im.src!==screenshot||stops.length!==3||!/^#[0-9a-f]{6}$/i.test(accent))throw Error('Check screenshot, three stops and accent.');
 for(const s of [hero,...stops])if(![s.x,s.y].every(x=>Number.isFinite(x)&&x>=0&&x<=1))throw Error('Use normalized focus points.');
 accent=readable(accent);
 stops.forEach(s=>checkText(s.feature));
 const f=clock<=175?clock:clock<725?175+(clock-175)*100/550:clock-450;
 const index=clock<364?0:clock<560?1:2;
 const t=clock-[168,364,560][index],step=stops[index],prior=stops[index-1]||hero;
 const pan=ease(t,0,72),mix=(x:number,y:number)=>x+(y-x)*pan;
 const focusPoint={x:mix(prior.x,step.x),y:mix(prior.y,step.y)};
 const feature=step.feature;
 const {lines,size}=splitTitle(headline);
 const box=layout(view,im,focusPoint);
 const {width:w,height:h}=box;
 const px=(focusPoint.x-.5)*w,py=(focusPoint.y-.5)*h;
 const landscape=w/h>1.1,panorama=w/h>2.45;
 const pull=ease(f,84,135),open=1-pull,enter=expo(f/64),close=ease(f,295,348);
 const focus=ease(clock,168,242)*(1-close);
 const tilt=open*(1.14-.36*enter)+Math.sin(pan*Math.PI)*.17;
 const zoomLimit=Math.max(1,Math.min(1.82,im.width/w*1.25));
 const zoom=1+open*(landscape?1.13-.18*enter:.13)+focus*(zoomLimit-1)*(1-(index?.42:0)*Math.sin(pan*Math.PI))-.32*close;
 const cx=960+open*(landscape?398-px*zoom*.72:420)+focus*(Math.min(260,Math.max(-260,px*.88))-px*zoom);
 const cy=540+open*(68-90*enter)-py*zoom*(focus*.90+open*.6)+77*close;
 const targetX=cx+px*zoom,targetY=cy+py*zoom;
 const featureIn=expo((t-68)/30)*(1-ease(t,165,195));
 const side=step.x>=.5?'left':'right';
 const show=ease(f,327,366),terminal=ease(f,334,393);
 const scan=ease(f,98,164);
 const fade=1-ease(f,70,99);
 const ring=ease(t,60,90)*(1-ease(t,159,192));
 const backdrop=`radial-gradient(ellipse at ${74-24*terminal}% ${25+23*terminal}%,${accent}26,transparent 53%),radial-gradient(ellipse at 20% 80%,#172134 0%,transparent 50%),#06080e`;
 return <AbsoluteFill style={{background:backdrop,color:'#faf9f6',fontFamily:text,overflow:'hidden'}}>
  <Cues audio={audio} events={[[9,'click'],[74,'sweep'],[119,'latch'],[178,'sweep'],[237,'latch'],[373,'sweep'],[433,'latch'],[569,'sweep'],[629,'latch'],[754,'sweep'],[805,'click']]}/>
  <AbsoluteFill style={{...center,opacity:.34+.56*close}}>
   {[660,860,1070,1330].map((d,k)=><div key={d} style={{position:'absolute',width:d*1.54,height:d*.78,border:'1px solid '+accent+'31',borderRadius:'50%',transform:`rotate(${-23+k*3+terminal*9}deg)`}}/>)}
  </AbsoluteFill>
  {f<348&&<>
    <div style={{position:'absolute',left:cx-w/2,top:cy-h/2,width:w,height:h,opacity:1-close,
     transform:`perspective(2600px) rotateZ(${-8*tilt}deg) rotateY(${-22*tilt}deg) rotateX(${19*tilt}deg) scale(${zoom})`,
     borderRadius:18,boxShadow:'0 0 0 1px #ffffff52,0 5px 0 #20242c,0 44px 84px #000a,0 0 95px '+accent+'18',overflow:'hidden'}}>
     <Img src={staticFile(im.src)} style={{width:w,height:h,display:'block'}}/>
     <AbsoluteFill style={{background:`linear-gradient(115deg,transparent ${170*scan-66}%,#ffffff21 ${170*scan-40}%,transparent ${170*scan-14}%)`,borderRadius:18,boxShadow:'inset 0 1.5px 0 #ffffffa8,inset 1px 0 1px #ffffff38'}}/>
     <AbsoluteFill style={{opacity:focus*.72,background:`radial-gradient(ellipse ${Math.max(200,w*.32)}px ${Math.max(160,h*.55)}px at ${100*focusPoint.x}% ${100*focusPoint.y}%,transparent 30%,#03060dcc 100%)`}}/>
    </div>
    <AbsoluteFill style={{opacity:open,background:'linear-gradient(90deg,#05070bfd 0%,#05070bf2 25%,#05070bea 43%,#05070bc9 49%,transparent 74%),linear-gradient(0deg,#05070b8c,transparent 40%)'}}/>
    {fade>0&&<AbsoluteFill style={{justifyContent:'center',paddingLeft:126,opacity:fade,transform:`translateX(${-120*(1-fade)}px)`}}>
      <div style={{display:'flex',gap:16,alignItems:'center',marginBottom:38,color:accent}}><Mark color={accent} size={50} angle={90*enter}/><Label text={productName} size={39} width={690}/></div>
      {lines.map((line,i)=><div key={i} style={{fontSize:size,letterSpacing:'-.035em',lineHeight:1.09,color:i?accent:'#f7f7fa',transform:`translateY(${(1-expo((f-i*5)/32))*42}px)`,opacity:.55+.45*expo((f-i*5)/30)}}>{line}</div>)}
    </AbsoluteFill>}
    {ring>0&&<div style={{position:'absolute',left:targetX,top:targetY,opacity:ring,filter:"drop-shadow(0 1px 3px #030812) drop-shadow(0 0 1px #000)",transform:'translate(-50%,-50%)'}}>
      <svg width={panorama||!landscape?154:224} height={panorama||!landscape?154:224} viewBox="-110 -110 220 220" style={{transform:`scale(${1.4-.4*ring}) rotate(${45*(1-ring)}deg)`}}>
      {[0,90,180,270].map(a=><path key={a} d="M-23 -92 A95 95 0 0 1 23 -92 M0 -105 V-88" transform={`rotate(${a})`} fill="none" stroke={accent} strokeWidth="3"/>)}
      </svg></div>}
    {feature&&featureIn>0&&<div style={{position:'absolute',[side]:104,bottom:122,display:'flex',gap:22,alignItems:'center',padding:'28px 40px',borderRadius:22,border:'1px solid #ffffff42',background:'#101521f5',boxShadow:'inset 0 1px #ffffff60,0 26px 60px #0008',opacity:featureIn,transform:`translateY(${(1-featureIn)*44}px)`}}>
      <div style={{fontSize:34,color:accent}}>0{index+1}</div><Feature value={feature}/>
    </div>}
  </>}
  {f>=312&&<AbsoluteFill style={{...center,opacity:ease(f,312,339)}}>
    <div style={{position:'absolute',width:1200,height:1200,borderRadius:'50%',border:'2px solid '+accent,opacity:1-show,boxShadow:'0 0 60px '+accent+'66',transform:`scale(${1.3-1.2*ease(f,312,365)})`}}/>
    <div style={{display:'flex',alignItems:'center',gap:32,transform:`translateY(${-30*terminal}px)`}}>
      <div style={{transform:`translateX(${(1-show)*38}px) scale(${.58+.42*show})`}}><Mark size={146} color={accent} angle={90*show}/></div>
      <div style={{opacity:show,transform:`translateX(${(1-show)*48}px)`}}><Label text={productName} size={177} width={1250}/></div>
    </div>
    <div style={{position:'absolute',top:649,color:accent,opacity:terminal,transform:`translateY(${20*(1-terminal)}px)`}}><Label text={website} size={50} width={1380}/></div>
  </AbsoluteFill>}
 </AbsoluteFill>
}
