import type { Issue, MergerEvent } from "@/lib/data";
import { isSevereIssue } from "@/lib/rules";

// 회사명 옆 작은 표시: 이슈(영업정지 등)와 인수합병
// 영업정지·기업회생·워크아웃은 빨강, 그 밖의 이슈는 주황, 인수합병은 남색
export default function CompanyBadges({ issues, mergers }: { issues: Issue[]; mergers: MergerEvent[] }) {
  if (issues.length === 0 && mergers.length === 0) return null;

  // 같은 구분은 한 번만 표시
  const issueTypes = [...new Set(issues.map((i) => i.type))];
  const mergerTypes = [...new Set(mergers.map((m) => m.type))];

  return (
    <span className="ml-1.5 inline-flex flex-wrap gap-1 align-middle">
      {issueTypes.map((type) => {
        const detail = issues
          .filter((i) => i.type === type)
          .map((i) => `${i.date ?? ""} ${i.description}`.trim())
          .join("\n");
        return (
          <span
            key={`i-${type}`}
            title={detail}
            className={`rounded px-1.5 py-px text-[11px] font-medium whitespace-nowrap ${
              isSevereIssue(type) ? "bg-red-50 text-up ring-1 ring-red-200" : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
            }`}
          >
            {type}
          </span>
        );
      })}
      {mergerTypes.map((type) => {
        const detail = mergers
          .filter((m) => m.type === type)
          .map((m) => `${m.date ?? ""} ${m.description}`.trim())
          .join("\n");
        return (
          <span
            key={`m-${type}`}
            title={detail}
            className="rounded bg-brand-light px-1.5 py-px text-[11px] font-medium whitespace-nowrap text-brand ring-1 ring-brand/20"
          >
            M&amp;A·{type}
          </span>
        );
      })}
    </span>
  );
}
