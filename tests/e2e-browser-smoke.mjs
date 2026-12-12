// E2E 冒烟（真实浏览器 / puppeteer）：关键页面渲染 + TK 爆款雷达数据 + 多语言
//
// Usage:
//   E2E_BASE=https://www.topdigg.com node tests/e2e-browser-smoke.mjs
//
// 断言：
//   1. 关键页面返回 200，有非空 <h1>，不是 404 组件
//   2. 关键页面无 JS 运行时错误、无同源资源 404（chunk 加载失败也会被抓到）
//   3. 从首页点击「TK 爆款雷达」菜单能 SPA 跳转到 /tk-radar 并渲染出榜单
//   4. /tk-radar 渲染出 tk-radar.json 里全部 Top10 商品名，图表与复制按钮存在
//   5. 5 种语言下 /tk-radar 菜单入口存在且页面正常渲染
//
// 退出码：0 = 全部通过；1 = 有断言失败

import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';

const BASE = (process.env.E2E_BASE || 'https://www.topdigg.com').replace(/\/$/, '');
const projectRoot = path.resolve(import.meta.dirname, '..');
const LOCALES = ['zh-Hans', 'zh-Hant', 'en', 'ja', 'vi'];

const PAGES = [
  '/',
  '/blog',
  '/ai-daily',
  '/ai-products',
  '/money-lab',
  '/finance-daily',
  '/twitter',
  '/tk-radar',
  '/external-links',
  '/aura-workbench',
  '/creators',
  '/about',
  '/privacy',
];

const failures = [];
let checks = 0;

function assert(cond, msg) {
  checks++;
  if (!cond) {
    failures.push(msg);
    console.log(`  FAIL ${msg}`);
  } else {
    console.log(`  PASS ${msg}`);
  }
}

function readRadarNames() {
  const raw = fs.readFileSync(path.join(projectRoot, 'src/lib/tk-radar.json'), 'utf8');
  const data = JSON.parse(raw);
  const tiktok = (data.top_sellers?.tiktok_by_sold?.items || []).slice(0, 10).map((i) => i.name);
  const deviantly = (data.top_sellers?.deviantly_by_daily_units?.items || []).slice(0, 10).map((i) => i.name);
  return { date: data.date, tiktok, deviantly };
}

async function newPage(browser) {
  const page = await browser.newPage();
  page.setDefaultTimeout(20000);
  const errors = [];
  const failed = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  page.on('response', (res) => {
    const url = res.url();
    if (res.status() >= 400 && url.startsWith(BASE)) failed.push(`${res.status()} ${url}`);
  });
  page.on('requestfailed', (req) => failed.push(`failed ${req.url()}`));
  return { page, errors, failed };
}

