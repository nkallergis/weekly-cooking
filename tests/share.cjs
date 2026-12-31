// Κοινοποίηση συνταγής και ανάγνωση με AI (ψεύτικο).
const {chromium,devices}=require('playwright'),assert=require('assert'),{all}=require('./page.cjs');const S=__dirname+'/shots/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['Pixel 7'],defaultBrowserType:undefined,locale:'el-GR'});
await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'text/javascript',body:'export default {apiKey:""}'}));
const p=await c.newPage();p.setDefaultTimeout(6000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U=`http://localhost:${process.env.PORT||8123}/`,H=o=>U+'#share='+Buffer.from(JSON.stringify(o)).toString('base64url');
// Η κοινοποίηση σε ολοκαίνουργιο σπίτι ανοίγει τη συνταγή, όχι το στήσιμο.
const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cooking-v1')));
let mode='ok',sent;const rec={found:true,name:'Ρεβίθια λεμονάτα <b>',cat:'legumes',servings:4,note:'40 λεπτά',ingredients:[{name:'ρεβίθια',qty:500,unit:'γρ',aisle:'Ράφι'},{name:'λεμόνι',qty:2,unit:'τεμ',aisle:'Μανάβικο'}]};
const {gate}=require('./page.cjs');let g=gate();g.go();
await c.route('https://generativelanguage.googleapis.com/**',async r=>{const h={'access-control-allow-origin':'*','access-control-allow-headers':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});sent=r.request();await g.wait;
 mode==='ok'?r.fulfill({headers:h,json:{candidates:[{content:{parts:[{text:JSON.stringify(rec)}]}}]}}):r.fulfill({status:+mode,headers:h,json:{error:{message:'x'}}})});
// χωρίς κλειδί: δομημένα υλικά της σελίδας
await p.clock.setFixedTime(new Date('2026-12-26T10:00:00+02:00'));await p.goto(H({title:'Φακές',url:'https://a.gr/fakes',text:'κ',ings:['400 γρ. φακές','2 καρότα'],servings:4}));
await p.waitForSelector('[data-form=meal]');assert.equal(await p.inputValue('[name=name]'),'Φακές');assert.equal(await p.locator('.ing').count(),2);assert.equal(await p.locator('.ing .q').first().inputValue(),'200');assert(!p.url().includes('share'));await p.click('[data-act=close]');await p.click('[data-act=intro]');await p.click('[data-act=introend]');
// κλειδί
await p.click('[data-act=settings]'); await all(p);await p.fill('[name=key]','AIzaTESTTESTTESTTESTTEST');await p.click('[data-form=aikey] .primary');await p.waitForTimeout(150);await p.locator('[data-form=aikey]').evaluate(x => x.scrollIntoView({ block: 'center' }));await p.waitForTimeout(150);await p.screenshot({path:S+'s0.png'});await p.click('[data-act=close]');
// ζωντανή κοινοποίηση ενώ η εφαρμογή είναι ανοιχτή
g=gate();await p.evaluate(h=>{location.hash=h},new URL(H({title:'Ρεβίθια',url:'https://a.gr/rev',text:'λ'.repeat(400)})).hash);
await p.getByText('Διαβάζω τη συνταγή').waitFor();await p.screenshot({path:S+'s1.png'});g.go();await p.waitForSelector('[data-form=meal]');await p.waitForTimeout(200);await p.screenshot({path:S+'s2.png'});
assert.equal(sent.headers()['x-goog-api-key'],'AIzaTESTTESTTESTTESTTEST');assert.equal(await p.inputValue('[name=name]'),'Ρεβίθια λεμονάτα <b>');await p.click('[data-form=meal] .primary:not([type=button])');await p.locator('[data-act=place]').first().waitFor();await p.click('.plain[data-act=close]');
let m=Object.values((await st()).meals).find(x=>x.url==='https://a.gr/rev');assert.equal(m.cat,'legumes');assert.equal(m.ingredients[0].qty,250);
// ξανά η ίδια, από το web share target
await p.goto(U+'?title=x&text='+encodeURIComponent('Δες https://a.gr/rev'));await p.getByText('Την έχετε ήδη').waitFor();await p.click('[data-act=close]');assert.equal(new URL(p.url()).search,'');
// από επικόλληση, με σφάλμα κλειδιού και ορίου
await p.click('[data-tab=meals]');for(const [s,t] of [['403','δεν έγινε δεκτό'],['429','δωρεάν όριο']]){mode=s;await p.click('[data-act=newmeal]');await p.fill('[name=link]','https://a.gr/'+s);await p.click('[data-form=link] .primary');await p.getByText(t).waitFor();assert.equal(await p.inputValue('[name=url]'),'https://a.gr/'+s);await p.click('[data-act=close]');}
// αποτυχία και μετά «Δοκίμασε ξανά»: ίδια συνταγή, χωρίς νέα κοινοποίηση
mode='503';await p.click('[data-act=newmeal]');await p.fill('[name=link]','https://a.gr/busy');await p.click('[data-form=link] .primary');await p.getByText('δεν απάντησε. Ξαναπροσπάθησε σε λίγο. (503)').waitFor();await p.screenshot({path:S+'s3.png'});mode='ok';await p.getByRole('button',{name:'Δοκίμασε ξανά'}).click();await p.waitForFunction(()=>document.querySelector('[name=name]')?.value.startsWith('Ρεβίθια'));assert.equal(await p.inputValue('[name=url]'),'https://a.gr/busy');await p.click('[data-act=close]');
assert.deepEqual(errs,[]);await b.close();console.log('share ok')})().catch(e=>{console.error(e.message);process.exit(1)})
