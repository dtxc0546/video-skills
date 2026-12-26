import {chromium} from 'playwright-core';
import {existsSync,readFileSync,mkdirSync,writeFileSync,mkdtempSync,rmSync,renameSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,extname,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const seconds=Number(process.argv[5]||30);
if(![30,6].includes(seconds))throw Error('Choose 6 or 30 seconds');
const file=resolve(process.argv[2]||''),key=process.argv[3]||'custom',start=Number(process.argv[4]||0);
if(!/^[a-z0-9-]+$/.test(key)||!Number.isFinite(start)||start<0)throw Error('Use a lowercase ID and start seconds >=0');
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const dest='public/media/'+key;
if(existsSync(dest))throw Error('Choose a new ID. Already exists: '+dest);
const ext=extname(file).toLowerCase(),movie=ext==='.mp4';
if(!['.jpg','.jpeg','.png','.mp4'].includes(ext))throw Error('Expected a local JPG, PNG or MP4');
if(!existsSync(file))throw Error('Input file not found. Check the absolute path.');
const media=readFileSync(file);
const model='.cache/model.tflite';
mkdirSync('.cache',{recursive:true});mkdirSync('public/media',{recursive:true});
async function download(){
 const response=await fetch('https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/1/selfie_segmenter.tflite',{signal:AbortSignal.timeout(60000)});
 if(!response.ok)throw Error('Model download failed. Check connectivity and retry.');
 return Buffer.from(await response.arrayBuffer());
}
const bytes=existsSync(model)?readFileSync(model):await download();
if(createHash('sha256').update(bytes).digest('hex')!=='191ac9529ae506ee0beefa6b2c945a172dab9d07d1e802a290a4e4038226658b')throw Error('Model integrity check failed');
writeFileSync(model,bytes);
const base='node_modules/@mediapipe/tasks-vision/';
const browser=await chromium.launch({...(process.env.VSF_CHROME?{executablePath:process.env.VSF_CHROME}:{channel:'chrome'}),headless:true});
const tmp=mkdtempSync('.cache/prepare-');
try{
const page=await browser.newPage();
await page.route('**/*',route=>{
 const path=new URL(route.request().url()).pathname;
 if(path==='/')return route.fulfill({body:'<!doctype html><body></body>',contentType:'text/html'});
 if(path==='/model')return route.fulfill({body:bytes});
 if(path==='/media')return route.fulfill({body:media});
 if(/^\/(vision_bundle.mjs|wasm\/vision_wasm_[\w]+\.(js|wasm))$/.test(path))return route.fulfill({path:base+path.slice(1),contentType:path.endsWith('wasm')?'application/wasm':'text/javascript'});
 return route.abort();
});
await page.goto('http://localhost/');
await page.exposeFunction('save',(i,base,mask)=>{
 for(const [suffix,data] of [['jpg',base],['png',mask]])writeFileSync(join(tmp,i+'.'+suffix),Buffer.from(data.split(',')[1],'base64'));
 if(i%30===0)console.log('Frame',i);
});
const stats=await page.evaluate(async({movie,start,seconds})=>{
 const {FilesetResolver,ImageSegmenter}=await import('/vision_bundle.mjs');
 const vision=await FilesetResolver.forVisionTasks('/wasm');
 const seg=await ImageSegmenter.createFromOptions(vision,{baseOptions:{modelAssetPath:'/model'},runningMode:movie?'VIDEO':'IMAGE',outputConfidenceMasks:true,outputCategoryMask:false});
 const src=document.createElement(movie?'video':'img');
 const loaded=new Promise((ok,fail)=>{src[movie?'onloadeddata':'onload']=ok;src.onerror=()=>fail(Error('Media decode failed. Use H.264 or JPEG/PNG.'))});
 src.muted=true;src.src=URL.createObjectURL(await (await fetch('/media')).blob());await loaded;
 if(movie&&src.duration-start<seconds-.001)throw Error('Source is shorter than the requested duration');
 const w=src.videoWidth||src.naturalWidth,h=src.videoHeight||src.naturalHeight,scale=Math.min(1,2160/Math.max(w,h));
 const c=document.createElement('canvas');c.width=Math.round(w*scale);c.height=Math.round(h*scale);
 const ctx=c.getContext('2d'),m=document.createElement('canvas');m.width=Math.round(c.width*640/Math.max(c.width,c.height));m.height=Math.round(c.height*640/Math.max(c.width,c.height));
 const a=m.getContext('2d'),pixels=a.createImageData(m.width,m.height);
 const fractions=[];
 for(let i=0;i<(movie?seconds*30:1);i++){
  if(movie){await new Promise((ok,fail)=>{src.onseeked=ok;src.onerror=fail;src.currentTime=start+(i+.1)/30})}
  ctx.drawImage(src,0,0,c.width,c.height);a.drawImage(c,0,0,m.width,m.height);
  const result=movie?seg.segmentForVideo(m,i*1000/30):seg.segment(m);
  const arr=result.confidenceMasks[0].getAsFloat32Array();
  let sum=0;
  for(let j=0;j<arr.length;j++){
    const v=Math.min(1,Math.max(0,(arr[j]-.28)/.42));pixels.data[4*j+3]=255*v*v*(3-2*v);sum+=v;
  }
  fractions.push(sum/arr.length);result.close();a.putImageData(pixels,0,0);
  await window.save(i,c.toDataURL('image/jpeg',.975),m.toDataURL('image/png'));
 }
 return {width:c.width,height:c.height,frames:fractions.length,mean:fractions.reduce((a,b)=>a+b,0)/fractions.length,min:Math.min(...fractions),max:Math.max(...fractions)};
},{movie,start,seconds});
console.log(stats);
if(stats.mean<.015||stats.mean>.98)throw Error('Subject not isolated. Try a clearer single-person shot.');
writeFileSync(join(tmp,'info.json'),JSON.stringify(stats));renameSync(tmp,dest);
console.log('Set media in input.json to',key);
}finally{await browser.close();rmSync(tmp,{recursive:true,force:true})}
