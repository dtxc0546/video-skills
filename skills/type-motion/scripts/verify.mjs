import {spawnSync} from 'node:child_process';
const file=process.argv[2],frames=Number(process.argv[3]);
if(!file||![180,450,900].includes(frames))throw Error('Supply an MP4 path and frame count.');
const portrait=process.argv[4]==='portrait';
const [w,h]=portrait?[135,240]:[240,135];
const size=w*h;
const {status,stdout,stderr,error}=spawnSync(process.execPath,['node_modules/@remotion/cli/remotion-cli.js','ffmpeg','-v','error','-i',file,'-vf','scale='+w+':'+h,'-pix_fmt','gray','-c:v','rawvideo','-f','image2pipe','-'],{maxBuffer:36*1024*1024});
if(error)throw error;
if(status!==0)throw Error(stderr.toString());
if(stdout.length!==frames*size)throw Error('Expected '+frames+' decoded frames, got '+stdout.length/size);
const changes=[],deviation=[],flags=new Set();
for(let f=0;f<frames;f++){
 let sum=0,sq=0,delta=0;
 for(let i=size*f;i<size*(f+1);i++){
  const v=stdout[i];sum+=v;sq+=v*v;
  if(f)delta+=Math.abs(v-stdout[i-size]);
 }
 deviation.push(Math.sqrt(Math.max(0,sq/size-(sum/size)**2)));
 changes.push(delta/size);
}
for(let f=1;f<frames-1;f++){
 const edge=Math.min(changes[f],changes[f+1]);
 const neighbor=Math.max(changes[f-1],changes[f+2]||0);
 // A fast wipe keeps changing after the middle frame. An isolated glitch returns to the original shot.
 if(edge>6&&edge>2.2*neighbor){
  let bridge=0;
  for(let i=(f-1)*size;i<f*size;i++)bridge+=Math.abs(stdout[i]-stdout[i+2*size]);
  if(bridge/size<edge*1.35)flags.add(f);
 }
 if(deviation[f]<1&&Math.min(deviation[f-1],deviation[f+1])>16&&edge>4)flags.add(f);
}
if(flags.size)throw Error('Review possible frame glitches at '+[...flags].join(', ')+'. Check the images before accepting the export. Retry with --concurrency=1 if needed.');
console.log('Decoded '+frames+' frames. No isolated brightness spikes or unexpected single-frame blanks.');
