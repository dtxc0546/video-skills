import {AbsoluteFill,Img,staticFile,Composition,registerRoot,useCurrentFrame,useVideoConfig} from 'remotion';
import input from '../short.json';
import campaign from '../input.json';
import {Cues} from './Local';
import {checkText,useLocalType} from './Local';
const dims:Record<string,number[]>={'16:9':[1920,1080],'9:16':[1080,1920],'4:3':[1440,1080],'3:4':[1080,1440]};
const schemes:Record<string,string[]>={volt:['#e3ff37','#fff8e7'],ivory:['#fff8e7','#ffb784'],ice:['#95f5ff','#f9fbff']};
type Props=typeof input & {info?:{width:number,height:number,frames:number}};
async function mediaInfo(id:string){
 const res=await fetch(staticFile('media/'+id+'/info.json'));
 if(!res.ok||!res.headers.get('content-type')?.includes('json'))throw Error('Media not prepared: '+id+'. Run node scripts/prepare.mjs with this media ID.');
 const info=await res.json();
 if(![info.width,info.height].every(v=>Number.isInteger(v)&&v>0))throw Error('Invalid media dimensions.');
 return info;
}
const clamp=(v:number)=>Math.min(1,Math.max(0,v));
const out=(v:number)=>1-(1-clamp(v))**4;
const type='Display, Chinese';
function Depth(p:Props){
 const frame=useCurrentFrame(),{width:w,height:h}=useVideoConfig(),ready=useLocalType();
 if(!ready||!p.info)return null;
 const {width,height,frames}=p.info,scale=Math.max(w/width,h/height),W=width*scale,H=height*scale;
 const pos={position:'absolute' as const,left:(w-W)*p.cropX,top:(h-H)*p.cropY,width:W,height:H};
 const base='media/'+p.media+'/'+(frames===1?0:frame);
 const photo=staticFile(base+'.jpg'),mask=staticFile(base+'.png');
 const [a,b]=schemes[p.palette],small=Math.min(w,h),tall=h>w;
 const band=Math.min(h*.396,w*.33),y=p.typeY*h,side=.049*w;
 const tick=frame/179;
 const ctx=document.createElement('canvas').getContext('2d')!;
 ctx.font='200px '+type;
 const fit=(s:string,m:number,size:number)=>Math.min(size,200*m/ctx.measureText(s).width);
 const label={fontFamily:type,letterSpacing:1.2,lineHeight:1,whiteSpace:'nowrap' as const};
 return <AbsoluteFill style={{background:'#061737',overflow:'hidden',fontFamily:type,color:b}}>
  <Img src={photo} style={pos}/>
  <AbsoluteFill style={{background:'linear-gradient(#02082745,transparent 65%)'}}/>
  <svg width={w} height={h} style={{position:'absolute'}}>
   <defs><clipPath id="title"><rect x={0} y={y-9} width={w} height={band+22}/></clipPath></defs>
   <g clipPath="url(#title)">
   {p.words.map((s,k)=>{
    const t=clamp((frame-70)/24),swap=t*t*(3-2*t);
    const enter=k?swap:out((frame+5)/29),leave=k?0:swap;
    const dim=ctx.measureText(s),asc=dim.actualBoundingBoxAscent,desc=dim.actualBoundingBoxDescent;
    const sy=Math.min(band/(asc+desc),1.85*(w-2*side)/dim.width),sx=Math.min((w-2*side)/dim.width,1.6*sy);
    return <g key={k} transform={`translate(${(w-sx*dim.width)/2} ${y+asc*sy+band*(1-enter-leave)*1.12}) scale(${sx} ${sy})`}>
     <text fontFamily={type} fontSize="200" fill={k?b:a}>{s}</text>
    </g>
   })}
   </g>
   {[0,1,2].map(i=><path key={i} d={`M${-w*.12+w*((tick*1.4+i*.026)%1.25)} ${h*.74}l${w*.15} ${-h*.19}`} stroke={a} strokeWidth={3+i*3} opacity={.7}/>)}
  </svg>
  <Img src={mask} style={{...pos,opacity:0}}/>
  <Img src={photo} style={{...pos,WebkitMaskImage:'url("'+mask+'")',WebkitMaskSize:'100% 100%'}}/>
  <AbsoluteFill style={{background:'linear-gradient(transparent 68%,#02061789)'}}/>
  <div style={{...label,position:'absolute',top:h*.046,left:side,right:side,display:'flex',alignItems:'center',justifyContent:'space-between',color:b}}>
    <div style={{display:'flex',alignItems:'center',gap:small*.02,fontSize:fit(p.brand,w*.4,small*.039)}}>
     <svg width={small*.064} height={small*.032} viewBox="0 0 64 32">{[0,15,30].map(i=><path key={i} fill={a} d={`M${i} 32l19 -32h12l-19 32z`}/>)}</svg>{p.brand}</div>
    <div style={{fontSize:fit(p.caption,w*.39,small*.023)}}>{p.caption}</div>
  </div>
  <div style={{position:'absolute',bottom:h*.047,left:side,right:side}}>
   <div style={{display:'flex',alignItems:'end',justifyContent:'space-between',marginBottom:small*.022}}>
    <span style={{...label,fontSize:small*.086,letterSpacing:-3,fontVariantNumeric:'tabular-nums',color:a}}>{frame<82?'01':'02'}<span style={{fontSize:small*.033,color:b,letterSpacing:0}}> / 02</span></span>
    <span style={{...label,fontSize:fit(p.brand,.59*w,small*(tall?.062:.08)),letterSpacing:-1,opacity:out((frame-126)/19),transform:'translateY('+36*(1-out((frame-126)/19))+'px)'}}>{p.brand}</span>
   </div>
   <div style={{height:4,background:'#ffffff50'}}><div style={{height:'100%',width:100*tick+'%',background:a}}/></div>
  </div>
 </AbsoluteFill>
}
registerRoot(()=> <><Composition id="DepthType" component={Depth} defaultProps={input} fps={30} durationInFrames={180} width={1920} height={1080}
 calculateMetadata={async({props})=>{
 const d=dims[props.ratio];
 if(!Array.isArray(d)||!Array.isArray(schemes[props.palette])||!/^[a-z0-9-]+$/.test(props.media))throw Error('Check media, ratio or palette');
 if(!Array.isArray(props.words)||props.words.length!==2||props.words.some(s=>s.length>12)||props.brand.length>14||props.caption.length>24)throw Error('Use 2 short titles (up to 12 chars), brand <=14 and caption <=24');
 [props.brand,props.caption,...props.words].forEach(checkText);
 if(![props.cropX,props.cropY,props.typeY].every(n=>Number.isFinite(n)&&n>=0&&n<=1)||props.typeY<.09||props.typeY>.42)throw Error('Check crop and typeY');
 const info=await mediaInfo(props.media);
 if(![1,180].includes(info.frames))throw Error('Prepare the input again');
 return {width:d[0],height:d[1],props:{...props,info}};
 }}/><Composition id="DepthType30" component={Campaign} defaultProps={campaign} width={1920} height={1080} fps={30} durationInFrames={900} calculateMetadata={meta}/></>);

