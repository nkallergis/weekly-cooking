// Two phones on the local Firebase emulator: sync, no signal, access, calendar (fake).
const { chromium, devices } = require('playwright'), { all } = require('./page.cjs'); const fs=require('fs'), assert=require('assert');
const URL0=`http://localhost:${process.env.PORT||8123}/`, S=__dirname+'/shots/';
(async()=>{
 const b=await chromium.launch();
 const errs=[];
 const mk=async(dark)=>{const c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined,locale:'el-GR',colorScheme:dark?'dark':'light'});await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'text/javascript',body:'export default {apiKey:\"\"}'}));const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(8000);return p};
 // local mode
 const l=await mk(); await l.goto(URL0); await l.click('[data-act=introend]'); await l.click('[data-act=fill]');
 assert.equal(await l.locator('[data-act=day] .unset').count(),0); await l.screenshot({path:S+'week.png'});
 await l.click('[data-tab=list]'); await l.locator('[data-act=check]').first().click(); await l.screenshot({path:S+'list.png'});
 await l.click('[data-tab=meals]'); await l.locator('[data-act=meal][data-id]').first().click(); await l.screenshot({path:S+'edit.png'});
 await l.click('[data-act=close]'); await l.click('[data-tab=week]'); await l.locator('[data-act=day]:visible').first().click(); await l.screenshot({path:S+'day.png'});
 await l.reload(); assert.equal(await l.locator('[data-act=day] .unset').count(),0);
 assert(await l.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await l.evaluate(()=>navigator.serviceWorker.ready); await l.waitForTimeout(500); await l.context().setOffline(true); await l.reload(); assert.equal(await l.locator('[data-act=day]').count(),7); console.log('local+offline ok');
 // two phones with Firestore
 const login=async(p,e)=>{await p.goto(URL0+'?emu='+e+'@example.com');await p.click('[data-act=login]')};
 const A=await mk(),B=await mk(true),X=await mk();
 await login(A,'a'); await A.click('[data-act=introgo]'); for(const d of ['argiro.gr','akispetretzikis.com'])await A.click(`[data-d="${d}"]`); await A.click('[data-act=introend]'); await A.click('[data-tab=meals]'); await A.waitForFunction(()=>document.querySelectorAll('.pick').length===48);
 await login(B,'b'); await A.click('[data-tab=week]'); await A.click('[data-act=fill]');
 await B.waitForFunction(()=>document.querySelectorAll('[data-act=day]').length===7&&!document.querySelector('[data-act=day] .unset'));
 const names=p=>p.locator('.name').allTextContents(); assert.deepEqual(await names(A),await names(B)); console.log('plan syncs');
 await A.click('[data-tab=list]');await B.click('[data-tab=list]');
 const chk=p=>p.locator('.item[aria-pressed=true]').count();
 await B.locator('[data-act=check]').first().click(); await A.waitForFunction(()=>document.querySelectorAll('.item[aria-pressed=true]').length===1); console.log('check syncs');
 // half-typed text isn't lost when the other person changes something
 await A.fill('#extra','χαρτί κουζ'); await B.locator('[data-act=check][aria-pressed=false]').first().click(); await A.waitForFunction(()=>document.querySelectorAll('.item[aria-pressed=true]').length===2); assert.equal(await A.inputValue('#extra'),'χαρτί κουζ');
 // offline check at the supermarket, simultaneous change by the other person
 await B.context().setOffline(true); await B.locator('[data-act=check][aria-pressed=false]').first().click(); await B.waitForFunction(()=>document.querySelectorAll('.item[aria-pressed=true]').length===3);
 await A.fill('#extra','γάλα'); await A.click('.add button'); await A.waitForTimeout(500); assert.equal(await chk(A),2);
 await B.context().setOffline(false); await A.waitForFunction(()=>document.querySelectorAll('.item[aria-pressed=true]').length===3,null,{timeout:30000});
 await B.waitForFunction(()=>document.body.innerText.includes('γάλα'),null,{timeout:30000}); console.log('offline merge ok');
 await B.screenshot({path:S+'dark.png'});
 // editing and deleting; the starter meals don't fill up again
 await A.click('[data-tab=meals]'); await A.click('[data-id=cacio]'); await A.click('[data-act=delmeal]'); await A.click('[data-act=delmeal]');
 await A.waitForTimeout(500); await A.reload(); await A.click('[data-tab=meals]'); await A.waitForFunction(()=>document.querySelectorAll('.pick').length===47); await A.waitForTimeout(1000); assert.equal(await A.locator('.pick').count(),47); console.log('no reseed, stays logged in');
 await login(X,'x'); await X.waitForFunction(()=>document.body.innerText.includes('δεν έχει πρόσβαση')); assert.equal(await X.locator('.day .name:not(:has(.unset))').count(),0); assert(await X.locator('#tabs').isHidden()); await X.screenshot({path:S+'denied.png'}); await X.click('[data-act=other]'); await X.waitForSelector('[data-act=login]'); await X.screenshot({path:S+'login.png'}); console.log('stranger blocked');
  { const db=new Map();let n=0,off=true;
 const mock=async r=>{const q=r.request(),u=new URL(q.url()),m=q.method(),id=u.pathname.split('/events/')[1],h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},J=(s,j)=>r.fulfill({status:s,headers:h,json:j});
  if(m==='OPTIONS')return r.fulfill({status:204,headers:h}); if(off)return J(403,{error:{errors:[{reason:'accessNotConfigured'}]}});
  if(u.pathname.includes('calendarList'))return J(200,{items:[{id:'me',summary:'Εγώ',primary:true},{id:'fam@g',summary:'Family'}]});
  assert(u.pathname.includes('fam%40g')); if(m==='GET')return J(200,{items:[...db.values()]});
  if(m==='POST'){const e={id:'e'+ ++n,...q.postDataJSON()};db.set(e.id,e);return J(200,e)} if(m==='PATCH'){Object.assign(db.get(id),q.postDataJSON());return J(200,{})} db.delete(id);return r.fulfill({status:204,headers:h});};
 for(const p of [A,B]) await p.route('https://www.googleapis.com/calendar/**',mock);
 await A.click('[data-tab=week]');await B.click('[data-tab=week]');
 await A.click('[data-act=cal]');await A.getByText('δεν είναι ακόμα ενεργό').waitFor();off=false;
 await A.click('[data-act=cal]');await A.waitForTimeout(250);await A.screenshot({path:S+'c1.png'});await A.click('[data-act=calpick][data-id="fam@g"]');await A.getByText('Είναι στο ημερολόγιο').waitFor();await A.waitForTimeout(200);await A.screenshot({path:S+'c2.png',fullPage:true});
 const c0=db.size;assert(c0>=5,'events '+c0); await B.getByText('Είναι στο ημερολόγιο').waitFor();
 await B.locator('[data-act=day]:visible').last().click();if(await B.locator('[data-act=change]:visible').count())await B.click('#sheet [data-act=change]');await B.click('[data-act=elsewhere]');await B.fill('[data-form=free] [name=text]','Έξω με φίλους');await B.click('[data-form=free] .primary');
 await A.getByText('Ενημέρωσε το ημερολόγιο').waitFor();await B.click('[data-act=cal]');await B.getByText('Είναι στο ημερολόγιο').waitFor();
 assert([...db.values()].some(e=>e.summary==='Food: Έξω με φίλους'));
 const pre=async(p,v,say)=>{await p.click('[data-act=settings]'); await all(p);assert.equal(await p.locator('[data-form=calprefix]').count(),1);await p.fill('[name=prefix]',v);await p.click('[data-form=calprefix] .primary');await p.getByText(say).waitFor();await p.click('[data-act=close]')};
 await pre(A,'  Φαγητό -  ','Ενημέρωσε το ημερολόγιο» για');await B.getByText('Ενημέρωσε το ημερολόγιο').waitFor();const n1=db.size;await B.click('[data-act=cal]');await B.getByText('Είναι στο ημερολόγιο').waitFor();assert.equal(db.size,n1);assert([...db.values()].every(e=>e.summary.startsWith('Φαγητό - ')));
 await pre(A,'','Ενημέρωσε το ημερολόγιο» για');await A.getByText('Ενημέρωσε το ημερολόγιο',{exact:true}).click();await A.getByText('Είναι στο ημερολόγιο').waitFor();assert([...db.values()].some(e=>e.summary==='Έξω με φίλους'));assert(Math.abs(db.size-c0)<=1);assert.equal(new Set([...db.values()].map(e=>e.start.date)).size,db.size);assert([...db.values()].some(e=>/\?cook=\d{4}-\d\d-\d\d$/m.test(e.description||'')));console.log('calendar sync',c0,db.size); }
  await B.click('[data-act=settings]'); await all(B);await B.click('[data-act=srcon][data-id=argiro]');await B.click('[data-act=close]');
 await A.click('[data-act=settings]'); await all(A);await A.waitForFunction(()=>document.querySelectorAll('.src').length===2); await A.waitForTimeout(700); await A.click('[data-act=close]');await A.click('[data-act=settings]'); await all(A);
 assert.equal(await A.getAttribute('[data-act=srcon][data-id=argiro]','aria-checked'),'false'); assert.equal(await A.getAttribute('[data-act=srcon][data-id=akis]','aria-checked'),'true'); console.log('sources sync');
 // database with old starter data: gets the links without touching the users' changes
 const D='http://127.0.0.1:8080/v1/projects/demo-cooking/databases/(default)/documents/homes/home/',adm=(path,fields)=>fetch(D+path+'?'+Object.keys(fields).map(k=>'updateMask.fieldPaths='+k).join('&'),{method:'PATCH',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:JSON.stringify({fields})}).then(r=>assert(r.ok)),get=async path=>(await(await fetch(D+path,{headers:{Authorization:'Bearer owner'}})).json()).fields;
 await adm('meals/kokkinisto',{url:{stringValue:''},note:{stringValue:'δικό μας'}});await adm('settings/main',{seed:{integerValue:'3'}});await A.reload();
 for(let i=0;i<200&&((await get('settings/main')).seed.integerValue!=='4'||!(await get('meals/kokkinisto')).url.stringValue);i++)await A.waitForTimeout(100);
 const k=await get('meals/kokkinisto');assert.match(k.url.stringValue,/^https:/);assert.equal(k.note.stringValue,'δικό μας');assert.equal((await get('meals/cacio')),undefined);console.log('upgrade ok');
 // restoring a backup: whatever was added later leaves both phones, the AI key stays
 // key from an old version: every phone that sees it keeps it, and it leaves the database
 const mine=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('cooking-ai')||'{}').keys?.gemini);await adm('settings/main',{aiKey:{stringValue:'SECRET'},ai:{stringValue:'gemini'}});await B.waitForFunction(()=>localStorage.getItem('cooking-ai')?.includes('SECRET'));
 for(let i=0;i<40&&(await get('settings/main')).aiKey;i++)await A.waitForTimeout(100);{const m=await get('settings/main');assert(!m.aiKey&&!m.ai&&m.portions);}assert([await mine(A),await mine(B)].includes('SECRET'));console.log('keys leave the database');
 await B.click('[data-act=settings]'); await all(B);const [dl]=await Promise.all([B.waitForEvent('download'),B.click('[data-act=backup]')]);const bk=fs.readFileSync(await dl.path(),'utf8');assert(!bk.includes('SECRET'));await B.click('[data-act=close]');
 await A.click('[data-tab=list]');await A.fill('#extra','μετά το αντίγραφο');await A.click('.add button');await B.click('[data-tab=list]');await B.getByText('μετά το αντίγραφο').waitFor();
 await B.setInputFiles('[data-file=restore]',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(bk)});await B.click('[data-act=restore]');await A.waitForFunction(()=>!document.body.innerText.includes('μετά το αντίγραφο'));assert.equal((await get('settings/main')).aiKey,undefined);assert.equal(await mine(B),'SECRET');
 await B.click('[data-act=undo]');await A.getByText('μετά το αντίγραφο').waitFor();console.log('restore syncs');
 const r=await fetch('http://127.0.0.1:8080/v1/projects/demo-cooking/databases/(default)/documents/homes/home/meals'); assert.equal(r.status,403); console.log('anonymous blocked');
 assert.deepEqual(errs,[]); await b.close(); console.log('ALL OK');
})().catch(e=>{console.error(e);process.exit(1)});
