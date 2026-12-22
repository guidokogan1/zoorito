// Use the real demo and observe the same plans consumed by the movement loop.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');

async function main() {
  const url = new URL('?demo=bienestar', process.argv[2] || 'http://127.0.0.1:3000');
  assert.ok(['localhost','127.0.0.1'].includes(url.hostname));
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH, args: ['--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route(url.href, async route => {
      const response = await route.fetch();
      const html = await response.text();
      const marker = 'if(plan){b.plan=plan;return;}';
      assert.ok(html.includes(marker));
      await route.fulfill({response, body:html.replace(marker,
        'if(plan){(window.observed ||= {})[b.sp] = plan;b.plan=plan;return;}')});
    });
    await page.goto(url.href);
    await page.waitForFunction(() => Object.keys(window.observed || {}).length === 3);
    const plans = await page.evaluate(() => window.observed);
    assert.equal(plans.jirafa.act,'Idle');
    assert.ok(plans.jirafa.look);
    assert.equal(plans.mono.act,'Attack_Headbutt');
    assert.ok(plans.mono.look);
    assert.equal(plans.hipopotamo.act,'Walk');
    const moods = await page.locator('#tags .tag').evaluateAll(tags => tags.map(tag => tag.classList.contains('ok')));
    assert.ok(moods.length >= 3 && moods.every(Boolean), 'todos los corrales del zoo de muestra están bien: ' + moods);
    assert.deepEqual(errors,[]);
    console.log('OK — corrales que están bien y tres conductas en el zoo de muestra');
  } finally { await browser.close(); }
}
main().catch(error => {console.error(error);process.exitCode=1;});
