const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  console.log('--- Cold Load ---');
  let start = Date.now();
  await page.goto('http://localhost:5173/');
  
  // Wait for the first product link to render
  try {
    await page.waitForSelector('a[href^="/product/"]', { timeout: 15000 });
    console.log(`[Cold Load] First product card rendered in: ${Date.now() - start}ms`);
  } catch (err) {
    console.error('[Cold Load Error] Product card did not render:', err.message);
  }

  console.log('\n--- Warm Load (Cached) ---');
  start = Date.now();
  await page.goto('http://localhost:5173/');
  
  try {
    await page.waitForSelector('a[href^="/product/"]', { timeout: 15000 });
    console.log(`[Warm Load] First product card rendered in: ${Date.now() - start}ms`);
  } catch (err) {
    console.error('[Warm Load Error] Product card did not render:', err.message);
  }

  await browser.close();
})();
