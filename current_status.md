# current_status.md — 진행 상황

이 파일은 개발이 어디까지 왔는지 기록합니다. 개발을 다시 시작할 때 가장 먼저 읽고, 작업이 끝날 때마다 업데이트합니다. 이미 한 일을 다시 하거나, 되는 기능을 깨지 않기 위한 기록입니다.

## 개발 계획 (PRD 7장 기준)

### (0) 문서 읽기 — 완료
- PRD.md, CLAUDE.md, current_status.md, README.md 확인

### (1) 프로젝트 뼈대 + 데이터 연결
- Next.js(App Router) + TypeScript + Tailwind CSS 프로젝트 구성
- `data/contractors.json`: 가상 회사 100개사 샘플 데이터 (실존 회사명·실제 등급 없음)
- `lib/data.ts`: JSON의 한글 키 → 영어 이름 타입(`Contractor`)으로 바꿔서 넘김. 빈 문자열은 `null`(없음)로 처리
- `.gitignore`(.env 포함), `npm run build` 통과 확인
- 확인용 임시 첫 화면: 데이터 기준일과 불러온 회사 수만 표시 (2단계에서 대시보드로 교체)

### (2) 기본 화면 (프론트 UI)
- 공통 레이아웃: 상단 바(앱 이름, [대시보드] [자료 안내]), 노란 샘플 띠(닫기 없음)
- 대시보드(`/`): 제목 영역, 필터 바 자리, 순위표에 100개사 표시
- 회사 상세(`/company/[순위]`), 자료 안내(`/about`) 레이아웃
- 디자인: 흰 배경, 남색 포인트 1색, 상승 빨강·하락 파랑, 숫자 콤마·오른쪽 정렬

### (3) 핵심 기능
- `lib/rules.ts`: 등급 정렬 순서(AA+ … BB-, CP는 뒤), 등급대 분류, 순위변동, 1년 경과 판단
- (v1.1에서 요약 카드는 삭제, 3년 재무제표·이슈·인수합병 추가)
- 필터·검색·열 정렬, 관심 회사(localStorage, try/catch), 필터 초기화
- CSV 다운로드 (걸러진 행·현재 정렬, UTF-8 BOM, `시공사_순위_YYYYMMDD.csv`)
- 회사 상세: 시공능력 카드, 신용등급 3행 표, 1년 경과 경고, 정보 복사 + "복사했습니다" 2초
- 상세에서 돌아올 때 필터 상태 유지

### (4) 다듬기
- 모바일: 필터 줄바꿈, 순위표·재무제표 가로 스크롤, 상세 화면 카드 세로 쌓기
- 로딩 스켈레톤, 데이터 오류 + [다시 시도], 0건, 관심 회사 0개, 없는 순위 화면
- GitHub 저장소 → Vercel 배포 확인

## 완료
- (0) 문서 읽기
- 문서 파일 이름 정리: `CLAUDE_1.md` → `CLAUDE.md`, `PRD_1.md` → `PRD.md`, `current_status_1.md` → `current_status.md`, `readme_1.md` → `README.md` (문서들이 서로를 이 이름으로 부르기 때문)
- (1) 프로젝트 뼈대 + 데이터 연결 (2026-12-09)
  - Next.js 16 + React 19 + TypeScript + Tailwind CSS 4 설치, `npm run build` 통과
  - `data/contractors.json`: 가상 100개사 (등급 보유 39개사: 회사채 31 · ICR 4 · CP 4 / 상승 46 · 하락 38 · 유지 16)
  - `scripts/generate-sample-data.mjs`: 샘플 데이터 생성 스크립트 (시드 고정, 다시 실행해도 같은 결과)
  - `lib/data.ts`: `getContractorData()`, `getContractors()`, `getContractorByRank()`
  - `app/page.tsx`: 1단계 확인용 임시 화면 (기준일·회사 수·등급 보유 수·1위 회사)
  - `.gitignore`에 `.env`, `node_modules`, `.next` 등 등록
- (1) 사용자 확인 완료
- (2) 기본 화면 (2026-12-09), 사용자 확인 완료. `npm run build` 통과, 3개 화면 브라우저 확인(콘솔 오류 없음)
  - 공통: `components/Header.tsx`(앱 이름·메뉴, 현재 메뉴 강조), `components/SampleBanner.tsx`(노란 띠, 닫기 없음), `app/layout.tsx`
  - 대시보드(`app/page.tsx`): 제목·부제(기준일), `SummaryCards`(틀만), `FilterBar`(모양만, 비활성), `RankingTable`(100개사 전체 표시)
  - 순위표 표시 규칙: 전년 대비 ▲빨강/▼파랑/–회색, 등급 옆 ICR·CP 회색 표시, 전망 ↑초록/↓빨강, 1년 경과 날짜 회색 + "1년 경과", 없는 값 "–", 범례 한 줄
  - 회사 상세(`app/company/[rank]/page.tsx`): ← 대시보드로, 회사명·☆(비활성)·샘플 표시, 시공능력 카드, 신용등급 3행 표(최고등급 굵게), 1년 경과 경고, 복사 버튼(비활성)
  - 자료 안내(`app/about/page.tsx`): 샘플 안내, 시공능력평가, 신용등급 읽는 법, 표의 기호
  - `lib/rules.ts`: `todayKST()`, `isOverOneYear()` / `lib/format.ts`: `formatNumber()`, `formatJo()`
  - `.claude/launch.json`: 미리보기용 개발 서버 설정(포트 3200)
