#!/usr/bin/env python3
"""
独立复核：分类筛选器命中率
不依赖任何生成脚本的结论，直接从落盘的 blog-meta-*.json 统计。
"""
import json, collections, os, sys

ROOT = '/home/admin/.openclaw/workspace-telecom/topdigg-web-miner'
LOCALES = ['zh-Hans', 'zh-Hant', 'en', 'ja', 'vi']

SLUGS = ["ai-tools", "ai-agent", "ai-application", "ai-analysis", "deep-analysis",
         "open-source", "review", "software-eng", "dev-efficiency", "research-paper",
         "policy-industry", "web-dev", "developer-career", "daily-report",
         "tech-breakthrough"]

fail = False
for loc in LOCALES:
    p = f'{ROOT}/src/lib/blog-meta-{loc}.json'
    if not os.path.exists(p):
        print(f'❌ 缺少 {p}')
        fail = True
        continue
    data = json.load(open(p, encoding='utf-8'))
    posts = data.get('posts', data if isinstance(data, list) else [])
    counts = collections.Counter()
    empty = 0
    for post in posts:
        cs = post.get('categories') or []
        if not cs:
            empty += 1
        for c in cs:
            counts[c] += 1
    total = len(posts)
    hit = {s: counts.get(s, 0) for s in SLUGS}
    zero = [s for s, n in hit.items() if n == 0]
    unknown = [c for c in counts if c not in SLUGS]
    print(f'--- {loc}: {total} 篇 | categories 为空 {empty} 篇')
    print(f'    命中: ' + '  '.join(f'{s}={n}' for s, n in hit.items() if n))
    if zero:
        print(f'    ❌ 命中 0 的筛选项: {zero}')
        fail = True
    if unknown:
        print(f'    ❌ 非 slug 的 categories 值: {unknown[:5]}')
        fail = True
    if empty:
        print(f'    ⚠️  {empty} 篇无 categories（不计入任何筛选）')

print()
print('=== 汇总 ===')
if fail:
    print('❌ 仍有筛选项命中 0 篇')
    sys.exit(1)
print('✅ 全部 15 个筛选项在 5 个 locale 下均命中 > 0 篇')
