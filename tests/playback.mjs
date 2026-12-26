// Verify a full smoke-test directory or a separate showcase using an installed Depth Type copy.
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const [base, showcase, channel=process.platform==='win32'?'msedge':'chrome'] = process.argv.slice(2);
assert(base, 'Supply the full smoke test directory.');
assert(['chrome','msedge'].includes(channel), 'Use chrome or msedge.');
const root=resolve(base);
const {chromium}=createRequire(join(root,'depth-type','package.json'))('playwright-core');
const browser=await chromium.launch({channel});
try {
  const page=await browser.newPage();
  await page.context().setOffline(true);
  page.setDefaultTimeout(15000);
  const report={browser:browser.version(),channel,host:process.platform,arch:process.arch,tests:{}};
  for (const name of ['type-motion','midnight-launch','depth-type']) {
    for (const short of [false,true]) {
      const key=name+(short?'-short':'')+'.mp4';
      const file=short?'short.mp4':name==='midnight-launch'?'story.mp4':name+'-30.mp4';
      const src=showcase?resolve(showcase,key):join(root,name,'out',file);
      await page.goto(pathToFileURL(src).href);
      const player=page.locator('video');
      await player.evaluate(async el=>{ el.muted=true; el.currentTime=0; await el.play(); });
      await page.waitForFunction(()=>document.querySelector('video').currentTime>.25);
      await player.evaluate(el=>{ el.currentTime=el.duration-.6; });
      await page.waitForFunction(()=>document.querySelector('video').ended);
      const result=await player.evaluate(el=>({duration:el.duration,ended:el.ended,error:el.error?.code??null}));
      assert.equal(result.error,null);
      assert(Math.abs(result.duration-(short?(name==='depth-type'?6:15):30))<.05, key);
      report.tests[key]=result;
    }
  }
  console.log(JSON.stringify(report,null,2));
} finally {
  await browser.close();
}
