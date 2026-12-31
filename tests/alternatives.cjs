// Similar recipes, sources, ingredient conversion.
const {chromium,devices}=require('playwright'),assert=require('assert'),{all}=require('./page.cjs');const S=__dirname+'/shots/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['Pixel 7'],defaultBrowserType:undefined,locale:'el-GR'});
await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'text/javascript',body:'export default {apiKey:\"\"}'}));const p=await c.newPage();p.setDefaultTimeout(7000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.setFixedTime(new Date('2026-12-26T10:00:00+02:00'));await p.goto(`http://localhost:${process.env.PORT||8123}/`);await require('./page.cjs').ready(p);const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cooking-v1')));
const day=i=>p.locator('[data-act=day]').nth(i).click();
await day(0);await p.click('[data-act=pick][data-id=kokkinisto]');await day(0);await p.click('[data-act=alt]');await p.waitForTimeout(200);await p.screenshot({path:S+'a1.png'});
assert.equal(await p.locator('a.more').count(),3);
await p.locator('[data-src=akis]').first().click();await p.waitForTimeout(200);await p.screenshot({path:S+'a2.png'});
await p.fill('#ptext','800 γρ. μοσχάρι για κοκκινιστό\n1 κρεμμύδι\n2 κ.σ. ελαιόλαδο');await p.click('[data-act=parse]');await p.waitForTimeout(100);await p.screenshot({path:S+'a3.png'});await p.click('form .primary');
let s=await st();let d=Object.values(s.weeks)[0].days[0];let m=s.meals[d.meal];assert.match(m.url,/akispetretzikis/);assert.equal(m.ingredients[0].qty,400);assert.equal(m.cat,'batch');
// a link the user found
await day(0);await p.click('[data-act=alt]');await p.fill('[data-form=found] [name=name]','Δικό μου');await p.fill('[data-form=found] [name=url]','https://www.gastronomos.gr/x');await p.click('[data-form=found] .primary');await p.click('[data-act=close]');
assert(await p.getByText('λείπουν τα υλικά').isVisible());
// sources
await p.click('[data-act=settings]'); await all(p);await p.click('[data-act=srcon][data-id=argiro]');await p.fill('[name=site]','https://www.cookpad.com/gr');await p.click('[data-form=source] .primary');await p.getByText('cookpad.com, μόνο αναζήτηση').waitFor();
await p.locator('[data-act=srcdel][data-id=gastronomos]').click();await p.click('[data-act=undo]');await p.waitForSelector('[data-act=srcdel][data-id=gastronomos]');await p.locator('[data-act=srcdel][data-id=gastronomos]').click();
await p.locator('[data-form=source]').evaluate(x => x.scrollIntoView({ block: 'center' }));await p.waitForTimeout(200);await p.screenshot({path:S+'a4.png'});
await p.reload();s=await st();assert(!s.sources.gastronomos);assert.equal(s.sources.argiro.on,false);assert.equal(Object.keys(s.sources).length,3);
await day(0);await p.click('[data-act=alt]');const h=await p.locator('#sheet h2').allTextContents();assert(h.includes('cookpad.com')&&h.includes('Άκης Πετρετζίκης')&&!h.some(x=>/Αργυρώ|Γαστρον/.test(x)));
await p.click('#sheet [data-act=sources]');await p.fill('[name=site]','gastronomos.gr');await p.click('[data-form=source] .primary');await p.locator('.src',{hasText:'Γαστρονόμος'}).waitFor();await p.click('[data-act=close]');
// dessert
await p.click('[data-act=sweets]');await p.click('[data-id=mpiskotoglyko]');await p.click('[data-act=sweets]');await p.click('[data-act=alt]');await p.locator('[data-src=akis]').first().click();await p.click('[data-act=close]');s=await st();assert.equal(s.meals[Object.values(s.weeks)[0].sweet].cat,'sweet');
await p.setViewportSize({width:320,height:640});await day(0);await p.click('[data-act=alt]');assert(await p.evaluate(()=>{const s=document.querySelector('#sheet');return s.scrollWidth<=s.clientWidth}));
assert.deepEqual(errs,[]);await b.close();console.log('alternatives ok')})().catch(e=>{console.error(e);process.exit(1)})
