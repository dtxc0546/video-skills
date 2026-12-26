import type {ReactNode} from 'react';
import {interpolate,Easing} from 'remotion';
export const ease=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{
  easing:Easing.bezier(.72,0,.18,1),extrapolateLeft:'clamp',extrapolateRight:'clamp'});
export function KineticText({word,size,x,y,scale=1}:{word:string,size:number,x:number,y:number,scale?:number}){
  return <text transform={`translate(${x} ${y}) scale(${scale})`} fontSize={size} letterSpacing={-size*.012}>{word}</text>
}
export function BlurReveal({p,children}:{p:number,children:ReactNode}){
  return <g opacity={p} transform={`translate(0 ${32*(1-p)})`} style={{filter:p===1?'none':`blur(${10*(1-p)}px)`}}>{children}</g>
}
export function Transition({x,y,r,p,color}:{x:number,y:number,r:number,p:number,color:string}){
  const edge=Math.hypot(Math.max(x,1920-x),Math.max(y,1080-y));
  return p>0?<circle cx={x} cy={y} r={r+(edge-r)*p} fill={color}/>:null
}
