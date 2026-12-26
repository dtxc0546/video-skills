// Inspect every decoded frame of the 15-second Type Motion sample for a held solid fill.
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

const [cwd,...files]=process.argv.slice(2);
assert(cwd && files.length,'Supply an installed Skill directory and one or more Type Motion short MP4s.');
for (const file of files) {
  const pixels=execFileSync(process.execPath,['node_modules/@remotion/cli/remotion-cli.js',
    'ffmpeg','-v','error','-i',resolve(file),'-vf','scale=240:135','-pix_fmt','gray',
    '-c:v','rawvideo','-f','image2pipe','-'],{cwd:resolve(cwd),maxBuffer:16*1024*1024});
  const size=240*135;
  assert.equal(pixels.length,size*450);
  let held=0;
  for(let f=0;f<450;f++){
    let sum=0,sq=0;
    for(const p of pixels.subarray(f*size,(f+1)*size)){sum+=p;sq+=p*p;}
    held=sq/size-(sum/size)**2<1?held+1:0;
    assert(held<3,'Solid fill held for three frames starting at '+(f-2));
  }
  console.log('No extended solid fill across 450 frames.',file);
}
