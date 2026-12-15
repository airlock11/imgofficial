const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const operator='IMGRAVION SOFTWARE DEVELOPMENT SERVICES';
const email='imgglobal@imgofficial.com';
const canonicalPages=[
  ['about/index.html','/about/'],
  ['img-live-studio/index.html','/img-live-studio/'],
  ['img-live-studio/privacy/index.html','/img-live-studio/privacy/'],
  ['img-live-studio/terms/index.html','/img-live-studio/terms/'],
  ['img-live-studio/data-deletion/index.html','/img-live-studio/data-deletion/'],
  ['privacy/index.html','/privacy/']
];
const legalPaths=canonicalPages.map(([,route])=>route);

// Pages and legal documents remain published; only their footer markup is removed.
for(const [file,route] of canonicalPages){
  const text=read(file);
  assert.ok(text.includes(operator),file+': exact operator name must remain');
  assert.ok(text.includes(email),file+': official contact email must remain');
  assert.ok(text.includes('rel="canonical" href="https://www.imgofficial.com'+route+'"'),file+': HTTPS canonical route changed');
  assert.ok(!/TIN\s*(?:number|#|:)\s*\d{7,}/i.test(text),file+': possible sensitive TIN disclosed');
}
assert.match(read('index.html'),/"legalName":"IMGRAVION SOFTWARE DEVELOPMENT SERVICES"/,'Homepage schema must identify the operator');
assert.match(read('img-live-studio/index.html'),/under development and testing/i,'App must not be marketed as released');
assert.match(read('img-live-studio/data-deletion/index.html'),/Disconnecting and signing out are not guaranteed to delete/i,'Data deletion instructions must distinguish sign out from account deletion');
assert.match(read('img-live-studio/terms/index.html'),/consumer rights/i,'Terms must not waive mandatory consumer rights');

function checkHtml(dir){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
    const full=path.join(dir,entry.name);
    if(entry.isDirectory()){
      if(entry.name==='backups'||entry.name==='.git'||entry.name==='node_modules')continue;
      checkHtml(full);
    }else if(entry.isFile()&&/\.html$/i.test(entry.name)){
      const text=fs.readFileSync(full,'utf8');
      assert.ok(!/<footer\b/i.test(text),path.relative(root,full)+': footer markup must be absent');
    }
  }
}
checkHtml(root);

for(const [file] of [['index.html'],['about/index.html'],['sports/index.html'],['scores/index.html'],['news/index.html'],['odds/index.html']]){
  const text=read(file);
  assert.ok(text.includes('bottomnav'),file+': mobile navigation must remain');
}
const chrome=read('league-chrome.js');
assert.ok(chrome.includes('league-bottomnav'),'League pages must retain their mobile navigation');
assert.ok(!chrome.includes('img-business-footer'),'League script must not create the removed footer');
const about=read('about/index.html');
for(const route of legalPaths)assert.ok(about.includes('href="'+route+'"'), 'About Us must link to '+route);
const sitemap=read('sitemap.xml');
for(const route of legalPaths)assert.ok(sitemap.includes('https://www.imgofficial.com'+route), 'Sitemap missing '+route);
console.log('PASS: IMG legal pages, operator identity, complete footer removal, and navigation preserved');
