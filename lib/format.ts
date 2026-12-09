// 화면에 숫자·날짜를 보여줄 때 쓰는 형식 도우미입니다.
import type { Contractor } from "./data";

// 천 단위 콤마 (예: 291660 → "291,660")
export function formatNumber(value: number): string {
  return value.toLocaleString("ko-KR");
}

// 억원 → 조원, 소수 1자리 (예: 291660 → "29.2")
export function formatJo(amountEok: number): string {
  return (amountEok / 10000).toLocaleString("ko-KR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

// 3개 신용평가사 (이름 + 그 회사의 등급)
export function agencyRatings(c: Contractor): { name: string; grade: string | null }[] {
  return [
    { name: "한국신용평가", grade: c.ratings.kis },
    { name: "한국기업평가", grade: c.ratings.kr },
    { name: "NICE신용평가", grade: c.ratings.nice },
  ];
}

// 보고서용 한 줄: "회사명 / 순위 / 평가액 / 최고등급(평가사, 평가일)"
export function companySummaryLine(c: Contractor): string {
  let grade = "신용등급 없음";
  if (c.bestRating) {
    const agencies = agencyRatings(c)
      .filter((a) => a.grade === c.bestRating)
      .map((a) => a.name)
      .join("·");
    const detail = [agencies, c.lastRatedDate].filter(Boolean).join(", ");
    grade = detail ? `${c.bestRating}(${detail})` : c.bestRating;
  }
  return `${c.name} / ${c.rank}위 / ${formatNumber(c.amount)}억원 / ${grade}`;
}
