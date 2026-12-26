import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

// Applies to the six unmodified reference cuts only.
export function inspect(cwd, file, name, short) {
  assert(['midnight-launch','type-motion','depth-type'].includes(name));
  const depth = name === 'depth-type';
  const seconds = short ? (depth ? 6 : 15) : 30;
  const portrait = depth && !short;
  const silent = depth && short;
  const cli = 'node_modules/@remotion/cli/remotion-cli.js';
  const run = (...args) => execFileSync(process.execPath, [cli, ...args], {
    cwd, encoding:'utf8', timeout:180000, maxBuffer:1024*1024
  });
  const {streams} = JSON.parse(run('ffprobe','-v','error','-show_streams','-of','json',file));
  const v = streams.find(s => s.codec_type === 'video');
  const a = streams.find(s => s.codec_type === 'audio');
  assert.equal(streams.length, silent ? 1 : 2, 'Unexpected stream count');
  assert.equal(v?.codec_name, 'h264');
  assert.deepEqual([v.width,v.height], portrait ? [1080,1920] : [1920,1080]);
  assert.equal(v.r_frame_rate,'30/1');
  assert.equal(Number(v.nb_frames), seconds*30);
  assert.equal(Number(v.duration), seconds);
  if (!silent) {
    assert.equal(a?.codec_name,'aac');
    assert(Math.abs(Number(a.duration)-seconds)<0.05,'Audio duration mismatch');
  }
  // Decode through EOF and fail on media errors, including errors in the audio track.
  run('ffmpeg','-v','error','-xerror','-i',file,'-map','0','-c:v','rawvideo','-c:a','pcm_s16le','-f','null','-');
  return {width:v.width,height:v.height,seconds,frames:Number(v.nb_frames),fps:30,
    video:v.codec_name,audio:a?.codec_name ?? 'silent',decoded:true};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cwd, folder] = process.argv.slice(2);
  assert(cwd && folder, 'Supply an installed Skill directory and a showcase directory.');
  const results = {};
  for (const n of ['type-motion','midnight-launch','depth-type']) {
    for (const short of [false,true]) {
      const file = n+(short ? '-short' : '')+'.mp4';
      results[file] = inspect(resolve(cwd),resolve(folder,file),n,short);
    }
  }
  console.log(JSON.stringify(results,null,2));
}
