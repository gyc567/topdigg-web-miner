// 复现 _v 无限刷新：记录导航、请求、控制台
const puppeteer = require('puppeteer');

const URL_TO_TEST = process.argv[2] || 'https://topdigg.com/?_v=1';
const WATCH_MS = Number(process.argv[3] || 30000);

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const navs = [];
  const failed = [];
  const consoleMsgs = [];
  const allRequests = [];

  page.on('framenavigated', (f) => {
    if (f === page.mainFrame()) navs.push(f.url());
  });
  page.on('requestfailed', (r) =>
    failed.push(`${r.failure()?.errorText} ${r.url()}`),
  );
  page.on('response', (r) => {
    const u = r.url();
    if (r.status() >= 400) failed.push(`HTTP ${r.status()} ${u}`);
    if (u.includes('/assets/')) allRequests.push(`${r.status()} ${u.replace('https://www.topdigg.com', '').replace('https://topdigg.com', '')}`);
  });
  page.on('console', (m) => consoleMsgs.push(`[${m.type()}] ${m.text()}`));

  console.log('=== visiting', URL_TO_TEST);
  try {
    await page.goto(URL_TO_TEST, { waitUntil: 'networkidle2', timeout: 45000 });
  } catch (e) {
    console.log('goto error:', e.message);
  }
  await new Promise((r) => setTimeout(r, WATCH_MS));

  console.log('\n=== navigations:', navs.length);
  navs.forEach((u, i) => console.log(`  ${i + 1}. ${u}`));
  console.log('\n=== failed requests:', failed.length);
  [...new Set(failed)].slice(0, 20).forEach((f) => console.log('  ' + f));
  console.log('\n=== asset responses:');
  [...new Set(allRequests)].slice(0, 20).forEach((f) => console.log('  ' + f));
  console.log('\n=== console:');
  consoleMsgs.slice(0, 25).forEach((m) => console.log('  ' + m));

  await browser.close();
})();
