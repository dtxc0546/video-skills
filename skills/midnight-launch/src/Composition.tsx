import {AbsoluteFill,Img,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {Cues,checkText,useLocalType,type Mix} from './Local';
import {layout,useScreenshot} from './Product';
import {ease} from './Motion';
import {Label} from './Label';
type Props={productName:string,website:string,headline:string,screenshot:string,feature?:string,accent?:string,focusPoint?:{x:number,y:number},audio?:Mix};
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
function Mark({color,size,angle=0}:{color:string,size:number,angle?:number}){
 return <svg width={size} height={size} viewBox="-50 -50 100 100" style={{transform:`rotate(${angle}deg)`}}>
 {[0,90,180,270].map(a=><path key={a} fill={color} d="M0 -48 Q17 -17 0 -3 Q-17 -17 0 -48" transform={`rotate(${a})`}/>)}</svg>
}
export function Midnight({headline,screenshot,productName,website,feature='',accent='#FFB37A',focusPoint={x:.5,y:.5},audio}:Props){
 const f=useCurrentFrame(),view=useVideoConfig(),im=useScreenshot(screenshot),ready=useLocalType();
 if(!im||!ready)return null;
 if(im.src!==screenshot)throw Error('Provide a valid local screenshot.');
 if(!/^#[0-9a-f]{6}$/i.test(accent))throw Error('Use a six-digit hex accent.');
 const {lines,size}=splitTitle(headline);
 const box=layout(view,im,focusPoint);
 const {width:w,height:h}=box;
 const px=(focusPoint.x-.5)*w,py=(focusPoint.y-.5)*h;
 const landscape=w/h>1.1,panorama=w/h>2.45;
 const pull=ease(f,84,135),open=1-pull,enter=expo(f/64),close=ease(f,304,348);
 const focus=ease(f,178,239)*(1-close);
 const tilt=open*(1.14-.36*enter)-focus*.14;
 const zoomLimit=Math.max(1,Math.min(1.72,im.width/w*1.25));
 const zoom=1+open*(landscape?1.13-.18*enter:.13)+focus*(zoomLimit-1)-close*.32;
 const cx=960+open*(landscape?398-px*zoom*.72:420)+focus*(focusPoint.x>=.5?-235:235)-px*focus*zoom*.68;
 const cy=540+open*(68-90*enter)-py*zoom*(focus*.78+open*.6)+77*close;
 const targetX=cx+px*zoom,targetY=cy+py*zoom;
 const featureIn=expo((f-224)/33)*(1-ease(f,292,319));
 const side=focusPoint.x>=.5?'right':'left';
 const show=ease(f,327,366),terminal=ease(f,334,393);
 const scan=ease(f,98,164);
 const fade=1-ease(f,70,99);
 const ring=ease(f,187,220)*(1-ease(f,296,332));
 const backdrop=`radial-gradient(ellipse at ${74-24*terminal}% ${25+23*terminal}%,${accent}26,transparent 53%),radial-gradient(ellipse at 20% 80%,#172134 0%,transparent 50%),#06080e`;
 return <AbsoluteFill style={{background:backdrop,color:'#faf9f6',fontFamily:text,overflow:'hidden'}}>
  <Cues audio={audio} events={[[9,'click'],[74,'sweep'],[119,'latch'],[178,'click'],[222,'latch'],[305,'sweep'],[355,'click']]}/>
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
    <AbsoluteFill style={{opacity:open,background:'linear-gradient(90deg,#05070bfd 0%,#05070bf2 25%,#05070bb8 41%,transparent 73%),linear-gradient(0deg,#05070b8c,transparent 40%)'}}/>
    {fade>0&&<AbsoluteFill style={{justifyContent:'center',paddingLeft:126,opacity:fade,transform:`translateX(${-120*(1-fade)}px)`}}>
      <div style={{display:'flex',gap:16,alignItems:'center',marginBottom:38,color:accent}}><Mark color={accent} size={50} angle={90*enter}/><Label text={productName} size={39} width={690}/></div>
      {lines.map((line,i)=><div key={i} style={{fontSize:size,letterSpacing:'-.035em',lineHeight:1.09,color:i?accent:'#f7f7fa',transform:`translateY(${(1-expo((f-i*5)/32))*42}px)`,opacity:.55+.45*expo((f-i*5)/30)}}>{line}</div>)}
    </AbsoluteFill>}
    {ring>0&&<div style={{position:'absolute',left:targetX,top:targetY,opacity:ring,filter:"drop-shadow(0 1px 3px #030812) drop-shadow(0 0 1px #000)",transform:'translate(-50%,-50%)'}}>
      <svg width={panorama?154:224} height={panorama?154:224} viewBox="-110 -110 220 220" style={{transform:`scale(${1.4-.4*ring}) rotate(${45*(1-ring)}deg)`}}>
      {[0,90,180,270].map(a=><path key={a} d="M-23 -92 A95 95 0 0 1 23 -92 M0 -105 V-88" transform={`rotate(${a})`} fill="none" stroke={accent} strokeWidth="3"/>)}
      </svg></div>}
    {feature&&featureIn>0&&<div style={{position:'absolute',[side]:104,bottom:122,display:'flex',gap:22,alignItems:'center',padding:'28px 40px',borderRadius:22,border:'1px solid #ffffff42',background:'#101521f5',boxShadow:'inset 0 1px #ffffff60,0 26px 60px #0008',opacity:featureIn,transform:`translateY(${(1-featureIn)*44}px)`}}>
      <Mark size={45} color={accent}/><Label text={feature} size={46} width={652}/>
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