type CampaignProps=typeof campaign & {info?:Props['info']};
async function meta({props}:{props:CampaignProps}){
 const d=dims[props.ratio];
 if(!Array.isArray(d)||!Array.isArray(schemes[props.palette])||!/^[a-z0-9-]+$/.test(props.media))throw Error('Check media, ratio and palette');
 if(props.brand.length>28||props.caption.length>38)throw Error('Use a brand up to 28 characters and a series label up to 38.');
 if(props.words.length!==7||props.captions.length!==7||props.words.some(x=>x.length>12)||props.captions.some(x=>x.length>32))throw Error('Use seven short titles and captions.');
 [props.brand,props.caption,...props.captions,...props.words].forEach(checkText);
 if(![props.cropX,props.cropY,props.typeY].every(n=>Number.isFinite(n)&&n>=0&&n<=1)||props.typeY<.09||props.typeY>.42)throw Error('Check crop and typeY');
 const info=await mediaInfo(props.media);
 if(![1,900].includes(info.frames))throw Error('Use a portrait or prepare 30 seconds of footage.');
 return {width:d[0],height:d[1],props:{...props,info}};
}
const beats=[0,112,224,307,438,570,686,805];
const fx:[number,'click'|'sweep'][]=beats.flatMap((v,j)=>j?[[v-25,'sweep'],[v+9,'click']]:[[10,'click']]);
function Campaign(p:CampaignProps){
 const frame=useCurrentFrame(),{width:w,height:h}=useVideoConfig(),ready=useLocalType();
 if(!ready||!p.info)return null;
 const {width,height,frames}=p.info,scale=Math.max(w/width,h/height),W=width*scale,H=height*scale;
 const pos={position:'absolute' as const,left:(w-W)*p.cropX,top:(h-H)*p.cropY,width:W,height:H};
 const base='media/'+p.media+'/'+(frames===1?0:frame);
 const photo=staticFile(base+'.jpg'),mask=staticFile(base+'.png');
 const [a,b]=schemes[p.palette],unit=Math.min(w,h),dark='#081733';
 const i=beats.filter(x=>x<=frame).length-1,t=frame-beats[i],length=(beats[i+1]||900)-beats[i];
 const palette=[a,b,dark,b,a,dark,b,a],tone=palette[i],solid=i===2||i===5;
 const accent=solid?dark:a;
 const side=.05*w,y=h*p.typeY;
 const ctx=document.createElement('canvas').getContext('2d')!;ctx.font='200px '+type;
 const fit=(s:string,m:number,size:number)=>Math.min(size,200*m/ctx.measureText(s).width);
 const mark=(x:number,cy:number,size:number,color:string)=><g fill={color} transform={`translate(${x} ${cy}) scale(${size/64})`}>{[0,15,30].map(k=><path key={k} d={`M${k} 32l19 -32h12l-19 32z`}/>)}</g>;
 const s=p.words[Math.min(i,6)],dim=ctx.measureText(s),asc=dim.actualBoundingBoxAscent,desc=dim.actualBoundingBoxDescent;
 const slide=out((t+6)/29),end=clamp((t-length+14)/14)**2;
 const sx=Math.min((w-2*side)/dim.width,1.6*Math.min(.394*h,.34*w)/(asc+desc));
 const band=Math.min(.394*h,.34*w,sx*(asc+desc)*1.85);
 const sy=band/(asc+desc);
 const title=<g transform={`translate(${(w-sx*dim.width)/2+(i%2?1-slide:0)*w} ${y+asc*sy+band*((i%2?0:1-slide)-end)*1.1}) scale(${sx} ${sy})`}>
  <text fontFamily={type} fontSize="200" vectorEffect="non-scaling-stroke">{s}</text>
 </g>;
 return <AbsoluteFill style={{background:dark,overflow:'hidden',fontFamily:type}}>
  <Cues events={fx} audio={p.audio}/>
  <Img src={photo} style={pos}/>
  <AbsoluteFill style={{background:solid?(i===2?a:'#95f5ff'):'linear-gradient(#020827ab, #02082760 42%, transparent 70%)'}}/>
  <svg width={w} height={h} style={{position:'absolute'}}>
   {[0,1,2,3].map(j=><path key={j} d={`M${-w*.4+(frame%200)/200*w*1.6+j*unit*.043} ${h}l${h*.54} ${-h*.72}`} stroke={tone} strokeWidth={4+j} opacity={.64}/>)}
   {i%2===1&&[0,1,2].map(k=><ellipse key={k} cx={w*.5} cy={h*.54} rx={w*(.44+k*.046)} ry={unit*(.22+k*.05)} transform={`rotate(${-17+9*t/length} ${w*.5} ${h*.54})`} fill="none" stroke={tone} strokeWidth={2} opacity=".6"/>)}
   <defs><clipPath id="slot"><rect x={0} y={y-6} width={w} height={band+12}/></clipPath></defs>
   <g clipPath="url(#slot)" fill={tone}>{title}</g>
  </svg>
  <Img src={mask} style={{...pos,opacity:0}}/>
  <Img src={photo} style={{...pos,filter:solid?'grayscale(1) contrast(1.13)':'none',WebkitMaskImage:'url("'+mask+'")',WebkitMaskSize:'100% 100%'}}/>
  <AbsoluteFill style={{background:'linear-gradient(transparent 60%,#061127cb 92%,#061127ef)'}}/>
  <svg width={w} height={h} style={{position:'absolute',fontFamily:type,fill:solid?dark:b}}>
   <defs><clipPath id="edge"><rect y={y-6} width={w} height={band+12}/></clipPath></defs>
   {p.outline&&<g clipPath="url(#edge)" stroke={tone} strokeWidth={unit*.0016} opacity=".68" fill="none">{title}</g>}
   {mark(side,h*.049,unit*.065,accent)}
   <text x={side+unit*.085} y={h*.049+unit*.031} fontSize={fit(p.brand,.36*w,unit*.04)}>{p.brand}</text>
   <text x={w-side} y={h*.049+unit*.031} textAnchor="end" fontSize={fit(p.caption,w*.4,unit*.026)}>{p.caption}</text>
   <g fill={b} opacity={out((t-7)/27)}>
    <text x={side} y={h*.85} fontSize={unit*.033} fill={a}>0{Math.min(i+1,7)} / 07{(p.outline||s.length<=2)?"   /   "+s:""}</text>
    <text x={side} y={h*.931} fontSize={fit(p.captions[Math.min(i,6)],w*.88,unit*.076)}>{p.captions[Math.min(i,6)]}</text>
   </g>
   <rect x={side} y={h*.956} height="5" width={(w-2*side)*frame/899} fill={a}/>
   {i===7&&<g><rect width={w} height={h} fill={dark}/>{mark(w*.5-unit*.086,h*.355,unit*.172,a)}<text x={w/2} y={h*.61} fill={b} textAnchor="middle" fontSize={fit(p.brand,w*.86,unit*.19)} opacity={out((t+2)/22)}>{p.brand}</text></g>}
   {i!==7&&<path fill={i===6?dark:palette[i+1]} d={`M${w*(1.23-1.25*end)} 0h${1.3*w}l${-w*.22} ${h}h${-1.3*w}Z`}/>}
  </svg>
 </AbsoluteFill>
}