- (3) 핵심 기능 (2026-12-09), 사용자 확인 완료. `npm run build` 통과, 브라우저에서 아래 항목 모두 직접 확인(콘솔 오류 없음)
  - `lib/rules.ts`: 등급 순서(`gradeOrder`, CP는 회사채·ICR 뒤), 등급대(`gradeBucket`), 순위 구간, 순위변동(`calcRankChange`, `changeKind`), 1년 내 평가, 요약 계산(`summarize`, v1.1에서 삭제)
  - (v1.1에서 삭제) 요약 카드(`SummaryCards`): A 합계 649.1조원 + 구간 비중 막대 / B 39/100개사 + 등급대 6종 / C 상승 46·하락 38·유지 16 + 상·하위 3개사. 항상 100개사 기준
  - `lib/table.ts`: 필터(`applyFilters`)·정렬(`sortContractors`). 값 없는 칸은 정렬 방향과 관계없이 맨 뒤
  - `components/Dashboard.tsx`: 필터·정렬 상태 + sessionStorage 저장 → 상세에 다녀와도 유지
  - `FilterBar`: 검색·순위 구간·순위 변동·최고등급·1년 내 평가만·관심 회사만·초기화·CSV
  - `RankingTable`: 열 제목 클릭 정렬(▲▼ 표시), ☆/★ 관심 토글
  - `lib/favorites.ts` + `FavoriteButton`: localStorage(try/catch), 회사명으로 저장, 대시보드·상세 동기화
  - `lib/csv.ts`: 걸러진 행·현재 정렬, UTF-8 BOM, `시공사_순위_YYYYMMDD.csv`, 샘플데이터 열 포함
  - 상세: ☆ 관심 버튼, `CopyButton` → "회사명 / 순위 / 평가액 / 최고등급(평가사, 평가일)" 복사 + 2초 알림
  - 4단계 항목 중 일부를 먼저 처리: 필터 결과 0건 안내 + [필터 초기화], 관심 회사 0개 안내
- (3+) 사용자 요청 변경 — PRD v1.1 (2026-12-09) — 사용자 확인 대기. `npm run build` 통과, 브라우저 확인
  - 요약 카드 3개 삭제: `components/SummaryCards.tsx` 파일과 `lib/rules.ts`의 `summarize` 삭제
  - 회사명 검색창을 필터 바 맨 위에 전체 너비로 크게 (돋보기 아이콘, × 지우기 버튼)
  - 샘플 데이터 확장(`scripts/generate-sample-data.mjs`): 모든 회사에 `재무`(2023–2025), 12개사에 `이슈`, 8개사에 `인수합병`. 기존 항목 값은 그대로(비교 확인)
  - `lib/data.ts`: `financials`, `issues`, `mergers` 추가 (없으면 빈 배열)
  - `lib/rules.ts`: `isSevereIssue`(영업정지·기업회생·워크아웃), `debtRatio`, `operatingMargin`, `HIGH_DEBT_RATIO`(300%)
  - `components/CompanyBadges.tsx`: 회사명 옆 이슈(빨강/주황)·M&A(남색) 표시, 마우스 올리면 내용
  - 회사 상세: 헤더에 표시 + 심각 이슈 빨간 경고 줄 → 재무제표(3년, 맨 위, `components/FinancialTable.tsx`) → 이슈 카드·인수합병 카드 → 기존 시공능력·신용등급 카드
  - CSV에 이슈·인수합병 열 추가, 자료 안내에 재무제표·이슈·인수합병 설명 추가
  - 샘플 띠 문구 확장: "…실제 시공능력평가·신용등급·재무제표·이슈·인수합병 정보가 아닙니다."
  - PRD.md v1.1, README.md 반영
- (3++) 사용자 요청 변경 — PRD v1.2 (2026-12-09): "1년 내 평가만"·"관심 회사만" 체크박스 삭제
  - `FilterBar`에서 체크박스 2개 삭제, `lib/table.ts`의 `recentOnly`·`favoritesOnly` 삭제, `lib/rules.ts`의 `isRecentlyRated` 삭제
  - 관심 회사 0개 안내 문구 삭제. ☆/★ 관심 표시 자체는 그대로 둠 (표·상세에서 표시·저장)
  - 예전에 저장된 필터 상태에 삭제된 항목이 있어도 무시하도록 `Dashboard`의 불러오기 수정
  - "1년 경과" 표시(날짜 회색·경고 문구)는 그대로 둠
  - GitHub 업로드 완료 (main)
