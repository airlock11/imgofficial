const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const operator='IMGRAVION SOFTWARE DEVELOPMENT SERVICES';
const email='imgglobal@imgofficial.com';
const pages=[
  ['index.html','/'],
  ['sports/index.html','/sports/'],
  ['scores/index.html','/scores/'],
  ['news/index.html','/news/'],
  ['odds/index.html','/odds/'],
  ['boxing/index.html','/boxing/'],
  ['about/index.html','/about/'],
  ['img-live-studio/index.html','/img-live-studio/'],
  ['img-live-studio/privacy/index.html','/img-live-studio/privacy/'],
  ['img-live-studio/terms/index.html','/img-live-studio/terms/'],
  ['img-live-studio/data-deletion/index.html','/img-live-studio/data-deletion/'],
  ['privacy/index.html','/privacy/']
];
const legalPaths=['/about/','/img-live-studio/','/privacy/','/img-live-studio/privacy/','/img-live-studio/terms/','/img-live-studio/data-deletion/'];
for(const [file,route] of pages){
  const text=read(file);
  assert.ok(text.includes('<footer class="img-business-footer"'),file+': company footer must be present in source HTML');
  assert.ok(text.includes(operator),file+': exact registered name is missing');
  assert.ok(text.includes(email),file+': official email is missing');
  assert.ok(text.includes('href="/business-pages.css')||text.includes('href="/business-pages.css'),file+': shared CSS is missing');
  for(const link of legalPaths) assert.ok(text.includes('href="'+link+'"'),file+': missing accessible legal link '+link);
  if(route!=="/"&&!['/sports/','/scores/','/news/','/odds/','/boxing/'].includes(route)){
    assert.ok(text.includes('rel="canonical" href="https://www.imgofficial.com'+route+'"'),file+': wrong HTTPS canonical');
    assert.ok(!/TIN\s*(?:number|#|:)\s*\d{7,}/i.test(text),file+': possible sensitive TIN disclosed');
  }
}
assert.match(read('index.html'),/"legalName":"IMGRAVION SOFTWARE DEVELOPMENT SERVICES"/,'Homepage schema must identify registered business');
assert.match(read('img-live-studio/index.html'),/under development and testing/i,'App must not be marketed as released');
assert.match(read('img-live-studio/data-deletion/index.html'),/Disconnecting and signing out are not guaranteed to delete/i,'Data deletion instructions must distinguish sign out from account deletion');
assert.match(read('img-live-studio/terms/index.html'),/consumer rights/i,'Terms must not waive mandatory consumer rights');
const chrome=read('league-chrome.js');
assert.ok(chrome.includes('business-pages.css'), 'League pages must include shared footer CSS');
assert.ok(chrome.includes('img-business-footer'), 'League pages must receive business footer');
const map=read('sitemap.xml');
for(const route of legalPaths) assert.ok(map.includes('https://www.imgofficial.com'+route), 'Sitemap missing '+route);
console.log('PASS: IMGRAVION business identity, policies, navigation and sitemap contracts');
