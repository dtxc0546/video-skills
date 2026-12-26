type Colors={foreground:string,background:string,accent:string};
function light(hex:string){
 if(!/^#[0-9a-f]{6}$/i.test(hex))throw Error('Use six-digit hex colors.');
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(c=>c<.04045?c/12.92:((c+.055)/1.055)**2.4);
 return .2126*r+.7152*g+.0722*b;
}
function visible(bg:string,preferred:string,minimum:number){
 const l=light(bg),p=light(preferred);
 if((Math.max(l,p)+.05)/(Math.min(l,p)+.05)>=minimum)return preferred;
 return l>.179?'#000000':'#FFFFFF';
}
export function palette(c:Colors){
 const a=c.accent,b=c.background,f=visible(b,c.foreground,4.5);
 return [[b,f,visible(b,a,2.5)],[f,b,visible(f,a,2.5)],[a,visible(a,f,4.5),visible(a,b,2.5)]];
}
export function split(line:string,width:(s:string)=>number){
 const words=line.trim().replace(/[.。]$/,'').trim().split(/\s+/);
 if(!words[0])throw Error('Use at least one word per beat.');
 if(words.length===1)return ['',words[0]];
 const pairs=words.slice(1).map((_,i)=>[words.slice(0,i+1).join(' '),words.slice(i+1).join(' ')]);
 const score=(p:string[])=>Math.max(width(p[0])/1410,width(p[1])/1550);
 return pairs.sort((a,b)=>score(a)-score(b))[0];
}
