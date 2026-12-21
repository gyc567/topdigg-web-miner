import type { SupportedLocale } from "@/lib/locale";

type LabelMap = Record<SupportedLocale, string>;

const CATEGORY_CANONICAL: Record<string, string> = {
  "技能变现": "skill",
  "技能變現": "skill",
  "Skill Monetization": "skill",
  "工具推荐": "tools",
  "工具推薦": "tools",
  "Tool Recommendations": "tools",
  "支付工具": "payment",
  "Payment Tools": "payment",
  "电商带货": "commerce",
  "電商帶貨": "commerce",
  "信息差": "info",
  "資訊差": "info",
  Methodology: "method",
  方法论: "method",
  方法論: "method",
  Retrospective: "review",
  复盘: "review",
  復盤: "review",
};

const CATEGORY_LABELS: Record<string, LabelMap> = {
  skill: { "zh-Hans": "技能变现", "zh-Hant": "技能變現", en: "Skill Monetization", ja: "スキル収益化", vi: "Kiếm tiền bằng kỹ năng" },
  tools: { "zh-Hans": "工具推荐", "zh-Hant": "工具推薦", en: "Tool Recommendations", ja: "ツール紹介", vi: "Gợi ý công cụ" },
  payment: { "zh-Hans": "支付工具", "zh-Hant": "支付工具", en: "Payment Tools", ja: "決済ツール", vi: "Công cụ thanh toán" },
  commerce: { "zh-Hans": "电商带货", "zh-Hant": "電商帶貨", en: "Social Commerce", ja: "EC販売", vi: "Bán hàng thương mại điện tử" },
  info: { "zh-Hans": "信息差", "zh-Hant": "資訊差", en: "Information Gap", ja: "情報格差", vi: "Chênh lệch thông tin" },
  method: { "zh-Hans": "方法论", "zh-Hant": "方法論", en: "Methodology", ja: "方法論", vi: "Phương pháp" },
  review: { "zh-Hans": "复盘", "zh-Hant": "復盤", en: "Retrospective", ja: "振り返り", vi: "Nhìn lại" },
};

const DIFFICULTY_CANONICAL: Record<string, string> = {
  简单: "easy",
  Easy: "easy",
  中等: "medium",
  Intermediate: "medium",
  困难: "hard",
  Hard: "hard",
};

const DIFFICULTY_LABELS: Record<string, LabelMap> = {
  easy: { "zh-Hans": "简单", "zh-Hant": "簡單", en: "Easy", ja: "かんたん", vi: "Dễ" },
  medium: { "zh-Hans": "中等", "zh-Hant": "中等", en: "Intermediate", ja: "普通", vi: "Trung bình" },
  hard: { "zh-Hans": "困难", "zh-Hant": "困難", en: "Hard", ja: "難しい", vi: "Khó" },
};

