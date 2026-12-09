// 자료 안내: 표 읽는 법과 데이터 상태를 설명하는 정적 화면입니다.
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-gray-200 p-5">
      <h2 className="text-base font-semibold text-brand">{title}</h2>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-gray-700">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">자료 안내</h1>

      <Section title="이 앱의 데이터">
        <p>
          현재 화면의 모든 회사와 수치는 가상 회사 100개사로 만든 <strong>샘플 데이터</strong>입니다. 실제
          시공능력평가 순위나 신용등급이 아니므로 업무 판단에 쓰지 마세요.
        </p>
      </Section>

      <Section title="시공능력평가란">
        <p>
          건설사의 공사 실적, 경영 상태, 기술 능력, 신인도를 종합해 금액(시공능력평가액)으로 나타낸 것입니다.
          대한건설협회가 매년 한 번 발표하며, 이 금액 순서가 시공능력 순위가 됩니다.
        </p>
      </Section>

      <Section title="신용등급 읽는 법">
        <p>
          <strong>회사채 등급</strong>은 회사가 발행한 채권을 갚을 능력을, <strong>ICR(기업신용등급)</strong>은 채권
          발행과 관계없이 회사 자체의 신용도를 평가한 것입니다. 둘은 같은 등급 체계(AAA ~ D)를 씁니다.
        </p>
        <p>
          <strong>CP 등급</strong>은 1년 이내 단기 자금(기업어음)을 갚을 능력에 대한 등급으로, A1 &gt; A2 &gt; A3
          &gt; B 순서입니다. 회사채·ICR과 체계가 달라 표에서는 회사채·ICR 등급보다 뒤로 정렬합니다.
        </p>
        <p>
          등급 순서: AA+ &gt; AA &gt; AA- &gt; A+ &gt; A &gt; A- &gt; BBB+ &gt; BBB &gt; BBB- &gt; BB+ &gt; BB &gt;
          BB-. BBB- 이상을 흔히 투자적격 등급이라고 합니다.
        </p>
        <p>
          <strong>전망(Outlook)</strong>은 앞으로 등급이 어느 쪽으로 움직일 가능성이 큰지를 나타냅니다. 긍정적은
          상향, 부정적은 하향 가능성이 있다는 뜻이고, 안정적은 당분간 유지될 것이라는 뜻입니다.
        </p>
        <p>
          신용평가사는 보통 1년에 한 번 <strong>정기평가</strong>를 하고, 회사에 큰 변화가 있으면 그때그때{" "}
          <strong>수시평가</strong>를 합니다. 최근 평가일이 1년을 넘었다면 등급이 지금 상황을 반영하지 못할 수
          있습니다.
        </p>
      </Section>

      <Section title="재무제표 (회사 상세)">
        <p>
          회사명을 누르면 상세 화면 맨 위에 최근 3년 재무 요약이 나옵니다. 단위는 억원입니다.
        </p>
        <ul className="list-inside list-disc space-y-1">
          <li>
            <strong>영업이익률</strong> = 영업이익 ÷ 매출액 × 100. 본업으로 얼마나 남기는지 보여줍니다.
          </li>
          <li>
            <strong>부채비율</strong> = 부채총계 ÷ 자본총계 × 100. 300%를 넘으면 빨간색으로 표시합니다. 자본총계가 0
            이하이면 &lsquo;자본잠식&rsquo;으로 표시합니다.
          </li>
          <li>적자(음수) 금액은 빨간색으로 표시합니다.</li>
        </ul>
      </Section>

      <Section title="시공이력 (회사 상세)">
        <p>
          회사가 맡았던 공사 목록입니다. 공사명, 용도(주택·오피스·지식산업센터·물류센터·호텔·토목), 발주처 구분, 계약금액,
          공사기간(착공 ~ 준공)과 상태(시공중·준공)를 착공일 최근 순으로 보여줍니다. 시공중인 공사의 끝 날짜는 준공
          예정일입니다. 위쪽 요약에서 전체 건수, 시공중 건수, 계약금액 합계, 용도별 건수를 볼 수 있습니다.
        </p>
        <p>현재 시공이력은 모두 가상의 샘플 공사입니다.</p>
      </Section>

      <Section title="이슈와 인수합병">
        <p>
          <strong>이슈</strong>는 영업정지, 과징금, 중대재해, 기업회생, 워크아웃처럼 사업 참여에 영향을 줄 수 있는
          사건입니다. 이 중 영업정지·기업회생·워크아웃은 빨간색, 나머지는 주황색으로 표시합니다.
        </p>
        <p>
          <strong>인수합병(M&amp;A)</strong>은 회사가 다른 회사를 인수했거나(인수), 다른 회사에 팔렸거나(피인수),
          합쳐진(합병) 경우입니다. 대주주가 바뀌면 신용도와 사업 방향이 달라질 수 있습니다.
        </p>
        <p>현재 이슈·인수합병 내용은 모두 가상의 샘플입니다.</p>
      </Section>

      <Section title="표의 기호">
        <ul className="list-inside list-disc space-y-1">
          <li>
            <span className="text-up">▲3</span> 전년보다 순위가 3계단 올라감 ·{" "}
            <span className="text-down">▼2</span> 2계단 내려감 · <span className="text-gray-400">–</span> 변동 없음
          </li>
          <li>
            등급 옆 <span className="text-green-600">↑</span> 전망 긍정적 · <span className="text-up">↓</span> 전망
            부정적 (안정적은 표시하지 않음)
          </li>
          <li>
            등급 옆 작은 <span className="text-gray-400">ICR</span>·<span className="text-gray-400">CP</span>: 그
            종류의 등급 (표시가 없으면 회사채 등급)
          </li>
          <li>
            <span className="text-gray-400">1년 경과</span>: 최근 평가일로부터 365일이 지남
          </li>
          <li>
            회사명 옆 <span className="text-up">영업정지</span>·<span className="text-amber-700">중대재해</span> 등:
            이슈 · <span className="text-brand">M&amp;A·피인수</span> 등: 인수합병 (마우스를 올리면 내용)
          </li>
          <li>
            <span className="text-gray-400">–</span>: 해당 등급 없음
          </li>
        </ul>
      </Section>
    </div>
  );
}
