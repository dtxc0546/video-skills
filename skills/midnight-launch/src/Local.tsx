import {Audio,Sequence,staticFile,delayRender,continueRender,cancelRender} from 'remotion';
import {useEffect,useState} from 'react';
import coverage from '../public/fonts/coverage.json';
const fonts=[['Display','title'],['Chinese','zh']].map(([family,file])=>new FontFace(family,`url("${staticFile('fonts/'+file+'.woff2')}")`));
let loading:Promise<void>|undefined;
export function useLocalType(){
 const [handle]=useState(()=>delayRender('Local typography'));
 const [ready,setReady]=useState(false);
 useEffect(()=>{
  loading??=Promise.all(fonts.map(font=>font.load())).then(faces=>{faces.forEach(face=>document.fonts.add(face))});
  loading.then(()=>setReady(true)).catch(cancelRender);
 },[]);
 useEffect(()=>{if(ready)continueRender(handle)},[ready,handle]);
 return ready;
}
export function checkText(text:string){
 const missing=Array.from(text).filter(c=>!/[ -~]/.test(c)&&!coverage.includes(c));
 if(!text.trim()||missing.length)throw Error('Empty text or missing glyphs: '+missing.join(''));
}
export type Mix={enabled:boolean,volume:number};
export function Cues({audio,events}:{audio?:Mix,events:[number,'click'|'sweep'|'latch'][]}){
 if(!audio?.enabled)return null;
 if(!Number.isFinite(audio.volume)||audio.volume<0||audio.volume>1)throw Error('Volume must be in [0,1]');
 return <>{events.map(([from,file])=><Sequence key={from} from={from} durationInFrames={30} layout="none">
   <Audio src={staticFile('sfx/'+file+'.wav')} volume={audio.volume}/>
 </Sequence>)}</>;
}
