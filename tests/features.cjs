// Μετάβαση από παλιά δεδομένα, γλυκά, links συνταγών, επικόλληση και κοινοποίηση λίστας.
const {chromium,devices}=require('playwright'),assert=require('assert'),{all}=require('./page.cjs');const S=__dirname+'/shots/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['Pixel 7'],defaultBrowserType:undefined,locale:'el-GR',permissions:['clipboard-read','clipboard-write']});
// δεδομένα παλιάς έκδοσης, με μια δική του αλλαγή
await c.addInitScript(()=>{if(!localStorage.getItem('cooking-v1'))localStorage.setItem('cooking-v1',JSON.stringify({meals:{fakes:{id:'fakes',cat:'legumes',name:'Φακές της μαμάς',note:'',ingredients:[]},stirfry:{id:'stirfry',cat:'wok',name:'Παλιό',note:'',ingredients:[]}},weeks:{},extras:{},settings:{main:{portions:3,template:['batch','oven','left','legumes','pasta','eggs','wok']}}}))});
await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'text/javascript',body:'export default {apiKey:\"\"}'}));const p=await c.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.setFixedTime(new Date('2026-12-26T10:00:00+02:00'));await p.goto(`http://localhost:${process.env.PORT||8123}/`);await p.locator('.day').first().waitFor();
const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cooking-v1')));
let s=await st();assert.equal(s.meals.fakes.name,'Φακές της μαμάς');assert(s.meals.pizza&&s.meals.fasolada?.steps!=='');assert.equal(s.settings.main.portions,3);assert.equal(s.settings.main.template[1],'mix');
await p.click('[data-act=fill]');
await p.click('[data-act=sweets]');await p.click('[data-id=mpiskotoglyko]');assert(await p.locator('.name',{hasText:'Μπισκοτογλυκό'}).isVisible());
await p.locator('[data-act=day]').nth(1).click();await p.click('[data-act=change]');await p.click('[data-c=comfort]');await p.click('[data-act=pick][data-id=kolokytha]');await p.waitForTimeout(200);await p.screenshot({path:S+'f1.png'});
await p.locator('[data-act=day]').nth(1).click();assert.match(await p.getAttribute('#sheet a.act','href'),/^https:\/\/www\.ow\.gr/);await p.waitForTimeout(200);await p.screenshot({path:S+'f2.png'});await p.click('[data-act=close]');
await p.click('[data-tab=list]');assert(await p.getByText('κουβερτούρα').isVisible());
await p.evaluate(()=>navigator.clipboard.writeText('☐ γάλα\n☑ χαρτί κουζίνας\n- καφές'));await p.focus('#extra');await p.keyboard.press('Control+V');
await p.getByText('Μπήκαν 3 είδη').waitFor();await p.screenshot({path:S+'f3.png'});
await p.evaluate(()=>{navigator.share=async d=>{window.__s=d.text}});await p.click('[data-act=share]');const t=await p.evaluate(()=>window.__s);assert(t.startsWith('γάλα\nχαρτί κουζίνας\nκαφές\n'));console.log(t.split('\n').slice(0,8).join(' | '));
await p.click('[data-tab=meals]');await p.click('[data-act=newmeal]'); await p.click('[data-act=meal]:not([data-id])');await p.fill('[name=name]','Τεστ');await p.fill('[name=url]','https://example.com/x');await p.selectOption('[name=cat]','sweet');assert.match(await p.textContent('#ingh'),/δόση/);await p.click('[data-form=meal] .primary');await p.locator('[data-act=place][data-i=sweet]').nth(1).waitFor();await p.screenshot({path:S+'f5.png'});await p.click('.plain[data-act=close]');
s=await st();assert(Object.values(s.meals).some(m=>m.url==='https://example.com/x'&&m.cat==='sweet'));
await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(200);await p.screenshot({path:S+'f4.png'});
await p.setViewportSize({width:320,height:640});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
assert.deepEqual(errs,[]);await b.close();console.log('features ok')})().catch(e=>{console.error(e);process.exit(1)})
