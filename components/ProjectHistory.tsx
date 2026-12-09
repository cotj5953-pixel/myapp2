import type { Project } from "@/lib/data";
import { formatNumber } from "@/lib/format";

// 시공이력 표: 착공일 최근 순. 위에 건수·계약금액 합계·용도별 건수 요약
export default function ProjectHistory({ projects }: { projects: Project[] }) {
  if (projects.length === 0) {
    return <p className="py-6 text-center text-sm text-gray-500">등록된 시공이력이 없습니다.</p>;
  }

  const ongoing = projects.filter((p) => p.status === "시공중").length;
  const total = projects.reduce((s, p) => s + (p.contractAmount ?? 0), 0);
  const usageCounts = new Map<string, number>();
  for (const p of projects) {
    const key = p.usage ?? "기타";
    usageCounts.set(key, (usageCounts.get(key) ?? 0) + 1);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
        <span>
          총 <strong className="text-gray-900">{projects.length}</strong>건
        </span>
        <span>
          시공중 <strong className="text-brand">{ongoing}</strong>건
        </span>
        <span>
          계약금액 합계 <strong className="text-gray-900 tabular-nums">{formatNumber(total)}</strong>억원
        </span>
        <span className="flex flex-wrap gap-1">
          {[...usageCounts.entries()]
            .sort((a, b) => b[1] - a[1])
            .map(([usage, n]) => (
              <span key={usage} className="rounded bg-gray-100 px-1.5 py-px text-xs text-gray-600">
                {usage} {n}
              </span>
            ))}
        </span>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="text-xs text-gray-500">
            <tr className="border-b border-gray-200">
              <th className="py-2 pr-3 text-left font-medium">상태</th>
              <th className="py-2 pr-3 text-left font-medium">공사명</th>
              <th className="py-2 pr-3 text-left font-medium">용도</th>
              <th className="py-2 pr-3 text-left font-medium">발주처</th>
              <th className="py-2 pr-3 text-right font-medium">계약금액(억원)</th>
              <th className="py-2 text-left font-medium">공사기간</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p, idx) => (
              <tr key={idx} className="border-b border-gray-100">
                <td className="py-1.5 pr-3">
                  {p.status === "시공중" ? (
                    <span className="rounded bg-brand-light px-1.5 py-px text-xs font-medium text-brand">시공중</span>
                  ) : p.status === "준공" ? (
                    <span className="rounded bg-gray-100 px-1.5 py-px text-xs text-gray-600">준공</span>
                  ) : (
                    <span className="text-gray-400">–</span>
                  )}
                </td>
                <td className="py-1.5 pr-3 text-gray-800">{p.name}</td>
                <td className="py-1.5 pr-3 whitespace-nowrap text-gray-600">{p.usage ?? "–"}</td>
                <td className="py-1.5 pr-3 whitespace-nowrap text-gray-600">{p.clientType ?? "–"}</td>
                <td className="py-1.5 pr-3 text-right tabular-nums">
                  {p.contractAmount !== null ? formatNumber(p.contractAmount) : "–"}
                </td>
                <td className="py-1.5 whitespace-nowrap text-gray-600 tabular-nums">
                  {p.startDate ?? "–"} ~ {p.endDate ?? "–"}
                  {p.status === "시공중" && <span className="ml-1 text-xs text-gray-400">(예정)</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-gray-500">착공일 최근 순 · 시공중인 공사의 끝 날짜는 준공 예정일 · 샘플 공사</p>
    </div>
  );
}
