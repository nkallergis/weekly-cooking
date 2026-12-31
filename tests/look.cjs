// Θέματα, χρώματα, αντίθεση κειμένου, μικρή οθόνη.
const {chromium,devices}=require('playwright'),assert=require('assert'),{all}=require('./page.cjs');const S=__dirname+'/shots/';
const lum=c=>{const v=c.map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['Pixel 7'],defaultBrowserType:undefined,locale:'el-GR',colorScheme:'light'});await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'text/javascript',body:'export default {apiKey:\"\"}'}));const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>{console.log('ERR',e);process.exitCode=1});
await p.clock.setFixedTime(new Date('2026-12-26T10:00:00+02:00'));await p.goto(`http://localhost:${process.env.PORT||8123}/`);await require('./page.cjs').ready(p);await p.click('[data-act=fill]');await p.waitForTimeout(400);await p.screenshot({path:S+'n1.png'});
await p.click('[data-tab=list]');for(let i=0;i<4;i++)await p.locator('[data-act=check][aria-pressed=false]').first().click();await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(400);await p.screenshot({path:S+'n2.png'});
await p.click('[data-act=settings]'); await all(p);await p.waitForTimeout(200);await p.screenshot({path:S+'n3.png'});
await p.click('[data-theme-v=dark]');
const bad=[];for(const t of ['light','dark'])for(const a of ['coral','amber','green','teal','blue','plum']){await p.click(`[data-theme-v=${t}]`);await p.click(`[data-accent-v=${a}]`);
 const r=await p.evaluate(()=>{const x=document.createElement('canvas').getContext('2d',{willReadFrequently:true});const v=n=>{const d=document.createElement('i');d.style.color=`var(${n})`;document.body.append(d);x.fillStyle='#000';x.clearRect(0,0,1,1);x.fillStyle=getComputedStyle(d).color;x.fillRect(0,0,1,1);d.remove();return [...x.getImageData(0,0,1,1).data].slice(0,3)};return [['--on','--accent'],['--accent-ink','--bg'],['--accent-ink','--tint'],['--soft','--bg'],['--soft','--card'],['--warn','--bg']].map(([f,g])=>[f,g,v(f),v(g)])});
 for(const [f,g,x,y] of r){const [h,l]=[lum(x),lum(y)].sort((m,n)=>n-m);const k=(h+.05)/(l+.05);if(k<4.5)bad.push([t,a,f,g,k.toFixed(2)].join(' '))}}
console.log('low contrast:',bad);
await p.click('[data-accent-v=coral]');await p.reload();assert.equal(await p.evaluate(()=>Look.get().accent),'coral');await p.evaluate(()=>localStorage.setItem('cooking-look',JSON.stringify({theme:'dark',accent:'coral'})));await p.reload();assert.equal(await p.evaluate(()=>Look.get().accent),'amber');assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'dark');
await p.waitForTimeout(300);await p.screenshot({path:S+'n4.png'});await p.click('[data-tab=meals]');await p.waitForTimeout(200);await p.screenshot({path:S+'n5.png'});
await p.setViewportSize({width:320,height:640});for(const t of ['week','list','meals']){await p.click(`[data-tab=${t}]`);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),t)}
await b.close();console.log('look ok')})().catch(e=>{console.error(e);process.exit(1)})
