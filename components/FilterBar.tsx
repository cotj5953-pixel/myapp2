"use client";

import { GRADE_BUCKETS, RANK_RANGES } from "@/lib/rules";
import type { Filters, GradeFilter } from "@/lib/table";

const RANGE_BUTTONS: Filters["range"][] = ["전체", ...RANK_RANGES.map((r) => r.label)];
const CHANGE_BUTTONS: Filters["change"][] = ["전체", "상승", "하락", "유지"];
const GRADE_OPTIONS: GradeFilter[] = ["전체", "등급 보유", ...GRADE_BUCKETS];

function ButtonGroup<T extends string>({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex items-center gap-1" role="group" aria-label={label}>
      {items.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          aria-pressed={item === value}
          className={`rounded border px-2.5 py-1 text-xs ${
            item === value
              ? "border-brand bg-brand text-white"
              : "border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
          }`}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

export default function FilterBar({
  filters,
  onChange,
  onReset,
  onDownload,
  downloadDisabled,
}: {
  filters: Filters;
  onChange: (next: Partial<Filters>) => void;
  onReset: () => void;
  onDownload: () => void;
  downloadDisabled: boolean;
}) {
  return (
    <section className="space-y-3 rounded-lg border border-gray-200 bg-white p-4">
      {/* 회사명 검색: 가장 자주 쓰므로 맨 위에 크게 */}
      <div className="relative">
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-gray-400"
        >
          <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M13 13l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
          type="text"
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
          placeholder="회사명으로 검색 (예: 명성)"
          aria-label="회사명 검색"
          className="h-12 w-full rounded-lg border-2 border-gray-300 pr-12 pl-11 text-base placeholder:text-gray-400 focus:border-brand focus:outline-none"
        />
        {filters.search && (
          <button
            type="button"
            onClick={() => onChange({ search: "" })}
            aria-label="검색어 지우기"
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded px-2 py-1 text-lg leading-none text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            ×
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
      <ButtonGroup label="순위 구간" items={RANGE_BUTTONS} value={filters.range} onChange={(range) => onChange({ range })} />
      <ButtonGroup
        label="순위 변동"
        items={CHANGE_BUTTONS}
        value={filters.change}
        onChange={(change) => onChange({ change })}
      />
      <select
        value={filters.grade}
        onChange={(e) => onChange({ grade: e.target.value as GradeFilter })}
        aria-label="최고등급"
        className="rounded border border-gray-300 px-2 py-1 text-sm"
      >
        {GRADE_OPTIONS.map((o) => (
          <option key={o} value={o}>
            {o === "전체" ? "최고등급: 전체" : o}
          </option>
        ))}
      </select>
      <label className="flex cursor-pointer items-center gap-1 text-sm text-gray-600">
        <input
          type="checkbox"
          checked={filters.recentOnly}
          onChange={(e) => onChange({ recentOnly: e.target.checked })}
        />
        1년 내 평가만
      </label>
      <label className="flex cursor-pointer items-center gap-1 text-sm text-gray-600">
        <input
          type="checkbox"
          checked={filters.favoritesOnly}
          onChange={(e) => onChange({ favoritesOnly: e.target.checked })}
        />
        관심 회사만
      </label>
      <div className="ml-auto flex gap-2">
        <button
          type="button"
          onClick={onReset}
          className="rounded border border-gray-300 px-3 py-1 text-sm text-gray-600 hover:bg-gray-50"
        >
          필터 초기화
        </button>
        <button
          type="button"
          onClick={onDownload}
          disabled={downloadDisabled}
          className="rounded bg-brand px-3 py-1 text-sm text-white hover:opacity-90 disabled:opacity-40"
        >
          CSV 다운로드
        </button>
      </div>
      </div>
    </section>
  );
}
