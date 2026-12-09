"use client";

import Link from "next/link";
import type { Contractor } from "@/lib/data";
import { formatNumber } from "@/lib/format";
import { isOverOneYear } from "@/lib/rules";
import type { Sort, SortKey } from "@/lib/table";
import CompanyBadges from "./CompanyBadges";
import FavoriteButton from "./FavoriteButton";
import GradeCell from "./GradeCell";
import RankChange from "./RankChange";

const COLUMNS: { label: string; align: "left" | "right" | "center"; key: SortKey | null }[] = [
  { label: "관심", align: "center", key: null },
  { label: "순위", align: "right", key: "rank" },
  { label: "전년 대비", align: "right", key: "change" },
  { label: "회사명", align: "left", key: "name" },
  { label: "시공능력평가액(억원)", align: "right", key: "amount" },
  { label: "최고등급", align: "left", key: "best" },
  { label: "한신평", align: "left", key: "kis" },
  { label: "한기평", align: "left", key: "kr" },
  { label: "NICE", align: "left", key: "nice" },
  { label: "최근평가일", align: "left", key: "date" },
];

const alignClass = { left: "text-left", right: "text-right", center: "text-center" };
const justifyClass = { left: "justify-start", right: "justify-end", center: "justify-center" };

export default function RankingTable({
  rows,
  today,
  sort,
  onSort,
  emptyMessage,
  onReset,
}: {
  rows: Contractor[];
  today: string;
  sort: Sort;
  onSort: (key: SortKey) => void;
  emptyMessage: string | null; // 0건일 때 보여줄 문구
  onReset: () => void;
}) {
  return (
    <section>
      <p className="mb-2 text-sm text-gray-600" aria-live="polite">
        <strong className="text-gray-900">{rows.length}</strong>개사 표시 중
      </p>

      {emptyMessage ? (
        <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-12 text-center">
          <p className="text-sm text-gray-600">{emptyMessage}</p>
          {emptyMessage.startsWith("조건에") && (
            <button
              type="button"
              onClick={onReset}
              className="mt-3 rounded border border-gray-300 bg-white px-3 py-1 text-sm text-gray-700 hover:bg-gray-50"
            >
              필터 초기화
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full min-w-[960px] border-collapse text-sm">
            <thead className="bg-gray-50 text-xs text-gray-600">
              <tr>
                {COLUMNS.map((col) => {
                  const active = col.key !== null && sort.key === col.key;
                  return (
                    <th
                      key={col.label}
                      scope="col"
                      aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}
                      className={`border-b border-gray-200 px-3 py-2 font-semibold whitespace-nowrap ${alignClass[col.align]}`}
                    >
                      {col.key === null ? (
                        col.label
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSort(col.key as SortKey)}
                          className={`inline-flex w-full items-center gap-0.5 hover:text-brand ${justifyClass[col.align]} ${
                            active ? "text-brand" : ""
                          }`}
                        >
                          {col.label}
                          <span className="w-2 text-[10px]">{active ? (sort.dir === "asc" ? "▲" : "▼") : ""}</span>
                        </button>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => {
                const stale = isOverOneYear(c.lastRatedDate, today);
                const gradeProps = { ratingType: c.ratingType, outlook: c.outlook };
                return (
                  <tr key={c.rank} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-3 py-2 text-center">
                      <FavoriteButton name={c.name} />
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{c.rank}</td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      <RankChange change={c.rankChange} />
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <Link
                        href={`/company/${c.rank}`}
                        title="재무제표·상세 보기"
                        className="font-medium text-brand hover:underline"
                      >
                        {c.name}
                      </Link>
                      <CompanyBadges issues={c.issues} mergers={c.mergers} />
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatNumber(c.amount)}</td>
                    <td className="px-3 py-2">
                      <GradeCell grade={c.bestRating} {...gradeProps} bold />
                    </td>
                    <td className="px-3 py-2">
                      <GradeCell grade={c.ratings.kis} {...gradeProps} />
                    </td>
                    <td className="px-3 py-2">
                      <GradeCell grade={c.ratings.kr} {...gradeProps} />
                    </td>
                    <td className="px-3 py-2">
                      <GradeCell grade={c.ratings.nice} {...gradeProps} />
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap tabular-nums">
                      {c.lastRatedDate === null ? (
                        <span className="text-gray-400">–</span>
                      ) : stale ? (
                        <span className="text-gray-400">
                          {c.lastRatedDate}
                          <span className="ml-1 rounded bg-gray-100 px-1 text-[10px]">1년 경과</span>
                        </span>
                      ) : (
                        c.lastRatedDate
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-2 text-xs text-gray-500">
        <span className="text-green-600">↑</span> 전망 긍정적 · <span className="text-up">↓</span> 전망 부정적 ·{" "}
        <span className="text-gray-400">ICR</span> 기업신용등급 · <span className="text-gray-400">CP</span> 기업어음 등급
        (표시 없으면 회사채 등급) · <span className="text-gray-400">1년 경과</span> 최근 평가일로부터 1년이 지남 ·{" "}
        <span className="text-up">영업정지</span>·<span className="text-amber-700">중대재해</span> 등 이슈 ·{" "}
        <span className="text-brand">M&amp;A</span> 인수합병 (표시에 마우스를 올리면 내용) · 회사명을 누르면 재무제표·상세 · 열
        제목을 누르면 정렬
      </p>
    </section>
  );
}
