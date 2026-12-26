import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {inspect,copy} from './images.mjs';
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const norm=t=>t.toLowerCase().replace(/\s+/g,' ').trim();
const center=([x,y,w,h])=>[x+w/2,y+h/2];
function locate(lines,text,near){
 const hits=lines.filter(line=>norm(line.text)===norm(text)&&line.confidence>=.5);
 if(hits.length===0)throw Error('Missing or uncertain evidence for '+text);
 if(hits.length===1)return hits[0];
 if(!near)throw Error('Ambiguous target '+text+'. Set near to a unique label.');
 const [x,y]=center(locate(lines,near).box);
 const cost=line=>{const [u,v]=center(line.box);return Math.hypot(x-u,y-v)};
 hits.sort((a,b)=>cost(a)-cost(b));
 if(cost(hits[1])-cost(hits[0])<.025)throw Error('Ambiguous proximity. Review '+text);
 return hits[0];
}
export function direct(source,story,evidence){
 const {images}=source;
 if(images.length!==3||story.shots.length!==3||new Set(story.shots.map(s=>s.file)).size!==3)throw Error('Choose three distinct shots');
 if(!['paper','night'].includes(story.theme))throw Error('Choose paper or night');
 const headline=copy(story.headline,48);
 if(/\d/.test(headline))throw Error('Keep numeric claims in supported shots.');
 const screens=story.shots.map((s,i)=>{
  if(!images.includes(s.file))throw Error('Unknown screenshot');
  const {width,height,light}=inspect(s.file);
  const digest=createHash('sha256').update(readFileSync('public/'+s.file)).digest('hex');
  const data=evidence.find(e=>e.file===s.file);
  if(!data||data.digest!==digest)throw Error('Image changed. Repeat scan and review.');
  const target=copy(s.target,24),caption=copy(s.caption,48);
  const {box}=locate(data.lines,target,s.near);
  if(!Array.isArray(s.context)||!s.context.length)throw Error('Include visible context.');
  for(const term of s.context)if(!data.lines.some(l=>norm(l.text)===norm(term)&&l.confidence>=.5))throw Error('Missing context '+term);
  if(/\d/.test(caption))throw Error('Use target for numeric claims. Keep captions qualitative.');
  const [x,y,w,h]=box;
  if(![x,y,w,h].every(Number.isFinite)||x<0||y<0||w<=0||h<=0||x+w>1.001||y+h>1.001)throw Error('Invalid evidence box');
  return {file:s.file,width,height,light,rank:i,focus:center(box),caption,target,box,digest};
 });
 return {reviewKey:createHash("sha256").update(JSON.stringify([source,story])).digest("hex"),productName:copy(source.productName,32),website:copy(source.website,48),headline,theme:story.theme,screens,audio:source.audio??{enabled:true,volume:.5}};
}
if(process.argv[1]?.endsWith('direct.mjs')){
 const plan=direct(read('sources.json'),read('direction.json'),read('out/evidence.json'));
 writeFileSync('story.json',JSON.stringify(plan,null,2)+'\n');
 console.log(plan.screens.map(s=>s.caption+'  /  '+s.target).join('\n'));
}
