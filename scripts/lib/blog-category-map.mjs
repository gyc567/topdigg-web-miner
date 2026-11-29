/**
 * blog-category-map.mjs
 *
 * Single source of truth for blog category normalization.
 *
 * WHY THIS FILE EXISTS
 * --------------------
 * Source articles carry ~590 *raw* category labels across 5 languages
 * ("Deep Dive", "深度解析", "レビュー", "Đánh giá", ...). The UI filter
 * (CategoryFilter) offers a fixed vocabulary of *slugs* and matches with
 * `post.categories.includes(slug)`.
 *
 * Before this file, build-blog.js copied raw labels straight into
 * blog-meta.json while the filter compared against slugs -> the two
 * vocabularies never overlapped -> every filter option matched 0 posts.
 *
 * Two mechanisms, applied in order:
 *   ① EXACT   — full-label -> slug, for labels that would collide if
 *               matched as substrings (e.g. "AI" must not match "AI Agent").
 *   ② KEYWORD — substring match, for the long tail of localized labels.
 *
 * Both Node (build scripts) and the browser bundle read the *generated*
 * artifact src/lib/blog-category-map.json, so there is exactly one mapping.
 */

// ---------------------------------------------------------------------------
// Slug vocabulary (the fixed set the UI offers)
// ---------------------------------------------------------------------------
export const SLUGS = [
  "ai-tools",
  "ai-agent",
  "ai-application",
  "ai-analysis",
  "deep-analysis",
  "open-source",
  "review",
  "software-eng",
  "dev-efficiency",
  "research-paper",
  "policy-industry",
  "web-dev",
  "developer-career",
  "daily-report",
  "tech-breakthrough",
];

const VALID = new Set(SLUGS);

// ---------------------------------------------------------------------------
// ① EXACT label -> slug
// ---------------------------------------------------------------------------
export const EXACT = {
  // Generic
  "AI": "ai-analysis",
  "AI & ML": "ai-analysis",
  "AI技术": "ai-analysis",
  "AI技術": "ai-analysis",
  "观点": "deep-analysis",
  "觀點": "deep-analysis",
  "Opinion": "deep-analysis",
  "オピニオン": "deep-analysis",
  "Quan Điểm": "deep-analysis",

  // Agents
  "Agent Systems": "ai-agent",
  "Artificial Intelligence Agents": "ai-agent",
  "Multi-Agent Systems": "ai-agent",
  "浏览器Agent": "ai-agent",
  "瀏覽器Agent": "ai-agent",

  // Daily reports
  "Daily Report": "daily-report",
  "每日报告": "daily-report",
  "每日報告": "daily-report",
  "デイリーレポート": "daily-report",
  "Báo cáo hàng ngày": "daily-report",

  // Breakthroughs
  "Tech Breakthrough": "tech-breakthrough",
  "技术突破": "tech-breakthrough",
  "技術突破": "tech-breakthrough",
  "Đột phá công nghệ": "tech-breakthrough",

  // Content / marketing
  "内容创作": "policy-industry",
  "行业观察": "policy-industry",
  "行業觀察": "policy-industry",
  "行業界觀察": "policy-industry",
  "業界観察": "policy-industry",
  "Industry Observation": "policy-industry",
  "Quan sát ngành": "policy-industry",
  "技术工具": "ai-tools",
  "技術工具": "ai-tools",
  "Công cụ công nghệ": "ai-tools",
  "技术研究": "research-paper",
  "技術研究": "research-paper",
  "Nghiên cứu công nghệ": "research-paper",
  "內容創作": "policy-industry",
  "Content Creation": "policy-industry",
  "Sáng tạo nội dung": "policy-industry",
  "生活方式": "policy-industry",
  "Lifestyle": "policy-industry",
  "Lối sống": "policy-industry",

  // Crypto / macro
  "加密货币": "policy-industry",
  "加密貨幣": "policy-industry",
  "Tiền mã hóa": "policy-industry",
  "Crypto": "policy-industry",
  "宏观财经": "policy-industry",
  "宏觀財經": "policy-industry",
  "Kinh tế vĩ mô": "policy-industry",
  "国际贸易": "policy-industry",
  "國際貿易": "policy-industry",
  "Thương mại quốc tế": "policy-industry",

  // Misc domain tags
  "创意项目": "dev-efficiency",
  "創意項目": "dev-efficiency",
  "Dự án sáng tạo": "dev-efficiency",
  "腾讯": "policy-industry",
  "騰訊": "policy-industry",
  "テンセント": "policy-industry",
  "Tencent": "policy-industry",
  "项目管理": "software-eng",
  "專案管理": "software-eng",
  "プロジェクト管理": "software-eng",
  "Project Management": "software-eng",
  "Quản lý dự án": "software-eng",
  "协作协议": "software-eng",
  "協作協定": "software-eng",
  "Collaboration Protocol": "software-eng",
  "Giao thức hợp tác": "software-eng",
  "本地优先": "software-eng",
  "本地優先": "software-eng",
  "本機優先": "software-eng",
  "Local-First": "software-eng",
  "ローカルファースト": "software-eng",
  "Ưu tiên cục bộ": "software-eng",
  "运行环境": "software-eng",
  "運行環境": "software-eng",
  "Môi trường chạy": "software-eng",
  "工程实践": "software-eng",
  "工程實踐": "software-eng",
  "Engineering Practice": "software-eng",
  "Thực hành kỹ thuật": "software-eng",
  "软件架构": "software-eng",
  "軟件架構": "software-eng",
  "Software Architecture": "software-eng",
  "ソフトウェアアーキテクチャ": "software-eng",
  "Kiến trúc phần mềm": "software-eng",
  "技术架构": "software-eng",
  "技術架構": "software-eng",
  "Tech Architecture": "software-eng",
  "Kiến trúc công nghệ": "software-eng",
  "技术框架": "ai-application",
  "技術框架": "ai-application",
  "AI框架": "ai-application",
  "AIフレームワーク": "ai-application",
  "AI Framework": "ai-application",
  "Khung AI": "ai-application",
  "AI架构": "ai-application",
  "AI架構": "ai-application",
  "AI Architecture": "ai-application",
  "AIアーキテクチャ": "ai-application",
  "Kiến trúc AI": "ai-application",
  "技术解析": "deep-analysis",
  "技術解析": "deep-analysis",
  "Phân tích kỹ thuật": "deep-analysis",
  "编程助手": "ai-tools",
  "編程助手": "ai-tools",
  "Programming Assistant": "ai-tools",
  "プログラミングアシスタント": "ai-tools",
  "Trợ Lý Lập Trình": "ai-tools",
  "研究": "ai-analysis",
  "Research": "ai-analysis",
  "AI研究": "ai-analysis",
};

