import Link from "next/link";
import { notFound } from "next/navigation";
import CompanyBadges from "@/components/CompanyBadges";
import CopyButton from "@/components/CopyButton";
import FavoriteButton from "@/components/FavoriteButton";
import FinancialTable from "@/components/FinancialTable";
import GradeCell from "@/components/GradeCell";
import ProjectHistory from "@/components/ProjectHistory";
import RankChange from "@/components/RankChange";
import { getContractorByRank } from "@/lib/data";
import { agencyRatings, companySummaryLine, formatJo, formatNumber } from "@/lib/format";
import { isOverOneYear, isSevereIssue, todayKST } from "@/lib/rules";

export const dynamic = "force-dynamic";

export default async function CompanyPage({ params }: { params: Promise<{ rank: string }> }) {
  const { rank } = await params;
  const company = /^\d+$/.test(rank) ? getContractorByRank(Number(rank)) : null;
  if (!company) notFound(); // 안내 화면은 4단계에서 다듬음

  const stale = isOverOneYear(company.lastRatedDate, todayKST());
  const agencies = agencyRatings(company);
  const severeTypes = [...new Set(company.issues.filter((i) => isSevereIssue(i.type)).map((i) => i.type))];

  return (
    <div className="space-y-5">
      <Link
        href="/"
        className="inline-block rounded border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:bg-gray-50"
      >
        ← 대시보드로
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{company.name}</h1>
        <FavoriteButton name={company.name} size="lg" />
        {company.isSample && (
          <span className="rounded bg-yellow-100 px-2 py-0.5 text-xs text-yellow-900">샘플</span>
        )}
        <CompanyBadges issues={company.issues} mergers={company.mergers} />
      </div>

      {severeTypes.length > 0 && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-up">
          ⚠ {severeTypes.join("·")} 이력이 있습니다. 아래 &lsquo;이슈&rsquo;를 확인하세요.
        </p>
      )}

      <section className="rounded-lg border border-gray-200 p-4">
        <h2 className="text-sm font-semibold text-gray-700">재무제표 (최근 3년)</h2>
        <div className="mt-2">
          <FinancialTable financials={company.financials} />
        </div>
      </section>

      <section className="rounded-lg border border-gray-200 p-4">
        <h2 className="text-sm font-semibold text-gray-700">시공이력</h2>
        <div className="mt-2">
          <ProjectHistory projects={company.projects} />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="rounded-lg border border-gray-200 p-4">
          <h2 className="text-sm font-semibold text-gray-700">이슈 (영업정지·제재·사고 등)</h2>
          {company.issues.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">등록된 이슈가 없습니다.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {company.issues.map((i, idx) => (
                <li key={idx} className="flex gap-3">
                  <span className="w-20 shrink-0 text-gray-500 tabular-nums">{i.date ?? "–"}</span>
                  <span
                    className={`shrink-0 font-semibold ${isSevereIssue(i.type) ? "text-up" : "text-amber-700"}`}
                  >
                    {i.type}
                  </span>
                  <span className="text-gray-700">{i.description}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-gray-200 p-4">
          <h2 className="text-sm font-semibold text-gray-700">인수합병</h2>
          {company.mergers.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">등록된 인수합병 내역이 없습니다.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {company.mergers.map((m, idx) => (
                <li key={idx} className="flex gap-3">
                  <span className="w-20 shrink-0 text-gray-500 tabular-nums">{m.date ?? "–"}</span>
                  <span className="shrink-0 font-semibold text-brand">{m.type}</span>
                  <span className="text-gray-700">{m.description}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="rounded-lg border border-gray-200 p-4">
          <h2 className="text-sm font-semibold text-gray-700">시공능력</h2>
          <dl className="mt-3 grid grid-cols-2 gap-y-2 text-sm">
            <dt className="text-gray-500">올해 순위</dt>
            <dd className="text-right tabular-nums">{company.rank}위</dd>
            <dt className="text-gray-500">전년 순위</dt>
            <dd className="text-right tabular-nums">{company.prevRank !== null ? `${company.prevRank}위` : "–"}</dd>
            <dt className="text-gray-500">변동</dt>
            <dd className="text-right tabular-nums">
              <RankChange change={company.rankChange} />
            </dd>
            <dt className="text-gray-500">시공능력평가액</dt>
            <dd className="text-right tabular-nums">
              {formatNumber(company.amount)}억원
              <span className="ml-1 text-gray-500">({formatJo(company.amount)}조원)</span>
            </dd>
          </dl>
        </section>

        <section className="rounded-lg border border-gray-200 p-4">
          <h2 className="text-sm font-semibold text-gray-700">신용등급</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-gray-500">
                <tr>
                  <th className="py-1 text-left font-medium">평가사</th>
                  <th className="py-1 text-left font-medium">등급</th>
                  <th className="py-1 text-left font-medium">등급종류</th>
                  <th className="py-1 text-left font-medium">전망</th>
                  <th className="py-1 text-left font-medium">평가일</th>
                </tr>
              </thead>
              <tbody>
                {agencies.map((a) => (
                  <tr key={a.name} className="border-t border-gray-100">
                    <td className="py-1.5 whitespace-nowrap">{a.name}</td>
                    <td className="py-1.5">
                      <GradeCell
                        grade={a.grade}
                        ratingType={null}
                        outlook={null}
                        bold={a.grade !== null && a.grade === company.bestRating}
                      />
                    </td>
                    <td className="py-1.5">{a.grade ? company.ratingType ?? "–" : "–"}</td>
                    <td className="py-1.5">{a.grade ? company.outlook ?? "–" : "–"}</td>
                    <td className="py-1.5 tabular-nums">{a.grade ? company.lastRatedDate ?? "–" : "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {stale && <p className="mt-3 text-sm text-up">평가 후 1년이 지났습니다</p>}
        </section>
      </div>

      <CopyButton text={companySummaryLine(company)} label="이 회사 정보 복사" />
    </div>
  );
}
