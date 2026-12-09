// 판단 규칙은 이 파일 한 곳에 모읍니다.
// 등급 정렬 순서, 등급대 분류, 순위 구간, 순위변동, 1년 경과, 이슈 강조, 재무 비율.
import type { Contractor, Financial } from "./data";

const DAY_MS = 24 * 60 * 60 * 1000;

// ───────── 날짜 ─────────

// 한국 시간 기준 오늘 날짜 (YYYY-MM-DD)
export function todayKST(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
}

// 1년 경과: 최근평가일로부터 365일이 지난 경우
export function isOverOneYear(ratedDate: string | null, today: string): boolean {
  if (!ratedDate) return false;
  const rated = Date.parse(ratedDate);
  const now = Date.parse(today);
  if (Number.isNaN(rated) || Number.isNaN(now)) return false;
  return (now - rated) / DAY_MS > 365;
}

// 1년 내 평가: 평가일이 있고 1년이 지나지 않은 경우
export function isRecentlyRated(c: Contractor, today: string): boolean {
  return c.lastRatedDate !== null && !isOverOneYear(c.lastRatedDate, today);
}

// ───────── 등급 순서 ─────────

// 회사채·ICR 등급 (높은 것부터). PRD 범위는 AA+ ~ BB- 이고, 앞뒤 등급은 실제 데이터 대비용.
const LONG_TERM_GRADES = [
  "AAA", "AA+", "AA", "AA-", "A+", "A", "A-", "BBB+", "BBB", "BBB-",
  "BB+", "BB", "BB-", "B+", "B", "B-", "CCC", "CC", "C", "D",
];
// CP 등급 (높은 것부터). 회사채·ICR 등급보다 뒤로 정렬
const CP_GRADES = ["A1", "A2", "A3", "B", "C", "D"];

export function isCpGrade(grade: string): boolean {
  return CP_GRADES.includes(grade.replace(/[+-]$/, ""));
}

// 등급의 순서 번호: 작을수록 높은 등급. 등급이 없으면 null
export function gradeOrder(grade: string | null, ratingType: Contractor["ratingType"] = null): number | null {
  if (!grade) return null;
  if (ratingType !== "CP") {
    const i = LONG_TERM_GRADES.indexOf(grade);
    if (i >= 0) return i;
  }
  // CP 등급 (A2+, A3- 같은 세부 등급도 기본 등급 위치로)
  const base = grade.replace(/[+-]$/, "");
  const j = CP_GRADES.indexOf(base);
  const fine = grade.endsWith("+") ? -0.1 : grade.endsWith("-") ? 0.1 : 0;
  if (j >= 0) return LONG_TERM_GRADES.length + j + fine;
  return LONG_TERM_GRADES.length + CP_GRADES.length; // 알 수 없는 등급은 맨 뒤
}

// ───────── 등급대 ─────────

export const GRADE_BUCKETS = ["AA급", "A급", "BBB급", "BB급 이하", "CP만", "미보유"] as const;
export type GradeBucket = (typeof GRADE_BUCKETS)[number];

// 최고등급으로 등급대 분류
export function gradeBucket(c: Contractor): GradeBucket {
  const g = c.bestRating;
  if (!g) return "미보유";
  if (c.ratingType === "CP" || (!LONG_TERM_GRADES.includes(g) && isCpGrade(g))) return "CP만";
  if (g.startsWith("AA")) return "AA급"; // AAA 포함
  if (g.startsWith("BBB")) return "BBB급";
  if (g.startsWith("A")) return "A급";
  return "BB급 이하";
}

export function hasRating(c: Contractor): boolean {
  return gradeBucket(c) !== "미보유";
}

// ───────── 순위 구간 · 순위변동 ─────────

export const RANK_RANGES = [
  { label: "1–10", min: 1, max: 10 },
  { label: "11–30", min: 11, max: 30 },
  { label: "31–50", min: 31, max: 50 },
  { label: "51–100", min: 51, max: 100 },
] as const;
export type RankRangeLabel = (typeof RANK_RANGES)[number]["label"];

export function inRankRange(rank: number, label: RankRangeLabel): boolean {
  const r = RANK_RANGES.find((x) => x.label === label);
  return r !== undefined && rank >= r.min && rank <= r.max;
}

// 순위변동 = 전년순위 − 순위 (양수 = 상승)
export function calcRankChange(rank: number, prevRank: number | null): number | null {
  return prevRank === null ? null : prevRank - rank;
}

export type ChangeKind = "상승" | "하락" | "유지";

// 전년 순위가 없으면(신규 진입) 변동 표시가 "–"이므로 "유지"로 묶음
export function changeKind(c: Contractor): ChangeKind {
  const v = c.rankChange ?? 0;
  return v > 0 ? "상승" : v < 0 ? "하락" : "유지";
}

// ───────── 이슈 · 인수합병 ─────────

// 영업 자체에 직접 영향이 큰 이슈 (빨간색으로 강조)
const SEVERE_ISSUES = ["영업정지", "기업회생", "워크아웃"];

export function isSevereIssue(type: string): boolean {
  return SEVERE_ISSUES.includes(type);
}

// ───────── 재무 비율 ─────────

// 부채비율(%) = 부채총계 ÷ 자본총계 × 100. 자본이 0 이하(자본잠식)면 계산하지 않음
export function debtRatio(f: Financial): number | null {
  if (f.totalLiabilities === null || f.totalEquity === null || f.totalEquity <= 0) return null;
  return (f.totalLiabilities / f.totalEquity) * 100;
}

// 영업이익률(%) = 영업이익 ÷ 매출액 × 100
export function operatingMargin(f: Financial): number | null {
  if (f.operatingProfit === null || f.revenue === null || f.revenue === 0) return null;
  return (f.operatingProfit / f.revenue) * 100;
}

// 부채비율이 이 값을 넘으면 주의 표시
export const HIGH_DEBT_RATIO = 300;
