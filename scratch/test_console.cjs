const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => {
    console.log(`[${msg.type()}] ${msg.text()}`);
  });

  page.on('pageerror', err => {
    console.log(`[PAGE ERROR] ${err.toString()}`);
  });

  console.log('Navigating to http://localhost:5173/...');
  const start = Date.now();
  await page.goto('http://localhost:5173/');
  
  console.log('Waiting 12 seconds for potential timeouts...');
  await page.waitForTimeout(12000);
  
  console.log(`Total duration: ${Date.now() - start}ms`);
  await browser.close();
})();
