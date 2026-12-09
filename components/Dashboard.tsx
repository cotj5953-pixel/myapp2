"use client";

// 대시보드의 필터 바 + 순위표. 필터·정렬 상태를 들고 있고,
// 회사 상세에 다녀와도 유지되도록 브라우저 sessionStorage(탭을 닫으면 지워짐)에 저장합니다.
import { useEffect, useMemo, useState } from "react";
import { buildCsv, csvFileName, downloadCsv } from "@/lib/csv";
import type { Contractor } from "@/lib/data";
import { useFavorites } from "@/lib/favorites";
import {
  applyFilters,
  DEFAULT_FILTERS,
  DEFAULT_SORT,
  FIRST_DIR,
  sortContractors,
  type Filters,
  type Sort,
  type SortKey,
} from "@/lib/table";
import FilterBar from "./FilterBar";
import RankingTable from "./RankingTable";

const SESSION_KEY = "contractor-dashboard:view";

interface SavedView {
  filters: Filters;
  sort: Sort;
}

function loadView(): SavedView | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Partial<SavedView>;
    return {
      filters: { ...DEFAULT_FILTERS, ...saved.filters },
      sort: saved.sort && saved.sort.key in FIRST_DIR ? saved.sort : DEFAULT_SORT,
    };
  } catch {
    return null;
  }
}

function saveView(view: SavedView): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(view));
  } catch {
    // 저장 실패해도 화면 동작에는 영향 없음
  }
}

export default function Dashboard({ contractors, today }: { contractors: Contractor[]; today: string }) {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);
  const [restored, setRestored] = useState(false); // 불러오기가 끝나기 전에는 저장하지 않음
  const { favorites } = useFavorites();

  // 처음 열 때 이전 필터·정렬 상태 불러오기
  useEffect(() => {
    const saved = loadView();
    if (saved) {
      setFilters(saved.filters);
      setSort(saved.sort);
    }
    setRestored(true);
  }, []);

  // 바뀔 때마다 저장
  useEffect(() => {
    if (restored) saveView({ filters, sort });
  }, [restored, filters, sort]);

  const rows = useMemo(
    () => sortContractors(applyFilters(contractors, filters, favorites, today), sort),
    [contractors, filters, favorites, today, sort],
  );

  const emptyMessage =
    filters.favoritesOnly && favorites.size === 0
      ? "관심 회사가 없습니다. 표에서 ☆를 눌러 추가하세요."
      : rows.length === 0
        ? "조건에 맞는 회사가 없습니다."
        : null;

  const reset = () => setFilters(DEFAULT_FILTERS);

  const handleSort = (key: SortKey) =>
    setSort((prev) =>
      prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: FIRST_DIR[key] },
    );

  const handleDownload = () => downloadCsv(buildCsv(rows, today), csvFileName(today));

  return (
    <>
      <FilterBar
        filters={filters}
        onChange={(next) => setFilters((prev) => ({ ...prev, ...next }))}
        onReset={reset}
        onDownload={handleDownload}
        downloadDisabled={rows.length === 0}
      />
      <RankingTable
        rows={rows}
        today={today}
        sort={sort}
        onSort={handleSort}
        emptyMessage={emptyMessage}
        onReset={reset}
      />
    </>
  );
}