// ---------------------------------------------------------------------------
// ② Keyword -> slug (substring match, case-insensitive)
// ---------------------------------------------------------------------------
export const KEYWORDS = {
  "ai-tools": [
    "ai tool", "ai tools", "ai工具", "ai 工具", "aiツール", "ai ツール",
    "công cụ ai", "developer tool", "developer tools", "开发工具", "開發工具",
    "開発ツール", "công cụ phát triển", "go tool", "go工具", "生产力工具",
    "生產力工具", "生産性ツール", "productivity tool", "internal tool",
    "内部工具", "內部工具", "low-code", "低代码", "低代碼", "scripting tool",
    "脚本工具", "công cụ script", "cli tool", "cli工具", "cli ツール",
    "命令行工具", "命令列工具", "コマンドラインツール", "terminal",
    "终端", "終端", "下载工具", "download tool", "rust", "typescript",
    "javascript", "python", "编程助手", "編程助手", "programming assistant",
    "プログラミングアシスタント", "trợ lý lập trình", "ai programming assistant",
  ],
  "ai-agent": [
    "ai agent", "aiagent", "agent skill", "agent技能", "agent スキル",
    "智能体", "智慧體", "人工智能代理", "aiエージェント", "web agent",
    "web代理", "多智能体", "多代理系统", "多代理系統", "multi-agent",
    "multi agent", "マルチエージェント", "hệ thống đa agent", "agent framework",
    "agent框架", "agentフレームワーク", "agent skill", "khung agent",
    "orchestration", "编排", "编排", "browser agent", "浏览器agent",
  ],
  "ai-application": [
    "ai应用", "ai應用", "ai 應用", "ai 编程", "ai 編程", "ai programming",
    "ai编程", "ai框架", "ai框架解析", "ai framework", "aiフレームワーク",
    "prompt engineering", "提示词", "工作流", "工作流引擎", "workflow engine",
    "workflow", "递归自我改进", "遞迴自我改進", "recursive self-improving",
    "tool calling", "工具调用", "工具調用", "ツール呼び出し", "edge computing",
    "边缘计算", "邊緣計算", "エッジコンピューティング", "ai infra", "推理优化",
    "长上下文推理", "多模态ai", "多模態ai", "multimodal ai", "マルチモーダルai",
    "ai đa phương thức", "ai模型", "ai 模型", "aiモデル", "ai mô hình",
    "本地 ai", "本地ai", "local ai", "ローカル ai", "ai cục bộ", "模型压缩",
    "模型壓縮", "モデル圧縮", "nén mô hình", "speech synthesis", "语音合成",
    "語音合成", "音声合成", "tổng hợp giọng nói", "ai编程", "ai 编程",
  ],
  "ai-analysis": [
    "ai analysis", "ai分析", "ai 分析", "ai前沿", "ai frontier", "aiフロンティア",
    "ai研究", "ai research", "ai 科研", "大语言模型", "大語言模型",
    "large language model", "llm", "machine learning", "机器学习", "機械学習",
    "máy học", "多模态学习", "多模態学習", "マルチモーダル学習",
    "học đa phương thức", "llm evaluation", "llm评估", "llm評価",
    "大模型评估", "大模型評估", "模型评测", "模型評測", "ai datasets",
    "ai数据集", "ai數據集", "aiデータセット", "tập dữ liệu ai", "finetuning",
    "微调", "微調", "ファインチューニング", "fine-tuning", "ai & ml",
    "人工智能", "人工智慧", "artificial intelligence",
  ],
  "deep-analysis": [
    "深度解析", "深度分析", "深度观察", "深度觀察", "深度", "深層解析",
    "deep dive", "deep analysis", "phân tích chuyên sâu", "phân tích sâu",
    "phan tich chuyen sau", "技術深度", "技术深度", "技術深掘り", "chuyên sâu",
    "phân tích sản phẩm", "产品深度分析", "產品深度分析", "製品深部分析",
    "chuyên sâu kỹ thuật", "phân tích dự án", "项目分析", "專案分析",
    "プロジェクト分析", "open source project analysis", "开源项目分析",
    "開源項目分析", "開源專案分析", "プロジェクト解析", "产品分析",
    "產品分析", "phân tích dự án nguồn mở", "彻底解説", "徹底解説",
    "深入", "chuyên sâu", "技术解析", "技術解析", "phân tích kỹ thuật",
  ],
  "open-source": [
    "开源项目", "开源專案", "開源項目", "开源項目", "open source",
    "オープンソース", "mã nguồn mở", "ma nguon mo", "cong cu nguon mo",
    "开源模型", "開源模型", "オープンソースモデル", "mô hình mã nguồn mở",
    "开源框架", "開源框架", "オープンソースフレームワーク",
    "mã hình mã nguồn mở", "开源工具", "開源工具", "オープンソースツール",
    "vercel 开源", "vercel 開源", "vercelオープンソース", "微软开源",
    "microsoft開源", "microsoftオープンソース", "open source philosophy",
    "开源哲学", "開源哲學", "オープンソース哲学", "open source framework",
    "open source model",
  ],
  "review": [
    "评测", "評測", "レビュー", "đánh giá", "review", "工具评测", "工具测评",
    "ai工具评测", "aiツールレビュー", "ai工具評測", "ai工具解析", "ai工具使用",
    "ai ツール深度解析", "ai 工具深度解析", "ai tool deep dive",
    "phân tích công cụ ai", "技能评估", "技能評估", "スキル評価",
    "đánh giá kỹ năng", "evaluation framework", "评估框架", "評估框架",
    "評価フレームワーク", "khung đánh giá", "framework đánh giá", "模型评测",
    "ai工具评", "ai 工具評測",
  ],
  "software-eng": [
    "软件工程", "軟體工程", "ソフトウェア工学", "software engineering",
    "kỹ nghệ phần mềm", "技術架構", "技术架构", "tech architecture", "架构设计",
    "架構設計", "アーキテクチャ設計", "thiết kế kiến trúc", "programming language",
    "编程语言", "編程語言", "プログラミング言語", "ngôn ngữ lập trình",
    "functional programming", "函数式编程", "clojure", "代码审查", "代碼審查",
    "コードレビュー", "code review", "code quality", "代码质量", "代碼品質",
    "chất lượng code", "最佳实践", "最佳實踐", "ベストプラクティス",
    "thực hành tốt nhất", "devops", "测试实践", "測試實踐", "テスト実践",
    "thực hành", "自动化测试", "自動化測試", "kiểm thử tự động",
    "技术架构", "technical deep dive", "技术深度", "软件架构", "軟件架構",
  ],
  "dev-efficiency": [
    "降本增效", "开发效率", "開發效率", "開発効率", "development efficiency",
    "hiệu suất phát triển", "automation", "自动化优化", "自動化優化",
    "自动化", "自動化", "cost optimization", "成本优化", "效率提升",
    "效率向上", "cải thiện hiệu suất", "企业数字化", "企業數位化",
    "số hóa doanh nghiệp", "团队协作", "團隊協作", "チームコラボレーション",
    "cộng tác đội nhóm", "developer experience", "开发者体验", "開發者體驗",
    "trải nghiệm nhà phát triển", "low-code", "快速开发", "phát triển nhanh",
    "rapid development", "design system", "设计系统", "設計系統",
    "thiết kế hệ thống", "最佳实践", "内部工具", "內部工具",
  ],
  "research-paper": [
    "论文", "論文", "paper", "academic research", "学术研究", "學術研究",
    "학술 연구", "技術論文解讀", "论文解读", "論文解讀", "论文解析", "論文解析",
    "paper analysis", "deep paper analysis", "bài báo", "phân tích bài báo",
    "論文徹底解説", "論文解説", "论文深度解析", "bài báo lý thuyết",
    "编程语言理论", "編程語言理論", "プログラミング言語理論", "lý thuyết",
    "数学", "toán học", "thought method", "思维方法",
  ],
  "policy-industry": [
    "政策解读", "政策解讀", "产业趋势", "產業趨勢", "企业合规", "企業合規",
    "合规", "合規", "监管", "監管", "giám sát", "regulation", "policy",
    "行业分析", "行業分析", "phân tích ngành", "marketing", "营销", "行銷",
    "マーケティング", "content marketing", "内容营销", "內容行銷",
    "コンテンツマーケティング", "内容运营", "內容運營", "user growth",
    "用户增长", "用戶增長", "创业", "創業", "スタートアップ", "khởi nghiệp",
    "startup growth", "ai新闻", "ai日報", "ai daily", "转载", "轉載",
    "内容策略", "content strategy",
  ],
  "web-dev": [
    "web 开发", "web開發", "前端开发", "前端開發", "全栈框架", "全棧框架",
    "react", "vue", "electron", "桌面应用", "桌面應用", "desktop app",
    "游戏开发", "遊戲開發", "video production", "视频制作", "視頻製作",
    "動画製作", "motion design", "运动设计", "運動設計", "sản xuất video",
    "写作工具", "寫作工具", "cloud native", "云原生", "雲原生", "监控运维",
    "監控運維", "observability", "可观测性", "可觀測性", "游戏", "遊戲",
    "linux", "操作系统", "操作系統", "hệ điều hành", "linux distribution",
    "linux 发行版", "linux 發行版", "bản phân phối linux",
  ],
  "developer-career": [
    "入门教程", "入門教程", "入门指南", "入門ガイド", "hướng dẫn", "getting started",
    "程序员成长", "程式設計師成長", "lập trình viên phát triển", "职业发展",
    "職業發展", "キャリア", "developer growth", "chuyên gia", "技术教程",
    "技術教程", "hướng dẫn phương pháp phát triển", "开发方法论", "開發方法論",
    "開発方法論", "development methodology", "phương pháp luận phát triển",
    "ai日报",
  ],
};

