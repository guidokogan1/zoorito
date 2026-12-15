const { chromium } = require('playwright');
const [,, url, out, w, h, actions] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader','--use-gl=angle'] });
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DSF||1), hasTouch: +w < 600, isMobile: +w < 600 });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  if (process.env.SEED) await p.addInitScript(s => { const o = JSON.parse(s); for (const [k, v] of Object.entries(o)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, process.env.SEED);
  await p.goto(url);
  await p.waitForTimeout(+(process.env.WAIT || 6000));
  for (const a of (actions || '').split(' ;; ').filter(Boolean)) {
    const k = a.slice(0, a.indexOf('=')), v = a.slice(a.indexOf('=') + 1);
    if (k === 'click') await p.evaluate(s => { const e = document.querySelector(s); if (e) e.click(); else throw new Error('no ' + s); }, v);
    if (k === 'wait') await p.waitForTimeout(+v);
    if (k === 'key') await p.keyboard.press(v);
    if (k === 'shot') await p.screenshot({ path: v });
    if (k === 'el') { const [sel,f]=v.split('@'); await p.locator(sel).screenshot({ path: f }); }
    if (k === 'tap') { const [x,y]=v.split(',').map(Number); await p.mouse.click(x,y); }
    if (k === 'wheel') { const [x,y,n]=v.split(',').map(Number); await p.mouse.move(x,y); for(let i=0;i<n;i++){ await p.mouse.wheel(0,-240); await p.waitForTimeout(120);} await p.waitForTimeout(900); }
    if (k === 'eval') console.log(await p.evaluate(v));
  }
  await p.screenshot({ path: out });
  console.log(JSON.stringify({ out, errs: errs.slice(0, 5) }));
  await b.close();
})();
