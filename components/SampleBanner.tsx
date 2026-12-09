// 샘플 데이터 안내 띠: 항상 표시하며 닫기 버튼이 없습니다. (지우거나 숨기지 않습니다)
export default function SampleBanner() {
  return (
    <div className="border-b border-yellow-300 bg-yellow-100" role="note">
      <p className="mx-auto max-w-7xl px-4 py-2 text-sm text-yellow-900">
        샘플 데이터입니다. 실제 시공능력평가·신용등급·재무제표·시공이력·이슈·인수합병 정보가 아닙니다.
      </p>
    </div>
  );
}
