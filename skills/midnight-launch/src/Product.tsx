import {AbsoluteFill,Img,staticFile,useCurrentFrame,useVideoConfig,continueRender,delayRender,cancelRender,getStaticFiles} from 'remotion';
import {useState,useEffect,type ReactNode} from 'react';
import {ease} from './Motion';

type Point={x:number,y:number};
type Box={width:number,height:number};
type Layer={children:ReactNode};
export function AmbientBackground(){
 const f=useCurrentFrame();
 return <AbsoluteFill style={{background:`radial-gradient(ellipse at ${30+25*Math.sin(f/100)}% 0%,#776acf,transparent 60%), radial-gradient(ellipse at 95% 100%,#31487a,transparent 55%),#0d0c21`}}/>;
}
export function useScreenshot(path:string){
 const src=path;
 if(!getStaticFiles().some(file=>file.name===src))throw Error('Screenshot not found under public/: '+src);
 const [handle]=useState(()=>delayRender('Measure screenshot'));
 const [box,setBox]=useState<Box>();
 useEffect(()=>{

  const im=new Image();
  im.onload=()=>{if(!im.naturalWidth||!im.naturalHeight)return cancelRender(Error('Empty screenshot'));
   setBox({width:im.naturalWidth,height:im.naturalHeight})};
  im.onerror=()=>cancelRender(Error('Cannot decode '+src));
  im.src=staticFile(src);
  return ()=>{im.onload=null;im.onerror=null};
 },[src]);
 useEffect(()=>{if(box)continueRender(handle)},[box,handle]);
 return box?{src,...box}:null;
}
export function layout(view:Box,image:Box,focus:Point={x:.5,y:.5},zoom=1){
 if(![focus.x,focus.y].every(v=>Number.isFinite(v)&&v>=0&&v<=1)||zoom<1)throw Error('Use normalized focus coordinates and zoom >= 1');
 const scale=Math.min(view.width*.82/image.width,view.height*.80/image.height);
 const width=image.width*scale,height=image.height*scale;
 const clamp=(value:number,size:number,screen:number)=>{
  const limit=Math.max(0,(size*zoom-screen*.82)/2);
  return Math.max(-limit,Math.min(limit,value));
 };
 return {width,height,zoom,point:{x:focus.x*width,y:focus.y*height},
  dx:clamp((.5-focus.x)*width*zoom,width,view.width),
  dy:clamp((.5-focus.y)*height*zoom,height,view.height)};
}
export function CameraMove({geometry:g,children}:{geometry:ReturnType<typeof layout>}&Layer){
 return <AbsoluteFill style={{alignItems:'center',justifyContent:'center',transform:`translate(${g.dx}px,${g.dy}px) scale(${g.zoom})`}}>{children}</AbsoluteFill>;
}
export function PerspectiveCard({amount,children}:Layer&{amount:number}){
 return <div style={{transform:`perspective(2600px) rotateY(${-15*amount}deg) rotateX(${8*amount}deg)`}}>{children}</div>;
}
export function ProductFrame({src,width,height,children}:Layer&Box&{src:string}){
 return <div style={{position:'relative',width,height,borderRadius:22,background:'#12141e',boxShadow:'0 0 0 2px #ffffff55,0 35px 90px #06051699'}}>
  <Img src={staticFile(src)} style={{width,height,borderRadius:22,display:'block'}}/>{children}
 </div>
}
export function CursorFocus({point,progress,click,origin}:{point:Point,origin:Point,progress:number,click:number}){
 const p=ease(progress,0,1);
 return <svg width="130" height="130" viewBox="-65 -65 130 130" style={{position:'absolute',left:origin.x+(point.x-origin.x)*p-65,top:origin.y+(point.y-origin.y)*p-65,opacity:Math.min(1,progress*6)}}>
 <circle r={6+52*click} stroke="#a5ffe2" strokeWidth={2} fill="none" opacity={click>0?1-click:0}/>
 <path d="M0 0L6 33L13 23L22 39L29 35L20 19L33 18Z" fill="white" stroke="#111625" strokeWidth={2} strokeLinejoin="round"/>
 </svg>
}
