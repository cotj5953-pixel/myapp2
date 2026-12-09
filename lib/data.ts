// 데이터 읽기는 이 파일 한 곳에서만 합니다.
// data/contractors.json의 한글 키를 영어 이름의 타입(Contractor)으로 바꿔서 넘깁니다.
// 나중에 실제 데이터로 바꿀 때는 같은 구조의 JSON 파일만 교체하면 됩니다.
import rawData from "@/data/contractors.json";
import { calcRankChange } from "./rules";

export type RatingType = "회사채" | "ICR" | "CP";
export type Outlook = "안정적" | "긍정적" | "부정적";

// 한 해의 재무 요약 (단위: 억원)
export interface Financial {
  year: number;
  revenue: number | null; // 매출액
  operatingProfit: number | null; // 영업이익
  netIncome: number | null; // 당기순이익
  totalAssets: number | null; // 자산총계
  totalLiabilities: number | null; // 부채총계
  totalEquity: number | null; // 자본총계
}

// 영업정지 등 이슈
export interface Issue {
  date: string | null;
  type: string; // 구분 (영업정지·과징금·중대재해·기업회생·워크아웃 등)
  description: string;
}

// 인수합병
export interface MergerEvent {
  date: string | null;
  type: string; // 구분 (인수·피인수·합병)
  counterparty: string | null; // 상대회사
  description: string;
}

// 시공이력 (공사 1건)
export interface Project {
  name: string; // 공사명
  usage: string | null; // 용도 (주택·오피스·지식산업센터·물류센터·호텔·토목 등)
  location: string | null; // 소재지
  clientType: string | null; // 발주처 구분
  contractAmount: number | null; // 계약금액 (억원)
  startDate: string | null; // 착공일
  endDate: string | null; // 준공일 (시공 중이면 준공 예정일)
  status: "준공" | "시공중" | null;
}

export interface Contractor {
  rank: number; // 순위
  prevRank: number | null; // 전년순위
  rankChange: number | null; // 순위변동 (양수 = 상승)
  name: string; // 회사명
  amount: number; // 시공능력평가액 (억원)
  ratingType: RatingType | null; // 등급종류
  ratings: {
    kis: string | null; // 한국신용평가
    kr: string | null; // 한국기업평가
    nice: string | null; // NICE신용평가
  };
  bestRating: string | null; // 최고등급
  outlook: Outlook | null;
  lastRatedDate: string | null; // 최근평가일 (YYYY-MM-DD)
  isSample: boolean;
  financials: Financial[]; // 연도 오름차순 (최근 3년)
  issues: Issue[]; // 최근 일자부터
  mergers: MergerEvent[]; // 최근 일자부터
  projects: Project[]; // 착공일 최근부터
}

export interface ContractorData {
  note: string;
  baseDate: string | null; // 데이터 기준일 (YYYY-MM-DD)
  contractors: Contractor[];
}

// JSON 파일 한 행의 모양 (한글 키 그대로)
interface RawRow {
  순위: number;
  전년순위?: number | "";
  순위변동?: number | "";
  회사명: string;
  시공능력평가액_억원: number;
  등급종류?: string;
  KIS_한신평?: string;
  KR_한기평?: string;
  NICE?: string;
  최고등급?: string;
  Outlook?: string;
  최근평가일?: string;
  샘플데이터?: string;
  재무?: RawFinancial[];
  이슈?: { 일자?: string; 구분?: string; 내용?: string }[];
  인수합병?: { 일자?: string; 구분?: string; 상대회사?: string; 내용?: string }[];
  시공이력?: {
    공사명?: string;
    용도?: string;
    소재지?: string;
    발주처구분?: string;
    계약금액_억원?: number | "";
    착공일?: string;
    준공일?: string;
    상태?: string;
  }[];
}

interface RawFinancial {
  연도: number;
  매출액?: number | "";
  영업이익?: number | "";
  당기순이익?: number | "";
  자산총계?: number | "";
  부채총계?: number | "";
  자본총계?: number | "";
}

