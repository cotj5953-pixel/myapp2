// 전년 대비 순위 변동: ▲3(빨강) / ▼2(파랑) / –(회색)
export default function RankChange({ change }: { change: number | null }) {
  if (change === null || change === 0) return <span className="text-gray-400">–</span>;
  if (change > 0) return <span className="text-up">▲{change}</span>;
  return <span className="text-down">▼{Math.abs(change)}</span>;
}
