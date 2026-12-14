/**
 * 更新 TK 爆款雷达日报数据：读取 → 校验 → 写入 src/lib/tk-radar.json（可选 commit）
 *
 * 数据源在 VM 上（每天 07:00 Asia/Shanghai 由 cron 重新生成）：
 *   ~/workspace/tk-bestseller-radar/site-data/tk-radar.json
 *
 * 用法：
 *   node scripts/update-tk-radar.mjs                          # 用默认来源
 *   node scripts/update-tk-radar.mjs --from /path/to.json     # 指定本地文件
 *   node scripts/update-tk-radar.mjs --from https://.../x.json # 指定 URL
 *   node scripts/update-tk-radar.mjs --from ... --commit      # 顺手提交（触发 Vercel 部署）
 *
 * 来源优先级：--from > $TK_RADAR_SOURCE > ~/workspace/tk-bestseller-radar/site-data/tk-radar.json
 *
 * 校验不过就退出（码 1），仓库文件保持原样 —— 宁可页面停在前一版，也不要脏数据上线。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, "..");
const TARGET = path.join(projectRoot, "src/lib/tk-radar.json");

/** 页面渲染与纯函数依赖的顶层字段，缺一不可 */
const REQUIRED_KEYS = [
  "date",
  "top_sellers",
  "tiktok_full",
  "tiktok_top10",
  "deviantly_top10",
  "deviantly_products_top20",
  "category_mix_top20",
  "shops_top5",
  "overlap",
  "reasons",
  "reasons_note",
  "copyable_angles",
  "lessons",
  "replicate_skill_md",
  "scripts",
];

function parseArgs(argv) {
  const args = { from: null, commit: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--from") args.from = argv[++i];
    else if (argv[i] === "--commit") args.commit = true;
    else if (argv[i] === "--help" || argv[i] === "-h") args.help = true;
    else throw new Error(`未知参数：${argv[i]}`);
  }
  return args;
}

function defaultSource() {
  if (process.env.TK_RADAR_SOURCE) return process.env.TK_RADAR_SOURCE;
  return path.join(os.homedir(), "workspace/tk-bestseller-radar/site-data/tk-radar.json");
}

async function readSource(source) {
  if (/^https?:\/\//.test(source)) {
    const res = await fetch(source);
    if (!res.ok) throw new Error(`下载失败 HTTP ${res.status}：${source}`);
    return res.text();
  }
  if (!fs.existsSync(source)) throw new Error(`找不到来源文件：${source}`);
  return fs.readFileSync(source, "utf8");
}

function today(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

/** 校验新数据；返回 { date } 或抛出带人话的错误 */
function validate(data, currentDate) {
  if (typeof data !== "object" || data === null) throw new Error("数据不是 JSON 对象");
  const missing = REQUIRED_KEYS.filter((k) => data[k] === undefined || data[k] === null);
  if (missing.length) throw new Error(`缺少必需字段：${missing.join(", ")}`);

  const date = String(data.date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`date 不是 YYYY-MM-DD：${date}`);
  if (Number.isNaN(Date.parse(date))) throw new Error(`date 解析不了：${date}`);
  if (date < currentDate) throw new Error(`date 回退：新数据 ${date} 早于现有数据 ${currentDate}`);
  if (date > today(1)) throw new Error(`date 超前：新数据 ${date} 晚于今天 ${today()}`);

  for (const key of ["tiktok_full", "deviantly_top10", "category_mix_top20", "shops_top5", "reasons"]) {
    if (!Array.isArray(data[key]) || data[key].length === 0) {
      throw new Error(`${key} 必须是非空数组`);
    }
  }
  if (typeof data.replicate_skill_md !== "string" || !data.replicate_skill_md.trim()) {
    throw new Error("replicate_skill_md 必须是非空字符串");
  }
  if (!Array.isArray(data.scripts) || data.scripts.length === 0) {
    throw new Error("scripts 必须是非空数组");
  }
  return { date };
}

(async () => {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("*/")[0].replace(/^\/\*\*|^\s*\*/gm, ""));
    return;
  }

  const source = args.from || defaultSource();
  console.log(`[tk-radar] 来源：${source}`);

  const current = fs.existsSync(TARGET) ? JSON.parse(fs.readFileSync(TARGET, "utf8")) : {};
  const currentDate = current.date || "1970-01-01";

  let raw;
  try {
    raw = await readSource(source);
  } catch (err) {
    console.error(`[tk-radar] 读取失败：${err.message}`);
    process.exit(1);
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch (err) {
    console.error(`[tk-radar] JSON 解析失败：${err.message}`);
    process.exit(1);
  }

  let result;
  try {
    result = validate(data, currentDate);
  } catch (err) {
    console.error(`[tk-radar] 校验失败，拒绝写入：${err.message}`);
    process.exit(1);
  }

  if (result.date === currentDate) {
    console.log(`[tk-radar] 数据已是最新（${currentDate}），无需更新`);
    return;
  }

  // 保持与现有文件一致的格式：2 空格缩进、无尾换行
  fs.writeFileSync(TARGET, JSON.stringify(data, null, 2));
  console.log(
    `[tk-radar] 已更新：${currentDate} → ${result.date}（TikTok ${data.tiktok_full.length} 条 / ` +
      `Deviantly ${data.deviantly_top10.length} 条 / 原因 ${data.reasons.length} 条 / 脚本 ${data.scripts.length} 条）`
  );

  if (args.commit) {
    const { execFileSync } = await import("node:child_process");
    execFileSync("git", ["add", "src/lib/tk-radar.json"], { stdio: "inherit" });
    execFileSync("git", ["commit", "-m", `chore(tk-radar): 更新雷达日报数据 ${result.date}`], {
      stdio: "inherit",
    });
    console.log("[tk-radar] 已提交（push 后触发 Vercel 部署）");
  }
})();
