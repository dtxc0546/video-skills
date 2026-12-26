import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
if(Number(process.versions.node.split('.')[0])<20)throw Error('Install Node 20 or newer');
const npm=(...args)=>execFileSync('npm',args,{stdio:'inherit',shell:process.platform==='win32'});
if(!existsSync('node_modules/@remotion/cli/package.json')||process.argv.includes('--repair'))npm('ci','--no-fund','--no-audit');
npm('run','check');npm('run','cover');
