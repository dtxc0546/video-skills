// Mix a local recording with an existing export. Never upload or copy the source to public/.
import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {basename,join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
const [video,track,level='0.28']=process.argv.slice(2);
const gain=Number(level);
if(!video||!track||!Number.isFinite(gain)||gain<=0||gain>1)throw Error('Usage: node scripts/music.mjs out/preview.mp4 "/path/to/music.wav" 0.28');
const movie=resolve(video),music=resolve(track);
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
if(!existsSync(movie)||!existsSync(music))throw Error('Both inputs must exist locally.');
const cli='node_modules/@remotion/cli/remotion-cli.js';
const run=(...args)=>execFileSync(process.execPath,[cli,...args],{maxBuffer:32*1024*1024});
const probe=f=>JSON.parse(run('ffprobe','-v','error','-show_streams','-of','json',f)).streams;
const streams=probe(movie),v=streams.find(s=>s.codec_type==='video');
const seconds=Number(v?.duration);
if(!Number.isFinite(seconds)||seconds<=0||seconds>31)throw Error('Expected a Skill export up to 31 seconds.');
const dir=mkdtempSync(join(tmpdir(),'VSF audio '));
try{
 const samples=Math.round(seconds*48000)*2;
 function decode(f,id){
  const path=join(dir,id+'.wav');
  run('ffmpeg','-v','error','-i',f,'-vn','-t',String(seconds),'-ar','48000','-ac','2','-c:a','pcm_s16le',path);
  const wav=readFileSync(path);
  const start=wav.indexOf('data',36)+8;
  if(start<44||wav.toString('ascii',0,4)!=='RIFF')throw Error('Cannot read decoded WAV.');
  return wav.subarray(start);
 }
 const bed=decode(music,'bed');
 if(bed.length<samples*2-4800)throw Error('Choose a recording at least as long as the video.');
 const fx=streams.some(s=>s.codec_type==='audio')?decode(movie,'fx'):Buffer.alloc(0);
 const out=Buffer.alloc(44+samples*2);
 out.write('RIFF');out.writeUInt32LE(out.length-8,4);out.write('WAVEfmt ',8);
 out.writeUInt32LE(16,16);out.writeUInt16LE(1,20);out.writeUInt16LE(2,22);
 out.writeUInt32LE(48000,24);out.writeUInt32LE(192000,28);out.writeUInt16LE(4,32);
 out.writeUInt16LE(16,34);out.write('data',36);out.writeUInt32LE(samples*2,40);
 let peak=0;
 const mix=new Float32Array(samples);
 for(let i=0;i<samples;i++){
  const j=i*2,t=Math.floor(i/2)/48000;
  const fade=Math.max(0,Math.min(1,t/.12,(Math.min(seconds,bed.length/192000)-t)/.8));
  mix[i]=(j+1<bed.length?bed.readInt16LE(j)*gain*fade:0)+(j+1<fx.length?fx.readInt16LE(j):0);
  peak=Math.max(peak,Math.abs(mix[i]));
 }
 const scale=Math.min(1,28500/Math.max(1,peak));
 for(let i=0;i<samples;i++)out.writeInt16LE(Math.round(mix[i]*scale),44+i*2);
 const wav=join(dir,'mix.wav');
 writeFileSync(wav,out);mkdirSync('out',{recursive:true});
 const target=join('out',basename(movie,'.mp4')+'-music-'+Date.now()+'.mp4');
 run('ffmpeg','-n','-v','error','-i',movie,'-i',wav,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',target);
 const saved=probe(target);
 if(!saved.some(s=>s.codec_name==='aac')||saved.find(s=>s.codec_type==='video')?.nb_frames!==v.nb_frames)throw Error('Output verification failed.');
 console.log('Saved',resolve(target));
}finally{rmSync(dir,{recursive:true,force:true});}
