// 순위표의 필터·정렬 처리 (화면과 분리된 순수 함수)
import type { Contractor } from "./data";
import {
  changeKind,
  gradeBucket,
  gradeOrder,
  hasRating,
  inRankRange,
  isRecentlyRated,
  type ChangeKind,
  type GradeBucket,
  type RankRangeLabel,
} from "./rules";

export type GradeFilter = "전체" | "등급 보유" | GradeBucket;

export interface Filters {
  search: string;
  range: "전체" | RankRangeLabel;
  change: "전체" | ChangeKind;
  grade: GradeFilter;
  recentOnly: boolean; // 1년 내 평가만
  favoritesOnly: boolean; // 관심 회사만
}

export const DEFAULT_FILTERS: Filters = {
  search: "",
  range: "전체",
  change: "전체",
  grade: "전체",
  recentOnly: false,
  favoritesOnly: false,
};

export type SortKey = "rank" | "change" | "name" | "amount" | "best" | "kis" | "kr" | "nice" | "date";
export type SortDir = "asc" | "desc";
export interface Sort {
  key: SortKey;
  dir: SortDir;
}

export const DEFAULT_SORT: Sort = { key: "rank", dir: "asc" };

// 처음 눌렀을 때의 방향: 평가액·변동·평가일은 큰 값(최신)부터, 나머지는 작은 값(높은 순위·높은 등급)부터
export const FIRST_DIR: Record<SortKey, SortDir> = {
  rank: "asc",
  change: "desc",
  name: "asc",
  amount: "desc",
  best: "asc",
  kis: "asc",
  kr: "asc",
  nice: "asc",
  date: "desc",
};

export function applyFilters(
  rows: Contractor[],
  f: Filters,
  favorites: Set<string>,
  today: string,
): Contractor[] {
  const q = f.search.trim().toLowerCase();
  return rows.filter((c) => {
    if (q && !c.name.toLowerCase().includes(q)) return false;
    if (f.range !== "전체" && !inRankRange(c.rank, f.range)) return false;
    if (f.change !== "전체" && changeKind(c) !== f.change) return false;
    if (f.grade === "등급 보유" && !hasRating(c)) return false;
    if (f.grade !== "전체" && f.grade !== "등급 보유" && gradeBucket(c) !== f.grade) return false;
    if (f.recentOnly && !isRecentlyRated(c, today)) return false;
    if (f.favoritesOnly && !favorites.has(c.name)) return false;
    return true;
  });
}

// 정렬에 쓸 값. null(값 없음)은 방향과 관계없이 항상 맨 뒤
function sortValue(c: Contractor, key: SortKey): number | string | null {
  switch (key) {
    case "rank":
      return c.rank;
    case "change":
      return c.rankChange;
    case "name":
      return c.name;
    case "amount":
      return c.amount;
    case "best":
      return gradeOrder(c.bestRating, c.ratingType);
    case "kis":
      return gradeOrder(c.ratings.kis, c.ratingType);
    case "kr":
      return gradeOrder(c.ratings.kr, c.ratingType);
    case "nice":
      return gradeOrder(c.ratings.nice, c.ratingType);
    case "date":
      return c.lastRatedDate;
  }
}

export function sortContractors(rows: Contractor[], sort: Sort): Contractor[] {
  const sign = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const va = sortValue(a, sort.key);
    const vb = sortValue(b, sort.key);
    if (va === null && vb === null) return a.rank - b.rank;
    if (va === null) return 1;
    if (vb === null) return -1;
    const diff =
      typeof va === "string" && typeof vb === "string"
        ? va.localeCompare(vb, "ko")
        : (va as number) - (vb as number);
    return diff !== 0 ? diff * sign : a.rank - b.rank; // 같으면 순위 순
  });
}
