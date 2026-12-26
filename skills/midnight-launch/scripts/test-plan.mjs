import {mkdtempSync,readFileSync,writeFileSync,rmSync,cpSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import jpeg from 'jpeg-js';
const folder=mkdtempSync(join(tmpdir(),'tour-test-'));
let count=0;
function test(brief,valid=true){
 writeFileSync(join(folder,'brief.json'),JSON.stringify(brief));
 const result=spawnSync(process.execPath,[resolve('scripts/plan.mjs')],{cwd:folder,encoding:'utf8'});
 assert.equal(result.status===0,valid,result.stderr);
 count++;
 if(valid)return JSON.parse(readFileSync(join(folder,'tour.json'),'utf8'));
}
try{
 cpSync('public/tour',join(folder,'public/tour'),{recursive:true});
 const seed={productName:'Brand',website:'brand.example',screens:['forecast','overview','route'].map(file=>({file:'tour/'+file+'.png'}))};
 const normal=test(seed);
 assert.equal(normal.theme,'paper');
 assert.equal(normal.screens[0].file,'tour/overview.png');
 assert.equal(normal.screens[2].file,'tour/forecast.png');
 assert.equal(test({...seed,keepOrder:true}).screens[0].file,'tour/forecast.png');
 assert.equal(test({...seed,theme:'night'}).theme,'night');
 for(let i=0;i<3;i++)writeFileSync(join(folder,'public/'+i+'.jpg'),jpeg.encode({width:64,height:48,data:Buffer.alloc(64*48*4,20)}).data);
 const dark=test({...seed,screens:[0,1,2].map(i=>({file:i+'.jpg',caption:'Reviewed text',focus:[0,1]}))});
 assert.equal(dark.theme,'night');assert.equal(dark.screens[0].caption,'Reviewed text');
 assert.deepEqual(dark.screens[0].focus,[0,1]);
 for(const patch of [{file:'../file.png'},{file:'missing.png'},{focus:[2,.1]},{caption:'  '},{topic:'x'.repeat(65)},{file:seed.screens[1].file}]){
  test({...seed,screens:[{...seed.screens[0],...patch},...seed.screens.slice(1)]},false);
 }
 test({...seed,screens:[]},false);
 test({...seed,theme:'other'},false);
 console.log('Passed '+count+' planner cases.');
}finally{rmSync(folder,{recursive:true,force:true})}
