import {PNG} from 'pngjs';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const id=process.argv[2];
if(!id||!/^[a-z0-9-]+$/.test(id))throw Error('Use a prepared media ID.');
const folder=fileURLToPath(new URL('../public/media/'+id+'/',import.meta.url));
const {frames}=JSON.parse(readFileSync(folder+'info.json','utf8'));
if(![1,180,900].includes(frames))throw Error('Unexpected frame count.');
const warnings=[],changes=[],areas=[];
let previous;
for(let frame=0;frame<frames;frame++){
 if(!existsSync(folder+frame+'.jpg'))throw Error('Missing photo at frame '+frame);
 const {width,height,data}=PNG.sync.read(readFileSync(folder+frame+'.png'));
 if(previous&&(width!==previous.width||height!==previous.height))throw Error('Mask size changed at '+frame);
 let area=0,difference=0;
 for(let j=3;j<data.length;j+=4){
  area+=data[j];
  if(previous)difference+=Math.abs(data[j]-previous.data[j]);
 }
 const fraction=area/(255*width*height),delta=difference/(255*width*height);
 areas.push(fraction);
 if(previous)changes.push({frame,seconds:+(frame/30).toFixed(3),delta:+delta.toFixed(5)});
 if(fraction<.015||fraction>.98||delta>.12)warnings.push(frame);
 previous={width,height,data};
}
console.log(JSON.stringify({id,frames,minCoverage:Math.min(...areas),maxCoverage:Math.max(...areas),warnings,largestChanges:changes.sort((a,b)=>b.delta-a.delta).slice(0,5)},null,2));
if(warnings.length)process.exitCode=2;
