import Dashboard from "@/components/Dashboard";
import { getContractorData } from "@/lib/data";
import { todayKST } from "@/lib/rules";

// "1년 경과"를 오늘 날짜로 판단하므로, 요청할 때마다 새로 그립니다.
export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const { baseDate, contractors } = getContractorData();
  const today = todayKST();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">시공사 시공능력평가 · 신용등급 현황</h1>
        <p className="mt-1 text-sm text-gray-500">
          상위 {contractors.length}개사 · 데이터 기준일 {baseDate ?? "–"}
        </p>
      </div>
      <Dashboard contractors={contractors} today={today} />
    </div>
  );
}
