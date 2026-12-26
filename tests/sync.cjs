// Δύο κινητά στον τοπικό εξομοιωτή Firebase: συγχρονισμός, χωρίς σήμα, πρόσβαση, ημερολόγιο (ψεύτικο).
const { chromium, devices } = require('playwright'); const fs=require('fs'), assert=require('assert');
const URL0='http://localhost:8123/', S=__dirname+'/shots/';
(async()=>{
 const b=await chromium.launch();
 const ic=await b.newPage();
 for(const n of [180,192,512]){await ic.setViewportSize({width:n,height:n});await ic.setContent(`<body style="margin:0"><svg viewBox="0 0 100 100" width="${n}" height="${n}" style="display:block"><rect width="100" height="100" fill="#ff7a66"/><path d="M24 46h52v16a12 12 0 0 1-12 12H36a12 12 0 0 1-12-12z" fill="#35100a"/><path d="M20 40h60M44 33h12M16 52h8M76 52h8" stroke="#35100a" stroke-width="5" stroke-linecap="round"/></svg>`);await ic.screenshot({path:`/home/user/weekly-cooking-repo/icons/icon-${n}.png`});}
 const errs=[];
 const mk=async(dark)=>{const c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined,locale:'el-GR',colorScheme:dark?'dark':'light'});await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'text/javascript',body:'export default {apiKey:\"\"}'}));const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(8000);return p};
 // τοπική λειτουργία
 const l=await mk(); await l.goto(URL0); await l.click('[data-act=fill]');
 assert.equal(await l.locator('[data-act=day] .unset').count(),0); await l.screenshot({path:S+'week.png'});
 await l.click('[data-tab=list]'); await l.locator('[data-act=check]').first().click(); await l.screenshot({path:S+'list.png'});
 await l.click('[data-tab=meals]'); await l.locator('[data-act=meal][data-id]').first().click(); await l.screenshot({path:S+'edit.png'});
 await l.click('[data-act=close]'); await l.click('[data-tab=week]'); await l.locator('[data-act=day]').nth(3).click(); await l.screenshot({path:S+'day.png'});
 await l.reload(); assert.equal(await l.locator('[data-act=day] .unset').count(),0);
 assert(await l.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await l.evaluate(()=>navigator.serviceWorker.ready); await l.waitForTimeout(500); await l.context().setOffline(true); await l.reload(); assert.equal(await l.locator('[data-act=day]').count(),7); console.log('local+offline ok');
 // δύο κινητά με Firestore
 const login=async(p,e)=>{await p.goto(URL0+'?emu='+e+'@example.com');await p.click('[data-act=login]')};
 const A=await mk(),B=await mk(true),X=await mk();
 await login(A,'a'); await A.click('[data-tab=meals]'); await A.waitForFunction(()=>document.querySelectorAll('.pick').length===48);
 await login(B,'b'); await A.click('[data-tab=week]'); await A.click('[data-act=fill]');
 await B.waitForFunction(()=>document.querySelectorAll('[data-act=day]').length===7&&!document.querySelector('[data-act=day] .unset'));
 const names=p=>p.locator('.name').allTextContents(); assert.deepEqual(await names(A),await names(B)); console.log('plan syncs');
 await A.click('[data-tab=list]');await B.click('[data-tab=list]');
 const chk=p=>p.locator('.item[aria-pressed=true]').count();
 await B.locator('[data-act=check]').first().click(); await A.waitForFunction(()=>document.querySelectorAll('.item[aria-pressed=true]').length===1); console.log('check syncs');
 // μισογραμμένο κείμενο δεν χάνεται όταν αλλάζει κάτι ο άλλος
 await A.fill('#extra','χαρτί κουζ'); await B.locator('[data-act=check][aria-pressed=false]').first().click(); await A.waitForFunction(()=>document.querySelectorAll('.item[aria-pressed=true]').length===2); assert.equal(await A.inputValue('#extra'),'χαρτί κουζ');
 // offline τσεκ στο σούπερ μάρκετ, ταυτόχρονη αλλαγή από τον άλλον
 await B.context().setOffline(true); await B.locator('[data-act=check][aria-pressed=false]').first().click(); await B.waitForFunction(()=>document.querySelectorAll('.item[aria-pressed=true]').length===3);
 await A.fill('#extra','γάλα'); await A.click('.add button'); await A.waitForTimeout(500); assert.equal(await chk(A),2);
 await B.context().setOffline(false); await A.waitForFunction(()=>document.querySelectorAll('.item[aria-pressed=true]').length===3,null,{timeout:30000});
 await B.waitForFunction(()=>document.body.innerText.includes('γάλα'),null,{timeout:30000}); console.log('offline merge ok');
 await B.screenshot({path:S+'dark.png'});
 // επεξεργασία και διαγραφή· δεν ξαναγεμίζουν τα αρχικά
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
 await B.locator('[data-act=day]').nth(5).click();await B.fill('[data-form=free] [name=text]','Έξω με φίλους');await B.click('[data-form=free] .primary');
 await A.getByText('Ενημέρωσε το ημερολόγιο').waitFor();await B.click('[data-act=cal]');await B.getByText('Είναι στο ημερολόγιο').waitFor();
 assert([...db.values()].some(e=>e.summary==='Έξω με φίλους'));assert(Math.abs(db.size-c0)<=1);assert.equal(new Set([...db.values()].map(e=>e.start.date)).size,db.size);console.log('calendar sync',c0,db.size); }
  await B.click('[data-act=settings]');await B.click('[data-act=srcon][data-id=argiro]');await B.click('[data-act=close]');
 await A.click('[data-act=settings]');await A.waitForFunction(()=>document.querySelectorAll('.src').length===3); await A.waitForTimeout(700); await A.click('[data-act=close]');await A.click('[data-act=settings]');
 assert.equal(await A.getAttribute('[data-act=srcon][data-id=argiro]','aria-checked'),'false'); assert.equal(await A.getAttribute('[data-act=srcon][data-id=akis]','aria-checked'),'true'); console.log('sources sync');
 const r=await fetch('http://127.0.0.1:8080/v1/projects/demo-cooking/databases/(default)/documents/homes/home/meals'); assert.equal(r.status,403); console.log('anonymous blocked');
 assert.deepEqual(errs,[]); await b.close(); console.log('ALL OK');
})().catch(e=>{console.error(e);process.exit(1)});
