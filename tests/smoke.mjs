import {inspect} from './media.mjs';
import {cpSync,existsSync,mkdtempSync,readFileSync,statSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const source=fileURLToPath(new URL('../skills/',import.meta.url));
const run=mkdtempSync(join(tmpdir(),'VSF smoke '));
const check=process.argv.includes('--check-only'),full=process.argv.includes('--full');
if(check&&full)throw Error('Choose one mode.');
const report={os:process.platform,arch:process.arch,node:process.version,mode:check?'inputs':full?'renders':'covers',tests:[]};
console.log('Test folder',run);
if(process.env.GITHUB_OUTPUT)writeFileSync(process.env.GITHUB_OUTPUT,'folder='+run+'\n',{flag:'a'});
for(const name of ['type-motion','midnight-launch','depth-type']){
 const cwd=join(run,name);
 cpSync(join(source,name),cwd,{recursive:true,filter:f=>!['node_modules','.cache','out','.git'].includes(f.split(/[\\/]/).pop())});
 const tasks=check?['check']:full?['check','cover',name==='midnight-launch'?'story':'render','short']:['check','cover'];
 for(const task of tasks){
  const result=spawnSync(process.execPath,['start.mjs',task],{cwd,stdio:'inherit',env:{...process.env,npm_config_cache:join(run,'npm-cache-'+name),npm_config_offline:'false'}});
  const file=task==='check'?null:join(cwd,'out',task==='cover'?'cover.png':task==='render'?name+'-30.mp4':task+'.mp4');
  let ok=result.status===0&&(!file||existsSync(file)&&statSync(file).size>0);
  let media, failure;
  if(ok && file && task!=='cover'){
    try { media=inspect(cwd,file,name,task==='short'); }
    catch(error){ ok=false; failure=error.message; console.error(failure); }
  }
  report.tests.push({name,task,ok,media,failure,bytes:ok&&file?statSync(file).size:null});
  writeFileSync(join(run,'results.json'),JSON.stringify(report,null,2));
  if(!ok){process.exitCode=1;break}
 }
}
console.log(JSON.stringify(report,null,2));
