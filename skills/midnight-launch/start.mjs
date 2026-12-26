import {existsSync,readFileSync,realpathSync,copyFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {sep} from 'node:path';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const task=process.argv[2]||'preview';
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const ensure=(ok,message)=>{if(!ok)throw Error(message)};
const text=(s,max=120)=>typeof s==='string'&&s.trim()&&s.length<=max&&!/[\r\n]/.test(s);
const npm=(...args)=>execFileSync('npm',args,{stdio:'inherit',shell:process.platform==='win32'});
const asset=f=>{
 ensure(typeof f==='string'&&existsSync('public/'+f)&&realpathSync('public/'+f).startsWith(realpathSync('public')+sep),'Missing local asset under public/: '+f);
};
function preflight(name,short){
 const f=short?'short.json':'input.json',o=read(f);
 if(o.audio)ensure(typeof o.audio.enabled==='boolean'&&Number.isFinite(o.audio.volume)&&o.audio.volume>=0&&o.audio.volume<=1,'Set audio.enabled to true or false and volume between 0 and 1.');
 const list=(a,n,limit)=>Array.isArray(a)&&a.length===n&&a.every(s=>text(s,limit));
 if(name==='depth-type'){
  ensure(/^[a-z0-9-]+$/.test(o.media),'Use a lowercase media ID.');
  ensure(['9:16','16:9','3:4','4:3'].includes(o.ratio)&&['ice','ivory','volt'].includes(o.palette),'Check ratio and palette in '+f);
  ensure(list(o.words,short?2:7,12)&&(short||list(o.captions,7,32)),'Check title and caption counts and lengths in '+f);
  ensure(text(o.brand,short?14:28)&&text(o.caption,short?24:38),'Check brand and series label lengths.');
  ensure([o.cropX,o.cropY,o.typeY].every(x=>Number.isFinite(x)&&x>=0&&x<=1)&&o.typeY>=.09&&o.typeY<=.42,'Check cropX, cropY and typeY.');
  const prefix='media/'+o.media+'/';
  asset(prefix+'info.json');
  const {frames}=read('public/'+prefix+'info.json');
  ensure([1,short?180:900].includes(frames),'Prepare the correct duration for this cut.');
  for(let i=0;i<frames;i++)for(const ext of ['jpg','png'])asset(prefix+i+'.'+ext);
 }else{
  ensure(text(o.productName)&&text(o.website),'Enter a product name and website.');
  const hex=s=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s);
  if(name==='type-motion'){
   ensure(list(o.lines,short?3:6,80)&&o.lines.every(s=>s.trim().replace(/[.。]$/,'').trim()),'Check lines in '+f+'. Use '+(short?3:6)+' nonempty phrases.');
   ensure(['foreground','background','accent'].every(k=>hex(o.colors?.[k])),'Use three #RRGGBB colors.');
  }else{
   asset(o.screenshot);
   const point=p=>p&&[p.x,p.y].every(x=>Number.isFinite(x)&&x>=0&&x<=1);
   ensure(text(o.headline)&&hex(o.accent),'Check headline and accent color.');
   ensure(short?point(o.focusPoint):point(o.hero)&&Array.isArray(o.stops)&&o.stops.length===3&&o.stops.every(s=>point(s)&&text(s.feature)),'Check the focus points and labels in '+f);
  }
 }
 console.log('Input check passed for '+f);
}
try{
 ensure(Number(process.versions.node.split('.')[0])>=20,'Install Node.js 20 or newer with npm.');
 const pkg=read('package.json');
 const targets={preview:'preview.mp4',render:pkg.name+'-30.mp4',short:'short.mp4',cover:'cover.png',story:'story.mp4',tour:'tour.mp4'};
 ensure(['check','preview','render','short','cover','story','tour'].includes(task)&&(task==='check'||pkg.scripts[task]),'Choose check, preview, render, short or cover. Midnight Launch also supports story and tour.');
 if(!['story','tour'].includes(task))preflight(pkg.name,task==='short');
 if(task==='check')process.exit(0);
 if(!existsSync('node_modules/@remotion/cli/package.json'))npm('ci','--no-audit','--no-fund');
 npm('run','check');
 const file='out/'+targets[task];
 if(existsSync(file)){
  const saved='out/history/'+Date.now()+'-'+targets[task];
  mkdirSync('out/history',{recursive:true});copyFileSync(file,saved);
  console.log('Previous export copied to '+saved);
 }
 npm('run',task);
 ensure(existsSync(file),'Expected export missing. Inspect the render log.');
 console.log('Saved '+realpathSync(file));
}catch(error){
 console.error('Could not finish '+task+'. '+error.message);
 if(error.status)console.error('Check the first error above. Run node setup.mjs --repair if dependencies are incomplete.');
 process.exitCode=1;
}