const TAG_LABELS: Record<string, LabelMap> = {
  "Social Media": { "zh-Hans": "社交媒体", "zh-Hant": "社交媒體", en: "Social Media", ja: "ソーシャルメディア", vi: "Mạng xã hội" },
  "AI Tools": { "zh-Hans": "AI 工具", "zh-Hant": "AI 工具", en: "AI Tools", ja: "AIツール", vi: "Công cụ AI" },
  "Account Growth": { "zh-Hans": "账号增长", "zh-Hant": "帳號增長", en: "Account Growth", ja: "アカウント成長", vi: "Tăng trưởng tài khoản" },
  "Traffic Funnel": { "zh-Hans": "流量漏斗", "zh-Hant": "流量漏斗", en: "Traffic Funnel", ja: "流入ファネル", vi: "Phễu lưu lượng" },
  Growth: { "zh-Hans": "增长", "zh-Hant": "增長", en: "Growth", ja: "成長", vi: "Tăng trưởng" },
  "Image Posts": { "zh-Hans": "图片帖", "zh-Hant": "圖片帖", en: "Image Posts", ja: "画像投稿", vi: "Bài ảnh" },
  "Content Creation": { "zh-Hans": "内容创作", "zh-Hant": "內容創作", en: "Content Creation", ja: "コンテンツ制作", vi: "Sáng tạo nội dung" },
  "X Platform": { "zh-Hans": "X 平台", "zh-Hant": "X 平台", en: "X Platform", ja: "Xプラットフォーム", vi: "Nền tảng X" },
  Productivity: { "zh-Hans": "效率工具", "zh-Hant": "效率工具", en: "Productivity", ja: "生産性", vi: "Năng suất" },
  "Twitter Growth": { "zh-Hans": "Twitter 增长", "zh-Hant": "Twitter 增長", en: "Twitter Growth", ja: "Twitter成長", vi: "Tăng trưởng Twitter" },
  "Account Analysis": { "zh-Hans": "账号分析", "zh-Hant": "帳號分析", en: "Account Analysis", ja: "アカウント分析", vi: "Phân tích tài khoản" },
  "Follower Strategy": { "zh-Hans": "涨粉策略", "zh-Hant": "漲粉策略", en: "Follower Strategy", ja: "フォロワー戦略", vi: "Chiến lược người theo dõi" },
  "Competitor Analysis": { "zh-Hans": "竞品分析", "zh-Hant": "競品分析", en: "Competitor Analysis", ja: "競合分析", vi: "Phân tích đối thủ" },
  "registration guide": { "zh-Hans": "注册教程", "zh-Hant": "註冊教程", en: "registration guide", ja: "登録ガイド", vi: "Hướng dẫn đăng ký" },
  "cross-border payment": { "zh-Hans": "跨境支付", "zh-Hant": "跨境支付", en: "cross-border payment", ja: "クロスボーダー決済", vi: "Thanh toán xuyên biên giới" },
  "beginner tutorial": { "zh-Hans": "新手教程", "zh-Hant": "新手教程", en: "beginner tutorial", ja: "初心者向け", vi: "Hướng dẫn người mới" },
  "account verification": { "zh-Hans": "账户验证", "zh-Hant": "帳戶驗證", en: "account verification", ja: "本人確認", vi: "Xác minh tài khoản" },
  Conversion: { "zh-Hans": "转化", "zh-Hant": "轉化", en: "Conversion", ja: "コンバージョン", vi: "Chuyển đổi" },
  Retrospective: { "zh-Hans": "复盘", "zh-Hant": "復盤", en: "Retrospective", ja: "振り返り", vi: "Nhìn lại" },
  "Side Income": { "zh-Hans": "副业收入", "zh-Hant": "副業收入", en: "Side Income", ja: "副収入", vi: "Thu nhập phụ" },
  SEA: { "zh-Hans": "东南亚", "zh-Hant": "東南亞", en: "SEA", ja: "東南アジア", vi: "Đông Nam Á" },
  小红书: { "zh-Hans": "小红书", "zh-Hant": "小紅書", en: "Xiaohongshu", ja: "小紅書", vi: "Xiaohongshu" },
  副业: { "zh-Hans": "副业", "zh-Hant": "副業", en: "Side hustle", ja: "副業", vi: "Việc phụ" },
  新手入门: { "zh-Hans": "新手入门", "zh-Hant": "新手入門", en: "Beginner", ja: "初心者", vi: "Người mới" },
  电商带货: { "zh-Hans": "电商带货", "zh-Hant": "電商帶貨", en: "Social commerce", ja: "EC販売", vi: "Bán hàng TMĐT" },
  AI图片: { "zh-Hans": "AI图片", "zh-Hant": "AI圖片", en: "AI images", ja: "AI画像", vi: "Ảnh AI" },
  图库销售: { "zh-Hans": "图库销售", "zh-Hant": "圖庫銷售", en: "Stock sales", ja: "ストック販売", vi: "Bán ảnh stock" },
  被动收入: { "zh-Hans": "被动收入", "zh-Hant": "被動收入", en: "Passive income", ja: "不労所得", vi: "Thu nhập thụ động" },
  技能变现: { "zh-Hans": "技能变现", "zh-Hant": "技能變現", en: "Skill monetization", ja: "スキル収益化", vi: "Kiếm tiền từ kỹ năng" },
  PPT设计: { "zh-Hans": "PPT设计", "zh-Hant": "PPT設計", en: "PPT design", ja: "PPTデザイン", vi: "Thiết kế PPT" },
  SaaS收款: { "zh-Hans": "SaaS收款", "zh-Hant": "SaaS收款", en: "SaaS payments", ja: "SaaS決済", vi: "Thanh toán SaaS" },
  跨境支付: { "zh-Hans": "跨境支付", "zh-Hant": "跨境支付", en: "Cross-border payment", ja: "クロスボーダー決済", vi: "Thanh toán xuyên biên giới" },
  出海: { "zh-Hans": "出海", "zh-Hant": "出海", en: "Going global", ja: "海外展開", vi: "Ra nước ngoài" },
  注册教程: { "zh-Hans": "注册教程", "zh-Hant": "註冊教程", en: "Registration guide", ja: "登録ガイド", vi: "Hướng dẫn đăng ký" },
};

const TIME_LABELS: Record<string, LabelMap> = {
  "45 minutes/day × 30 days": { "zh-Hans": "每天 45 分钟 × 30 天", "zh-Hant": "每天 45 分鐘 × 30 天", en: "45 minutes/day × 30 days", ja: "1日45分 × 30日", vi: "45 phút/ngày × 30 ngày" },
  "15-30 minutes": { "zh-Hans": "15-30 分钟", "zh-Hant": "15-30 分鐘", en: "15-30 minutes", ja: "15-30分", vi: "15-30 phút" },
  "2-4h/day × 1 month": { "zh-Hans": "每天 2-4 小时 × 1 个月", "zh-Hant": "每天 2-4 小時 × 1 個月", en: "2-4h/day × 1 month", ja: "1日2-4時間 × 1か月", vi: "2-4 giờ/ngày × 1 tháng" },
  "约3-7天": { "zh-Hans": "约 3-7 天", "zh-Hant": "約 3-7 天", en: "About 3-7 days", ja: "約3-7日", vi: "Khoảng 3-7 ngày" },
};

export function canonicalCategory(value: string): string {
  return CATEGORY_CANONICAL[value] ?? value;
}

export function canonicalDifficulty(value: string): string {
  return DIFFICULTY_CANONICAL[value] ?? value;
}

export function localizeCategory(value: string, locale: SupportedLocale): string {
  return CATEGORY_LABELS[canonicalCategory(value)]?.[locale] ?? value;
}

export function localizeDifficulty(value: string, locale: SupportedLocale): string {
  return DIFFICULTY_LABELS[canonicalDifficulty(value)]?.[locale] ?? value;
}

export function localizeTag(value: string, locale: SupportedLocale): string {
  return TAG_LABELS[value]?.[locale] ?? value;
}

export function localizeTimeRequired(value: string, locale: SupportedLocale): string {
  return TIME_LABELS[value]?.[locale] ?? value;
}

export function difficultyTone(value: string): "easy" | "medium" | "hard" | "other" {
  const canonical = canonicalDifficulty(value);
  return canonical === "easy" || canonical === "medium" || canonical === "hard" ? canonical : "other";
}
