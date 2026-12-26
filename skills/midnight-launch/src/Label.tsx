import {checkText,useLocalType} from './Local';
export function Label({text,size,width=1650}:{text:string,size:number,width?:number}){
 if(!useLocalType())return null;
 checkText(text);
 const ctx=document.createElement('canvas').getContext('2d')!;
 ctx.font='200px Display, Chinese';
 const fit=Math.min(size,width*200/ctx.measureText(text).width);
 if(fit<Math.min(size,40))throw Error('Shorten the copy: '+text);
 return <div style={{fontFamily:'Display, Chinese',fontSize:fit,letterSpacing:'-.018em',lineHeight:1.15,whiteSpace:'nowrap'}}>{text}</div>
}
