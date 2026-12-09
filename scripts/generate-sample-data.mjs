// 가상 회사 100개사 샘플 데이터(data/contractors.json)를 만드는 스크립트입니다.
// 실존 회사명·실제 신용등급이 아닙니다. 같은 시드를 쓰므로 다시 실행해도 같은 파일이 나옵니다.
// 실행: node scripts/generate-sample-data.mjs
import { writeFileSync } from "node:fs";

const BASE_DATE = "2026-12-01"; // 데이터 기준일

// 시드 고정 난수 (mulberry32)
let seed = 20261201;
function rand() {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// 가상 회사명: 지어낸 이름 + 업종 접미사
const prefixes = [
  "명성", "청람", "해온", "도담", "누리솔", "새빛", "한울터", "소담", "다온", "라온누리",
  "미르", "비솔", "온새미", "예담", "하람", "윤슬", "나래울", "보람찬", "슬기솔", "푸른결",
  "단비", "여울목", "은솔", "지음터", "해든", "별솔", "초린", "가온길", "든솔", "마루온",
  "새결", "늘봄", "참솔", "한빛결", "고운터", "아라솔", "이룸", "바른길", "태솔", "백운결",
  "서온", "청솔빛", "동해솔", "남솔", "북두온", "솔마루", "빛가람", "온누리솔", "큰바위", "새터솔",
];
const suffixes = ["건설", "E&C", "종합건설", "산업개발", "토건", "건영"];
const names = new Set();
while (names.size < 100) names.add(pick(prefixes) + pick(suffixes));
const nameList = [...names];
nameList[0] = "명성E&C"; // PRD 예시 이름
// 첫 이름을 바꿨으므로 중복이 생기면 다른 이름으로 교체
for (let i = 1; i < nameList.length; i++) {
  while (nameList.indexOf(nameList[i]) !== i) nameList[i] = pick(prefixes) + pick(suffixes);
}

// 시공능력평가액(억원): 1위 약 30만억, 100위 약 3천억으로 줄어듦
const amounts = Array.from({ length: 100 }, (_, i) => {
  const base = 300000 * Math.pow(0.954, i);
  return Math.round((base * (0.97 + rand() * 0.06)) / 10) * 10;
}).sort((a, b) => b - a);

// 전년순위: 올해 순위에 약간의 흔들림을 준 뒤 다시 1~100으로 매김
const prevScore = Array.from({ length: 100 }, (_, i) => ({
  i,
  score: i + (rand() < 0.35 ? 0 : (rand() - 0.5) * 14),
}));
prevScore.sort((a, b) => a.score - b.score || a.i - b.i);
const prevRank = new Array(100);
prevScore.forEach((p, idx) => (prevRank[p.i] = idx + 1));

const GRADES = ["AA+", "AA", "AA-", "A+", "A", "A-", "BBB+", "BBB", "BBB-", "BB+", "BB", "BB-"];
const CP_GRADES = ["A1", "A2", "A3", "B"];

function randomDate() {
  // 2025-06-01 ~ 2026-11-28 사이
  const start = Date.UTC(2025, 5, 1);
  const end = Date.UTC(2026, 10, 28);
  const t = start + Math.floor(rand() * ((end - start) / 86400000)) * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}

function ratedProbability(rank) {
  if (rank <= 15) return 0.95;
  if (rank <= 40) return 0.55;
  if (rank <= 70) return 0.25;
  return 0.12;
}

const rows = nameList.map((name, i) => {
  const rank = i + 1;
  const row = {
    순위: rank,
    전년순위: prevRank[i],
    순위변동: prevRank[i] - rank,
    회사명: name,
    시공능력평가액_억원: amounts[i],
    등급종류: "",
    KIS_한신평: "",
    KR_한기평: "",
    NICE: "",
    최고등급: "",
    Outlook: "",
    최근평가일: "",
    샘플데이터: "Y",
  };
  if (rand() >= ratedProbability(rank)) return row;

  const r = rand();
  const type = r < 0.7 ? "회사채" : r < 0.88 ? "ICR" : "CP";
  const scale = type === "CP" ? CP_GRADES : GRADES;
  const baseIdx =
    type === "CP"
      ? clamp(Math.floor(rank / 30) + (rand() < 0.3 ? 1 : 0), 0, 3)
      : clamp(Math.round((rank / 100) * 11 + (rand() - 0.5) * 3), 0, 11);

  const agencies = ["KIS_한신평", "KR_한기평", "NICE"];
  let has = agencies.map(() => rand() < 0.75);
  if (!has.some(Boolean)) has[Math.floor(rand() * 3)] = true;
  let best = Infinity;
  agencies.forEach((key, k) => {
    if (!has[k]) return;
    const idx = clamp(baseIdx + (rand() < 0.7 ? 0 : rand() < 0.5 ? -1 : 1), 0, scale.length - 1);
    row[key] = scale[idx];
    best = Math.min(best, idx);
  });
  row.등급종류 = type;
  row.최고등급 = scale[best];
  const o = rand();
  row.Outlook = o < 0.7 ? "안정적" : o < 0.85 ? "긍정적" : "부정적";
  row.최근평가일 = randomDate();
  return row;
});

// ───────── 추가 항목: 재무(3년) · 이슈 · 인수합병 ─────────
// 기존 항목의 값이 바뀌지 않도록, 위에서 행을 다 만든 뒤에 난수를 이어서 씁니다.

const FIN_YEARS = [2023, 2024, 2025];
const round10 = (v) => Math.round(v / 10) * 10;

// 이슈 (가상 사례). 순위가 낮을수록 조금 더 자주 생기게 함
const ISSUE_TEMPLATES = [
  { 구분: "영업정지", 내용: "현장 부실시공으로 영업정지 처분 (2개월)" },
  { 구분: "영업정지", 내용: "하도급법 위반으로 영업정지 처분 (1개월)" },
  { 구분: "과징금", 내용: "공정거래 관련 과징금 부과" },
  { 구분: "중대재해", 내용: "시공 현장 중대재해 발생, 관계 기관 조사 중" },
  { 구분: "기업회생", 내용: "법원에 기업회생절차 개시 신청" },
  { 구분: "워크아웃", 내용: "채권단 공동관리(워크아웃) 개시" },
];
const issueRanks = new Set();
while (issueRanks.size < 12) issueRanks.add(1 + Math.floor(Math.pow(rand(), 0.7) * 100));

// 인수합병 (가상 사례). 상대 회사도 이 샘플 안의 가상 회사이거나 지어낸 이름
const OUTSIDE_BUYERS = ["한결홀딩스", "다솜인베스트먼트", "새솔PE", "온결파트너스"];
const mnaRanks = new Set();
while (mnaRanks.size < 8) mnaRanks.add(1 + Math.floor(rand() * 100));

function randomDateBetween(y1, m1, y2, m2) {
  const start = Date.UTC(y1, m1 - 1, 1);
  const end = Date.UTC(y2, m2 - 1, 28);
  const t = start + Math.floor(rand() * ((end - start) / 86400000)) * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}

for (const row of rows) {
  const issues = [];
  if (issueRanks.has(row.순위)) {
    const count = rand() < 0.25 ? 2 : 1;
    for (let k = 0; k < count; k++) {
      // 회생·워크아웃은 등급이 없거나 BB급 이하인 회사에만
      const weak = !row.최고등급 || row.최고등급.startsWith("BB") && !row.최고등급.startsWith("BBB");
      const t = pick(ISSUE_TEMPLATES.filter((x) => weak || (x.구분 !== "기업회생" && x.구분 !== "워크아웃")));
      const distress = (x) => x === "기업회생" || x === "워크아웃";
      if (issues.some((x) => x.구분 === t.구분 || (distress(x.구분) && distress(t.구분)))) continue;
      issues.push({ 일자: randomDateBetween(2025, 1, 2026, 11), 구분: t.구분, 내용: t.내용 });
    }
    issues.sort((a, b) => b.일자.localeCompare(a.일자));
  }
  const distressed = issues.some((x) => x.구분 === "기업회생" || x.구분 === "워크아웃");

  // 재무(억원): 평가액을 기준으로 그럴듯한 범위에서 만듦
  let revenue = row.시공능력평가액_억원 * (0.55 + rand() * 0.4);
  let debtRatio = distressed ? 400 + rand() * 300 : 80 + rand() * 220; // %
  row.재무 = FIN_YEARS.map((year, idx) => {
    if (idx > 0) revenue *= 0.92 + rand() * 0.18;
    const margin = distressed ? -0.08 + rand() * 0.06 - idx * 0.03 : -0.02 + rand() * 0.09;
    const operatingProfit = revenue * margin;
    const netIncome = operatingProfit * (operatingProfit > 0 ? 0.6 + rand() * 0.2 : 1.1 + rand() * 0.3);
    const assets = revenue * (0.8 + rand() * 0.5);
    if (idx > 0) debtRatio *= distressed ? 1.15 + rand() * 0.2 : 0.9 + rand() * 0.2;
    const equity = assets / (1 + debtRatio / 100);
    return {
      연도: year,
      매출액: round10(revenue),
      영업이익: round10(operatingProfit),
      당기순이익: round10(netIncome),
      자산총계: round10(assets),
      부채총계: round10(assets - equity),
      자본총계: round10(equity),
    };
  });

  row.이슈 = issues;

  const mna = [];
  if (mnaRanks.has(row.순위)) {
    const r = rand();
    // 인수·합병 상대는 샘플 안의 다른 가상 회사, 피인수 시 인수자는 지어낸 투자회사일 수도 있음
    let sampleOther = rows[Math.floor(rand() * rows.length)].회사명;
    if (sampleOther === row.회사명) sampleOther = rows[(row.순위 % rows.length)].회사명;
    const counterpart = r < 0.4 && rand() < 0.6 ? pick(OUTSIDE_BUYERS) : sampleOther;
    const date = randomDateBetween(2024, 1, 2026, 10);
    if (r < 0.4) mna.push({ 일자: date, 구분: "피인수", 상대회사: counterpart, 내용: `${counterpart}에 경영권 지분 매각` });
    else if (r < 0.75) mna.push({ 일자: date, 구분: "인수", 상대회사: counterpart, 내용: `${counterpart} 지분 인수` });
    else mna.push({ 일자: date, 구분: "합병", 상대회사: counterpart, 내용: `${counterpart} 흡수합병` });
  }
  row.인수합병 = mna;
}

// ───────── 추가 항목: 시공이력 (가상 공사) ─────────
// 앞의 값이 바뀌지 않도록 맨 뒤에서 난수를 이어서 씁니다.

const AREAS = [
  "서울 강남구", "서울 송파구", "서울 마포구", "서울 영등포구", "서울 성동구",
  "경기 화성시", "경기 평택시", "경기 김포시", "경기 용인시", "경기 수원시",
  "인천 연수구", "부산 해운대구", "대구 수성구", "대전 유성구", "광주 서구",
  "세종시", "충남 천안시", "경남 창원시",
];
const PROJECT_TYPES = [
  { 용도: "주택", weight: 0.45 },
  { 용도: "오피스", weight: 0.12 },
  { 용도: "지식산업센터", weight: 0.1 },
  { 용도: "물류센터", weight: 0.1 },
  { 용도: "호텔", weight: 0.06 },
  { 용도: "토목", weight: 0.17 },
];
// 용도별 발주처 구분
const CLIENTS_BY_TYPE = {
  주택: ["민간 시행사", "민간 시행사", "재건축·재개발 조합", "공공기관"],
  토목: ["공공기관", "지자체"],
};
const DEFAULT_CLIENTS = ["민간 시행사"];

function pickType() {
  let r = rand();
  for (const t of PROJECT_TYPES) {
    if ((r -= t.weight) < 0) return t.용도;
  }
  return "주택";
}

function addMonths(dateStr, months) {
  const d = new Date(dateStr + "T00:00:00Z");
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.toISOString().slice(0, 10);
}

for (const row of rows) {
  const rank = row.순위;
  const count = rank <= 10 ? 8 : rank <= 30 ? 6 : rank <= 60 ? 5 : 3 + Math.floor(rand() * 2);
  const projects = [];
  for (let k = 0; k < count; k++) {
    const type = pickType();
    const area = pick(AREAS);
    const amount = Math.max(30, round10(row.시공능력평가액_억원 * (0.003 + rand() * 0.027)));
    const start = randomDateBetween(2019, 1, 2026, 6);
    const end = addMonths(start, 18 + Math.floor(rand() * 25));
    let name;
    if (type === "주택") name = `${area} 공동주택 신축공사 (${Math.max(50, Math.round(amount / 3 / 10) * 10)}세대)`;
    else if (type === "오피스") name = `${area} 업무시설 신축공사`;
    else if (type === "지식산업센터") name = `${area} 지식산업센터 신축공사`;
    else if (type === "물류센터") name = `${area} 물류센터 신축공사`;
    else if (type === "호텔") name = `${area} 관광호텔 신축공사`;
    else name = `${area} ${pick(["도로 확장공사", "교량 건설공사", "하수관로 정비공사", "택지 조성공사"])}`;
    projects.push({
      공사명: name,
      용도: type,
      소재지: area,
      발주처구분: pick(CLIENTS_BY_TYPE[type] ?? DEFAULT_CLIENTS),
      계약금액_억원: amount,
      착공일: start,
      준공일: end, // 시공 중이면 준공 예정일
      상태: end <= BASE_DATE ? "준공" : "시공중",
    });
  }
  projects.sort((a, b) => b.착공일.localeCompare(a.착공일));
  row.시공이력 = projects;
}

const output = {
  _note: "가상 회사 100개사로 만든 샘플 데이터입니다. 실제 시공능력평가·신용등급이 아닙니다.",
  기준일: BASE_DATE,
  rows,
};

// BOM 없는 UTF-8로 저장
writeFileSync(new URL("../data/contractors.json", import.meta.url), JSON.stringify(output, null, 2) + "\n", "utf8");
console.log(`rows: ${rows.length}, rated: ${rows.filter((r) => r.최고등급).length}`);
