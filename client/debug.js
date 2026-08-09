import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));

  console.log('Navigating to http://localhost:5173/admin...');
  await page.goto('http://localhost:5173/admin');
  await new Promise(r => setTimeout(r, 2000));
  
  console.log('Navigating to http://localhost:5173/tin-tuc...');
  await page.goto('http://localhost:5173/tin-tuc');
  await new Promise(r => setTimeout(r, 2000));
  
  await browser.close();
})();
