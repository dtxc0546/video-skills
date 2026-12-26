import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {inspect} from './images.mjs';
const story=JSON.parse(readFileSync('story.json','utf8'));
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const refs=JSON.parse(readFileSync('direction.json','utf8'));
const sources=JSON.parse(readFileSync('sources.json','utf8'));
if(story.reviewKey!==createHash("sha256").update(JSON.stringify([sources,refs])).digest("hex"))throw Error("Brief changed. Repeat review and run direct again.");
const cards=story.screens.map((s,i)=>{
 const {width,height}=inspect(s.file);
 const ref=refs.shots[i];
 if(ref.target!==s.target||ref.file!==s.file||ref.caption!==s.caption||!sources.images.includes(s.file))throw Error('Direction changed. Run direct again.');
 const bytes=readFileSync('public/'+s.file);
 if(createHash('sha256').update(bytes).digest('hex')!==s.digest)throw Error('Source changed. Scan and review the new screenshots.');
 const [x,y,w,h]=s.box;
 const mime=s.file.toLowerCase().endsWith('.png')?'png':'jpeg';
 return `<article><small>0${i+1} &nbsp; / &nbsp; ${[7.7,15.5,22.5][i]} s</small><h2>${esc(s.caption)}</h2>
 <strong>${esc(s.target)}</strong><div class="image"><div style="aspect-ratio:${width}/${height};max-width:${340*width/height}px"><img alt="Source screen ${i+1}" src="data:image/${mime};base64,${bytes.toString('base64')}"><i style="left:${100*x}%;top:${100*y}%;width:${w*100}%;height:${h*100}%"></i></div></div>
 <p>${ref.context.map(esc).join(' &nbsp; / &nbsp; ')}</p><small>${esc(s.file)}</small></article>`;
});
mkdirSync('out',{recursive:true});
writeFileSync('out/review.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Shot review</title>
<style>*{box-sizing:border-box}body{font:16px system-ui;background:#07181e;color:#f7f8ee;margin:4vw}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(345px,100%),1fr));gap:18px}h1{font-size:clamp(44px,6vw,88px);letter-spacing:-.06em;margin:14px 0 36px}article{border:1px solid #365457;border-radius:16px;padding:24px;background:#10272e;overflow-wrap:anywhere}small{font:14px monospace;color:#b4eecc}h2{font-size:26px;min-height:72px;letter-spacing:-.03em}strong{color:#b4eecc;font-size:38px}.image{height:360px;display:grid;place-items:center;margin:18px 0;background:#061519;border-radius:12px;overflow:hidden}.image div{position:relative;width:100%}img{display:block;width:100%}i{position:absolute;outline:3px solid #ff6335;outline-offset:3px;box-shadow:0 0 0 900px #06151944}p{font-size:15px}</style>
<small>${esc(story.productName)}　 /　 SHOT REVIEW　 /　 30 SECONDS</small><h1>${esc(story.headline)}</h1><main>${cards.join('')}</main><p>Review each highlighted value in context. Open the full-size source before approval. This file embeds the screenshots. Keep it private.</p></html>`);
