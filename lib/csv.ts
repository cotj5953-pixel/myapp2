// CSV 만들기·내려받기. 엑셀에서 한글이 깨지지 않도록 UTF-8 BOM을 붙입니다.
import type { Contractor } from "./data";
import { isOverOneYear } from "./rules";

const HEADERS = [
  "순위",
  "전년순위",
  "전년대비",
  "회사명",
  "시공능력평가액(억원)",
  "최고등급",
  "등급종류",
  "한신평",
  "한기평",
  "NICE",
  "전망",
  "최근평가일",
  "1년경과",
  "이슈",
  "인수합병",
  "샘플데이터",
];

// 쉼표·따옴표·줄바꿈이 있으면 따옴표로 감쌈
function cell(value: string | number | null): string {
  if (value === null) return "";
  const s = String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildCsv(rows: Contractor[], today: string): string {
  const lines = [HEADERS.map(cell).join(",")];
  for (const c of rows) {
    lines.push(
      [
        c.rank,
        c.prevRank,
        c.rankChange,
        c.name,
        c.amount, // 엑셀에서 숫자로 쓰도록 콤마 없이
        c.bestRating,
        c.ratingType,
        c.ratings.kis,
        c.ratings.kr,
        c.ratings.nice,
        c.outlook,
        c.lastRatedDate,
        c.lastRatedDate ? (isOverOneYear(c.lastRatedDate, today) ? "Y" : "N") : null,
        c.issues.map((i) => `${i.date ?? ""} ${i.type}: ${i.description}`.trim()).join(" / ") || null,
        c.mergers.map((m) => `${m.date ?? ""} ${m.type}: ${m.description}`.trim()).join(" / ") || null,
        c.isSample ? "Y" : "N",
      ]
        .map(cell)
        .join(","),
    );
  }
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}

// 파일 이름: 시공사_순위_YYYYMMDD.csv
export function csvFileName(today: string): string {
  return `시공사_순위_${today.replace(/-/g, "")}.csv`;
}

export function downloadCsv(content: string, fileName: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