// Precompute lowercase keyword index once.
const KEYWORD_INDEX = Object.entries(KEYWORDS).flatMap(([slug, kws]) =>
  kws.map((kw) => [slug, kw.toLowerCase()])
);

/**
 * Expand raw `categories` entries into individual labels.
 *
 * A single YAML list item may itself hold several comma-separated labels:
 *
 *   categories:
 *     - AI Tools, Design Systems, Tech Architecture
 *
 * YAML parses that as ONE string, so without splitting, "AI Tools" would
 * never be looked up on its own and the whole entry would collapse into one
 * compound label that matches no EXACT rule.
 *
 * Handles both source shapes: inline arrays (["AI", "Machine Learning"])
 * and block lists. Quotes are stripped per part.
 *
 * @param {unknown} raw
 * @returns {string[]} individual, trimmed, non-empty labels
 */
export function expandLabels(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const entry of raw) {
    if (entry === null || entry === undefined) continue;
    for (const part of String(entry).split(',')) {
      const v = part.trim().replace(/^["']|["']$/g, '').trim();
      if (v) out.push(v);
    }
  }
  return out;
}

/**
 * Resolve one raw label to zero or more slugs.
 * @param {string} raw
 * @returns {string[]} sorted unique slugs
 */
export function resolveConcepts(raw) {
  if (!raw) return [];
  const label = String(raw).trim();
  if (!label) return [];

  const out = new Set();

  // ① exact
  const exact = EXACT[label];
  if (exact && VALID.has(exact)) out.add(exact);
  const exactLower = EXACT[label.toLowerCase()];
  if (exactLower && VALID.has(exactLower)) out.add(exactLower);

  // ② keyword substring
  const s = label.toLowerCase().replace(/\s+/g, " ");
  for (const [slug, kw] of KEYWORD_INDEX) {
    if (s.includes(kw)) out.add(slug);
  }

  return [...out].sort();
}
