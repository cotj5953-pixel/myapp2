import type { Outlook, RatingType } from "@/lib/data";

// 등급 셀: 등급 글자 + (ICR·CP면 작은 회색 표시) + 전망 화살표(긍정 ↑ 초록, 부정 ↓ 빨강)
export default function GradeCell({
  grade,
  ratingType,
  outlook,
  bold = false,
}: {
  grade: string | null;
  ratingType: RatingType | null;
  outlook: Outlook | null;
  bold?: boolean;
}) {
  if (!grade) return <span className="text-gray-400">–</span>;
  return (
    <span className="whitespace-nowrap">
      <span className={bold ? "font-bold" : undefined}>{grade}</span>
      {(ratingType === "ICR" || ratingType === "CP") && (
        <span className="ml-1 text-[10px] text-gray-400">{ratingType}</span>
      )}
      {outlook === "긍정적" && (
        <span className="ml-0.5 text-green-600" title="전망 긍정적">↑</span>
      )}
      {outlook === "부정적" && (
        <span className="ml-0.5 text-up" title="전망 부정적">↓</span>
      )}
    </span>
  );
}