- (3+++) 사용자 요청 변경 — PRD v1.3 (2026-12-09): 회사 상세에 시공이력 추가 — GitHub 업로드 완료 (main)
  - 샘플 데이터: 모든 회사에 `시공이력` 3~8건(총 489건). 순위가 높을수록 건수·금액이 큼. 기존 항목 값은 그대로(비교 확인)
  - `lib/data.ts`: `Project` 타입, `projects`(착공일 최근 순)
  - `components/ProjectHistory.tsx`: 요약 한 줄 + 표(상태·공사명·용도·발주처·계약금액·공사기간). 상세 화면에서 재무제표 바로 아래
  - 대시보드에 보내는 데이터에서 재무·시공이력을 빼서 화면 데이터 크기를 줄임(`app/page.tsx`)
  - 자료 안내·샘플 띠·PRD·README에 시공이력 반영
- GitHub 업로드 (2026-12-09): https://github.com/cotj5953-pixel/myapp2 `main` 브랜치, 첫 커밋 98a8705
  - 커밋 작성자(이 폴더에만 설정): cotj5953-pixel / cotj5953-pixel@users.noreply.github.com (실제 이메일 비공개)

## 진행 중
-

## 다음 할 것
- 사용자 확인 후 (4) 다듬기: 모바일 레이아웃 점검, 로딩 스켈레톤, 데이터 오류 + [다시 시도], 없는 순위 안내 화면, Vercel 배포 확인

## 미해결 이슈
- Vercel 연결은 아직 안 함 (4단계). Vercel에서 위 GitHub 저장소를 연결하면 자동 배포

## 메모 (결정 사항·주의할 점)
- 폴더 이름(`my app2`)에 공백이 있어 `create-next-app` 대신 설정 파일을 직접 만들어 프로젝트를 구성함. npm 패키지 이름은 `contractor-dashboard`.
- JSON에 PRD 구조 외 최상위 키 `기준일`("2026-12-01")을 추가함 — 대시보드 부제 "데이터 기준일"용. 없으면 `null`로 처리.
- 회사명은 지어낸 이름 + 접미사(건설·E&C 등) 조합. 1위는 PRD 예시인 "명성E&C".
- `lib/data.ts`는 빈 문자열을 `null`(없음)로 바꿔서 넘김. 화면에서는 `null`을 "–"로 표시하면 됨.
- `rankChange`는 JSON의 `순위변동`을 쓰고, 없으면 `전년순위 − 순위`로 계산.
- 1년 경과는 "오늘(한국 시간)" 기준으로 판단. 그래서 대시보드·상세 화면은 요청할 때마다 새로 그림(`dynamic = "force-dynamic"`).
- 전망·등급종류는 데이터에 회사당 1개뿐이라, 3개 평가사 등급 셀 모두에 같은 값을 표시함. 상세 표에서는 등급이 있는 평가사 행에만 표시.
- 없는 순위(`/company/999`)는 지금 Next.js 기본 404 화면. "해당 회사를 찾을 수 없습니다" 안내는 4단계에서.
- [필터 초기화]는 필터·검색어만 기본값으로 되돌리고, 정렬은 그대로 둠 (PRD 문구 "모든 필터와 검색어").
- 처음 누를 때 정렬 방향: 평가액·전년 대비·최근평가일은 큰 값(최신)부터, 순위·회사명·등급은 높은 순위·높은 등급부터.
- 전년 순위가 없는 회사(신규 진입)는 순위 변동 "유지"로 묶음 (표시도 "–").
- 필터 상태는 sessionStorage(탭 닫으면 지워짐), 관심 회사는 localStorage(계속 유지).
- 상세에서 돌아올 때 화면이 잠깐 기본 상태로 보였다가 저장된 필터로 바뀔 수 있음 → 4단계 로딩 처리 때 함께 다듬기.
- 버그 수정 기록: 상세에서 돌아오면 필터가 초기화되던 문제 — 불러오기 전에 기본값이 먼저 저장되어 덮어쓰던 것. 불러오기가 끝난 뒤에만 저장하도록 고침.
- 이슈·인수합병·재무 샘플은 모두 지어낸 내용. 인수합병 상대는 샘플 안의 가상 회사 또는 지어낸 투자회사(한결홀딩스·다솜인베스트먼트·새솔PE·온결파트너스).
- 샘플 생성 시 기업회생·워크아웃은 등급 없음/BB급 이하 회사에만 배정(AA 회사가 회생 중인 어색한 조합 방지).
- 도구가 코드 속 `\uFEFF` 글자를 실제 BOM 문자로 바꿔 저장하는 경우가 있었음 → `lib/csv.ts`는 이스케이프 글자로 고쳐 둠. 코드에 BOM 문자가 섞였는지 가끔 확인할 것.
