const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  page.on('console', msg => {
    console.log(`[BROWSER CONSOLE] ${msg.text()}`);
  });

  console.log('First Load (Cold): Navigating to http://localhost:5173/...');
  let start = Date.now();
  await page.goto('http://localhost:5173/');
  await page.waitForFunction(() => typeof window.posters !== 'undefined' && window.posters.length > 0, { timeout: 15000 });
  console.log(`[Cold Load] Posters loaded in: ${Date.now() - start}ms`);

  // Print local storage state
  const isSeededFirst = await page.evaluate(() => localStorage.getItem('singlestore_db_seeded'));
  console.log(`singlestore_db_seeded in localStorage (first load): ${isSeededFirst}`);

  // Reload page (preserving localStorage)
  console.log('\nSecond Load (Warm): Navigating to http://localhost:5173/...');
  start = Date.now();
  await page.goto('http://localhost:5173/');
  await page.waitForFunction(() => typeof window.posters !== 'undefined' && window.posters.length > 0, { timeout: 15000 });
  console.log(`[Warm Load] Posters loaded in: ${Date.now() - start}ms`);

  const isSeededSecond = await page.evaluate(() => localStorage.getItem('singlestore_db_seeded'));
  console.log(`singlestore_db_seeded in localStorage (second load): ${isSeededSecond}`);
  
  await browser.close();
})();