(async () => {
  const radar = readRadarNames();
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    console.log(`\n=== E2E browser smoke @ ${BASE} ===`);

    console.log(`\n[1] 关键页面渲染`);
    for (const p of PAGES) {
      const { page, errors, failed } = await newPage(browser);
      try {
        const res = await page.goto(`${BASE}${p}`, { waitUntil: 'networkidle2' });
        assert(res.status() === 200, `${p} 返回 200（实际 ${res.status()}）`);
        // SPA 路由切换时旧页面已卸载、新页面还在 lazy load，等 h1 真正挂载
        await page
          .waitForFunction(
            () => {
              const h = document.querySelector('h1');
              return !!h && (h.textContent || '').trim().length > 0;
            },
            { timeout: 15000 }
          )
          .catch(() => {});
        const info = await page.evaluate(() => ({
          title: document.title,
          h1: (document.querySelector('h1')?.textContent || '').trim(),
          body: document.body.innerText.slice(0, 4000),
        }));
        assert(info.h1.length > 0, `${p} 有非空 h1`);
        assert(!info.body.includes('Oops! 页面不存在'), `${p} 不是 404 组件`);
        assert(info.title.length > 0, `${p} 有非空 title`);
        assert(errors.length === 0, `${p} 无 JS 报错（实际 ${errors.length}）`);
        errors.slice(0, 3).forEach((e) => console.log(`      ! ${e}`));
        assert(failed.length === 0, `${p} 无同源资源 4xx/5xx（实际 ${failed.length}）`);
        failed.slice(0, 3).forEach((f) => console.log(`      ! ${f}`));
      } finally {
        await page.close();
      }
    }

    console.log(`\n[2] 首页点击「TK 爆款雷达」菜单`);
    {
      const { page, errors } = await newPage(browser);
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle2' });
      const clicked = await page.evaluate(() => {
        const link = [...document.querySelectorAll('header a')].find((a) => a.getAttribute('href') === '/tk-radar');
        if (!link) return false;
        link.click();
        return true;
      });
      assert(clicked, 'header 里能找到指向 /tk-radar 的菜单入口');
      await page.waitForFunction(() => location.pathname === '/tk-radar', { timeout: 15000 });
      const h1 = await page.evaluate(() => (document.querySelector('h1')?.textContent || '').trim());
      assert(h1.length > 0, `点击后 SPA 渲染出 h1（实际 "${h1.slice(0, 40)}"）`);
      assert(errors.length === 0, `点击跳转过程无 JS 报错（实际 ${errors.length}）`);
      errors.slice(0, 3).forEach((e) => console.log(`      ! ${e}`));
      await page.close();
    }

    console.log(`\n[3] /tk-radar 数据渲染`);
    {
      const { page, errors } = await newPage(browser);
      await page.goto(`${BASE}/tk-radar`, { waitUntil: 'networkidle2' });
      const text = await page.evaluate(() => document.body.innerText);
      const missing = [...radar.tiktok, ...radar.deviantly].filter((n) => n && !text.includes(n));
      assert(missing.length === 0, `Top10 商品名全部渲染（缺失 ${missing.length}：${missing.slice(0, 3).join(', ')}）`);
      assert(text.includes(radar.date), `榜单日期 ${radar.date} 出现在页面上`);
      const counts = await page.evaluate(() => ({
        buttons: document.querySelectorAll('button').length,
        svg: document.querySelectorAll('svg').length,
        bars: document.querySelectorAll('[class*="h-"], [style*="width"]').length,
      }));
      assert(counts.buttons >= 2, `复制按钮存在（${counts.buttons} 个）`);
      assert(counts.svg >= 1, `图表 SVG 存在（${counts.svg} 个）`);
      assert(errors.length === 0, `/tk-radar 无 JS 报错（实际 ${errors.length}）`);
      errors.slice(0, 5).forEach((e) => console.log(`      ! ${e}`));
      await page.close();
    }

    console.log(`\n[4] 多语言下的 /tk-radar`);
    for (const locale of LOCALES) {
      const { page, errors } = await newPage(browser);
      await page.goto(`${BASE}/tk-radar`, { waitUntil: 'domcontentloaded' });
      await page.evaluate((lang) => localStorage.setItem('i18nextLng', lang), locale);
      await page.reload({ waitUntil: 'networkidle2' });
      const info = await page.evaluate(() => {
        const navLink = [...document.querySelectorAll('header a')].find((a) => a.getAttribute('href') === '/tk-radar');
        return {
          navLabel: (navLink?.textContent || '').trim(),
          h1: (document.querySelector('h1')?.textContent || '').trim(),
        };
      });
      assert(info.navLabel.length > 0, `[${locale}] 菜单「TK 爆款雷达」标签非空`);
      assert(info.h1.length > 0, `[${locale}] /tk-radar 有 h1`);
      assert(errors.length === 0, `[${locale}] 无 JS 报错（实际 ${errors.length}）`);
      errors.slice(0, 3).forEach((e) => console.log(`      ! ${e}`));
      await page.close();
    }
  } finally {
    await browser.close();
  }

  console.log(`\n========================================`);
  console.log(`断言数: ${checks}  失败: ${failures.length}`);
  if (failures.length) {
    console.log('\nFAILURES:');
    failures.forEach((f) => console.log(`  - ${f}`));
    process.exit(1);
  }
  console.log('\nALL BROWSER ASSERTIONS PASSED');
})();