interface RawFile {
  _note?: string;
  기준일?: string;
  rows: RawRow[];
}

// 빈 문자열("")이나 값이 없으면 "없음"(null)으로 처리
function text(value: string | undefined): string | null {
  const v = (value ?? "").trim();
  return v === "" ? null : v;
}

function num(value: number | "" | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function oneOf<T extends string>(value: string | undefined, allowed: readonly T[]): T | null {
  const v = text(value);
  return v !== null && (allowed as readonly string[]).includes(v) ? (v as T) : null;
}

const byDateDesc = (a: { date: string | null }, b: { date: string | null }) =>
  (b.date ?? "").localeCompare(a.date ?? "");

function toFinancials(list: RawFinancial[] | undefined): Financial[] {
  return (Array.isArray(list) ? list : [])
    .filter((f) => typeof f.연도 === "number")
    .map((f) => ({
      year: f.연도,
      revenue: num(f.매출액),
      operatingProfit: num(f.영업이익),
      netIncome: num(f.당기순이익),
      totalAssets: num(f.자산총계),
      totalLiabilities: num(f.부채총계),
      totalEquity: num(f.자본총계),
    }))
    .sort((a, b) => a.year - b.year)
    .slice(-3);
}

function toContractor(row: RawRow): Contractor {
  const prevRank = num(row.전년순위);
  return {
    rank: row.순위,
    prevRank,
    rankChange: num(row.순위변동) ?? calcRankChange(row.순위, prevRank),
    name: row.회사명,
    amount: row.시공능력평가액_억원,
    ratingType: oneOf(row.등급종류, ["회사채", "ICR", "CP"] as const),
    ratings: {
      kis: text(row.KIS_한신평),
      kr: text(row.KR_한기평),
      nice: text(row.NICE),
    },
    bestRating: text(row.최고등급),
    outlook: oneOf(row.Outlook, ["안정적", "긍정적", "부정적"] as const),
    lastRatedDate: text(row.최근평가일),
    isSample: row.샘플데이터 === "Y",
    financials: toFinancials(row.재무),
    issues: (Array.isArray(row.이슈) ? row.이슈 : [])
      .filter((x) => text(x.구분) !== null)
      .map((x) => ({ date: text(x.일자), type: text(x.구분) as string, description: text(x.내용) ?? "" }))
      .sort(byDateDesc),
    mergers: (Array.isArray(row.인수합병) ? row.인수합병 : [])
      .filter((x) => text(x.구분) !== null)
      .map((x) => ({
        date: text(x.일자),
        type: text(x.구분) as string,
        counterparty: text(x.상대회사),
        description: text(x.내용) ?? "",
      }))
      .sort(byDateDesc),
    projects: (Array.isArray(row.시공이력) ? row.시공이력 : [])
      .filter((x) => text(x.공사명) !== null)
      .map((x) => ({
        name: text(x.공사명) as string,
        usage: text(x.용도),
        location: text(x.소재지),
        clientType: text(x.발주처구분),
        contractAmount: num(x.계약금액_억원),
        startDate: text(x.착공일),
        endDate: text(x.준공일),
        status: oneOf(x.상태, ["준공", "시공중"] as const),
      }))
      .sort((a, b) => (b.startDate ?? "").localeCompare(a.startDate ?? "")),
  };
}

// 전체 데이터 (순위 오름차순)
export function getContractorData(): ContractorData {
  const file = rawData as RawFile;
  if (!file || !Array.isArray(file.rows)) {
    throw new Error("데이터 파일 형식이 올바르지 않습니다.");
  }
  const contractors = file.rows.map(toContractor).sort((a, b) => a.rank - b.rank);
  return {
    note: file._note ?? "",
    baseDate: text(file.기준일),
    contractors,
  };
}

export function getContractors(): Contractor[] {
  return getContractorData().contractors;
}

// 순위로 한 회사 찾기 (없으면 null)
export function getContractorByRank(rank: number): Contractor | null {
  return getContractors().find((c) => c.rank === rank) ?? null;
}
