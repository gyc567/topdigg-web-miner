/**
 * 检查 TK 爆款雷达数据是否过期。
 *
 * 数据由 VM 上的 cron 每天 07:00 生成。若这条链路断了（cron 没跑 / 没拷进仓库 /
 * 没触发部署），线上 /tk-radar 会一直展示旧快照 —— 这个脚本就是断流告警。
 *
 * 用法：
 *   node scripts/check-tk-radar-freshness.mjs                # 默认容忍 2 天
 *   node scripts/check-tk-radar-freshness.mjs --max-age-days 1
 *
 * 退出码：0 = 新鲜；1 = 过期（调用方应告警）
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, "..");
const TARGET = path.join(projectRoot, "src/lib/tk-radar.json");

function parseArgs(argv) {
  const args = { maxAgeDays: 2 };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--max-age-days") args.maxAgeDays = Number(argv[++i]);
  }
  return args;
}

/** date 与今天相差几天（今天=0，昨天=1） */
export function daysBehind(date, now = new Date()) {
  const target = Date.parse(`${date}T00:00:00Z`);
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.round((today - target) / 86400000);
}

const args = parseArgs(process.argv.slice(2));
if (!fs.existsSync(TARGET)) {
  console.error(`[tk-radar] 找不到数据文件：${TARGET}`);
  process.exit(1);
}

const { date } = JSON.parse(fs.readFileSync(TARGET, "utf8"));
const behind = daysBehind(date);

if (behind < 0) {
  console.error(`[tk-radar] 数据日期 ${date} 在未来，疑似时钟/数据异常`);
  process.exit(1);
}
if (behind > args.maxAgeDays) {
  console.error(
    `[tk-radar] 数据已过期：${date}，距今 ${behind} 天（阈值 ${args.maxAgeDays} 天）。` +
      `请检查 VM 上的 cron 与拷贝/部署链路。`
  );
  process.exit(1);
}

console.log(`[tk-radar] 数据 ${date}，距今 ${behind} 天，在阈值（${args.maxAgeDays} 天）内`);
