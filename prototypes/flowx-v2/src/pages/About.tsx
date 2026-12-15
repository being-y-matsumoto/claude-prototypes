import { Card, H2, Note } from '../components/ui';

const FLOW = [
  { h: '集める', items: ['Redmine（チケット・予定と実績）', 'GitHub（PR・レビュー）', 'Slack（仕様の確認のやりとり）', 'サポートの問い合わせ管理', '勤怠・工数、事業計画の期待売上'], note: '現場が新しく入力するものはない' },
  { h: '分ける', items: ['作業を「稼ぐ・追われる・直す」に分類', '遅れを原因ごとに分解（確認待ち・手戻り・集中・レビュー待ち）', '問い合わせのうち不具合に起因するものを抽出'], note: '分類のルールは各社に合わせて調整' },
  { h: 'お金に直す', items: ['火消しの金額＝人件費×（追われる＋直す）', '追加の開発費＝遅れ日数×1日あたりの開発費', '売上の後ろ倒し＝期待売上×遅れた暦日÷30', '品質の波及＝問い合わせ件数×対応コスト＋営業のコスト'], note: '計算式は画面の数字を押すと見られる' },
  { h: '判断する', items: ['打ち手を試算して決める', '翌月に答え合わせ（出荷とお金で）', '大きなズレだけ社長に相談', '製品ごとに方針を選び直し、次のリリースへ'], note: '計画 → 実行 → 評価 のサイクル' },
];

const TERMS: [string, string][] = [
  ['稼ぐ', '新機能の開発。売上を増やす仕事'],
  ['追われる', '問い合わせ・割り込み・調査。計画外に入ってくる仕事'],
  ['直す', '不具合の修正'],
  ['火消し', '追われる＋直す。この金額が大きいほど、新機能に力が回らない'],
  ['売上の後ろ倒し', 'リリースが遅れて、期待した売上が入るのが遅れる金額（失われるわけではない）'],
  ['品質の波及コスト', '不具合が、開発の外（サポート・営業）で生んでいるコスト'],
  ['進み具合（SPI）', '予定していた仕事のうち、実際に終わった割合。1.0 未満なら遅れ'],
  ['お金の効率（CPI）', '使ったお金に対して、どれだけ仕事が進んだか。1.0 未満なら予算超過のペース'],
  ['伸ばす・守る・終わらせる', '製品ごとの方針。伸ばす＝新機能に人を増やす、守る＝今のお客様を保守で支える、終わらせる＝新規販売をやめ人をほかの製品へ'],
];

export default function About() {
  return (
    <div className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <h1 className="m-0 text-2xl font-bold">FLOWXのしくみ</h1>
        <div className="text-sm text-muted">開発の状態を「お金と納期」に翻訳して、経営と開発が同じ数字で判断する</div>
      </div>
      <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
        {FLOW.map((f, i) => (
          <Card key={f.h} className="flex flex-col gap-2.5 relative">
            <div className="flex items-center gap-2"><span className="w-7 h-7 rounded-full bg-accent text-on-accent text-sm font-bold flex items-center justify-center">{i + 1}</span><span className="text-[15px] font-bold">{f.h}</span></div>
            <ul className="m-0 pl-5 text-[13px] leading-6 text-text2">{f.items.map((x) => <li key={x}>{x}</li>)}</ul>
            <div className="text-xs text-muted mt-auto">{f.note}</div>
          </Card>
        ))}
      </div>
      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-2 wide:items-start">
        <Card className="flex flex-col gap-3">
          <H2>用語</H2>
          <dl className="m-0 grid grid-cols-[150px_minmax(0,1fr)] gap-x-4 gap-y-2.5 text-[13px]">
            {TERMS.map(([t, d]) => <div key={t} className="contents"><dt className="font-bold">{t}</dt><dd className="m-0 text-text2">{d}</dd></div>)}
          </dl>
        </Card>
        <Card className="flex flex-col gap-3">
          <H2>誰が、いつ見るか</H2>
          <ul className="m-0 pl-5 text-[13px] leading-7 text-text2">
            <li><b className="text-text">開発責任者</b>：毎週ホームとリリースを見て、打ち手を試算して決める</li>
            <li><b className="text-text">開発責任者＋経営者</b>：月に1回、月次評価で答え合わせをして、製品ごとの方針を選び直す</li>
            <li><b className="text-text">経営者</b>：大きなズレ（目安 月200万円以上）だけ、根拠付きで相談を受ける</li>
          </ul>
          <H2>このモックについて</H2>
          <ul className="m-0 pl-5 text-[13px] leading-7 text-text2">
            <li>会社・製品・人物・数字はすべて架空のダミー</li>
            <li>製品の力の使われ方、待ち日数、改善施策は発表資料の数字。それ以外は仮値</li>
            <li>データの自動集計は未実装（画面上の表現のみ）</li>
          </ul>
        </Card>
      </div>
      <Note>品質の波及コスト（サポート・営業）は、直接測った信頼できる調査がない領域。FLOWXが件数×単価で推計し、測れるようにすることを目指す。</Note>
    </div>
  );
}
