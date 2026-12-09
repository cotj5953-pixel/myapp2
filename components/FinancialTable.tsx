import type { Financial } from "@/lib/data";
import { formatNumber } from "@/lib/format";
import { debtRatio, HIGH_DEBT_RATIO, operatingMargin } from "@/lib/rules";

// 최근 3년 재무제표 요약 표 (단위: 억원)
type Row = {
  label: string;
  value: (f: Financial) => number | null;
  kind: "amount" | "percent";
  sub?: boolean; // 비율 행은 들여쓰기
};

const ROWS: Row[] = [
  { label: "매출액", value: (f) => f.revenue, kind: "amount" },
  { label: "영업이익", value: (f) => f.operatingProfit, kind: "amount" },
  { label: "영업이익률", value: operatingMargin, kind: "percent", sub: true },
  { label: "당기순이익", value: (f) => f.netIncome, kind: "amount" },
  { label: "자산총계", value: (f) => f.totalAssets, kind: "amount" },
  { label: "부채총계", value: (f) => f.totalLiabilities, kind: "amount" },
  { label: "자본총계", value: (f) => f.totalEquity, kind: "amount" },
  { label: "부채비율", value: debtRatio, kind: "percent", sub: true },
];

function Cell({ row, f }: { row: Row; f: Financial }) {
  const v = row.value(f);
  if (v === null) {
    // 자본이 0 이하라 부채비율을 못 구하는 경우
    if (row.label === "부채비율" && f.totalEquity !== null && f.totalEquity <= 0) {
      return <span className="text-up">자본잠식</span>;
    }
    return <span className="text-gray-400">–</span>;
  }
  if (row.kind === "percent") {
    const warn = row.label === "부채비율" && v > HIGH_DEBT_RATIO;
    return (
      <span className={warn ? "font-semibold text-up" : "text-gray-600"}>
        {v.toLocaleString("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%
      </span>
    );
  }
  return <span className={v < 0 ? "text-up" : undefined}>{formatNumber(v)}</span>;
}

export default function FinancialTable({ financials }: { financials: Financial[] }) {
  if (financials.length === 0) {
    return <p className="py-6 text-center text-sm text-gray-500">재무제표 자료가 없습니다.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[420px] text-sm">
        <thead className="text-xs text-gray-500">
          <tr className="border-b border-gray-200">
            <th className="py-2 text-left font-medium">항목</th>
            {financials.map((f) => (
              <th key={f.year} className="py-2 text-right font-medium tabular-nums">
                {f.year}년
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.label} className={`border-b border-gray-100 ${row.sub ? "" : ""}`}>
              <td className={`py-1.5 whitespace-nowrap ${row.sub ? "pl-3 text-xs text-gray-500" : "text-gray-700"}`}>
                {row.label}
              </td>
              {financials.map((f) => (
                <td key={f.year} className={`py-1.5 text-right tabular-nums ${row.sub ? "text-xs" : ""}`}>
                  <Cell row={row} f={f} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-gray-500">
        단위: 억원 · 적자(음수)는 빨간색 · 부채비율 {HIGH_DEBT_RATIO}% 초과는 빨간색 굵게 · 샘플 수치
      </p>
    </div>
  );
}
