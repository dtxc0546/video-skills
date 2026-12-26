import {readFileSync,realpathSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import {PNG} from 'pngjs';
import jpeg from 'jpeg-js';

export function copy(s,max){
 if(typeof s!=='string'||!s.trim()||s.length>max||!/^[ -~]+$/.test(s))throw Error('Use short English text (up to '+max+' characters).');
 return s.trim();
}
export function inspect(file){
 const root=realpathSync('public')+sep;
 if(typeof file!=='string'||!/^([a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+\.(png|jpg|jpeg)$/i.test(file))throw Error('Use a local PNG or JPEG in public/.');
 const src=realpathSync(resolve('public',file));
 if(!src.startsWith(root))throw Error('Invalid image path');
 const bytes=readFileSync(src);
 const im=/png$/i.test(file)?PNG.sync.read(bytes):jpeg.decode(bytes,{useTArray:true});
 const {width,height,data}=im;
 const bins=new Float64Array(35);
 let light=0,count=0;
 for(let y=0;y<height;y+=Math.max(1,Math.floor(height/180))){
  for(let x=0;x<width;x+=Math.max(1,Math.floor(width/240))){
   const off=(y*width+x)*4,[r,g,b]=data.subarray(off,off+3);
   const sat=Math.max(r,g,b)-Math.min(r,g,b);
   light+=(r*.21+g*.72+b*.07)/255;count++;
   bins[Math.floor(x/width*7)+7*Math.floor(y/height*5)]+=Math.max(0,sat-48)**2*(data[off+3]/255);
  }
 }
 const k=bins.indexOf(Math.max(...bins));
 return {width,height,light:light/count,x:bins[k]?(k%7+.5)/7:.5,y:bins[k]?(Math.floor(k/7)+.5)/5:.5};
}
