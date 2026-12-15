import { useEffect, type ReactNode } from 'react';
import { useApp } from '../state';
import { COST_PER_INQUIRY, PRODUCTS } from '../data/products';
import { RELEASES } from '../data/releases';
import { evmIndex, gapOf, impactOf, kpis, md, mixFor, monthLabel, releaseById, rippleFor, snapshot, yen } from '../lib/calc';

/** 根拠パネルのキー。'kind' か 'kind:id' */
export type EvidenceKey = string;

interface Content { title: string; value: string; formula: string[]; sources: string[]; assumptions: string[] }

function build(key: EvidenceKey, month: ReturnType<typeof useApp>['s']['month']): Content | null {
  const [kind, id] = key.split(':');
  const m = monthLabel(month);
  const mix = mixFor(month);
  const k = kpis(month);
  switch (kind) {
    case 'invest':
      return { title: `${m}の開発投資`, value: `${yen(k.invest)}（うち火消し ${yen(k.fire)}）`,
        formula: [...mix.map((p) => `${p.name}：月の人件費 ${yen(p.monthlyCost)}（${p.people}名）、火消し ${yen(p.fireCost)}（追われる${p.chased}%＋直す${p.fix}%）`), `合計 ${yen(k.invest)}、火消し ${yen(k.fire)}`],
        sources: ['勤怠・工数（月の人件費）', 'Redmine・GitHub のチケットとPRを「稼ぐ・追われる・直す」に自動で分類'],
        assumptions: ['月の人件費は製品Aのみ発表資料から逆算（512万円÷0.8）。製品B・Cは仮値'] };
    case 'earn':
      return { title: '稼ぐ仕事の比率', value: `${Math.round(k.earn)}%`,
        formula: [`(${mix.map((p) => p.earn).join(' ＋ ')}) ÷ 3 ＝ ${k.earn.toFixed(1)}% → ${Math.round(k.earn)}%`, '製品ごとの比率を単純平均（人数の重みは付けない）'],
        sources: ['Redmine・GitHub のチケットとPRの分類（新機能＝稼ぐ、問い合わせ・割り込み＝追われる、不具合修正＝直す）'],
        assumptions: ['分類のルールは仮。実際の導入では各社の運用に合わせて調整する'] };
    case 'delay':
      return { title: 'リリースの遅れの影響', value: yen(k.delayImpact),
        formula: [...RELEASES.filter((r) => snapshot(r.id, month).delayDays > 0).map((r) => {
          const im = impactOf(r, snapshot(r.id, month).delayDays);
          return `${productName(r.productId)} ${r.name}：追加の開発費 ${yen(im.extraDev)}＋売上の後ろ倒し ${yen(im.revenueShift)}`;
        }), `合計 ${yen(k.delayImpact)}（追加の開発費 ${yen(k.extraDev)}＋売上の後ろ倒し ${yen(k.revenueShift)}）`],
        sources: ['Redmine のチケットの完了予定と実績（遅れ日数）', '事業計画の期待売上'],
        assumptions: ['売上の後ろ倒し＝期待売上（月）× 遅れた暦日 ÷ 30', '期待売上は仮値'] };
    case 'ripple': {
      const rows = PRODUCTS.map((p) => ({ p, r: rippleFor(p.id, month) }));
      return { title: '品質の波及コスト（サポート・営業）', value: `月${yen(k.ripple)}`,
        formula: [...rows.map(({ p, r }) => `${p.name}：問い合わせ ${r.inquiries}件 × ${COST_PER_INQUIRY}万円 ＝ ${yen(r.support)}${r.salesCost ? `、営業 ${yen(r.salesCost)}` : ''}`), `合計 月${yen(k.ripple)}`],
        sources: ['サポートの問い合わせ管理（不具合に起因するものだけ数える）', '営業日報（品質の説明・値引きに使った時間）'],
        assumptions: ['1件あたりの対応コスト 1.2万円（平均1.5時間×社内単価）は仮値', 'サポート・営業への波及を直接測った調査はないため、件数×単価で推計（発表資料の「データの空白」）'] };
    }
    case 'fire': {
      const p = mix.find((x) => x.id === id)!;
      return { title: `${p.name}の火消しの金額`, value: `月${yen(p.fireCost)}`,
        formula: [`月の人件費 ${yen(p.monthlyCost)} ×（追われる ${p.chased}%＋直す ${p.fix}%）＝ ${yen(p.fireCost)}`],
        sources: ['勤怠・工数', 'Redmine・GitHub のチケットとPRの分類'],
        assumptions: p.id === 'A' ? ['発表資料の「力の8割が火消し（月512万円）」と一致'] : ['月の人件費は仮値'] };
    }
    case 'rippleP': {
      const p = PRODUCTS.find((x) => x.id === id)!;
      const r = rippleFor(id, month);
      return { title: `${p.name}の品質の波及コスト`, value: `月${yen(r.total)}`,
        formula: [`サポート：問い合わせ ${r.inquiries}件 × ${COST_PER_INQUIRY}万円 ＝ ${yen(r.support)}`, `営業：品質の説明・値引き ${yen(r.salesCost)}`, ...(r.churn ? [`解約：${r.churn}（金額には含めず別に表示）`] : [])],
        sources: ['サポートの問い合わせ管理', '営業日報', '契約管理（解約）'],
        assumptions: ['1件あたりの対応コストと営業のコストは仮値'] };
    }
    case 'dev': case 'shift': case 'date': {
      const r = releaseById(id);
      const days = snapshot(r.id, month).delayDays;
      const im = impactOf(r, days);
      if (kind === 'dev') return { title: `${r.name}：追加の開発費`, value: yen(im.extraDev),
        formula: [`遅れ ${days}営業日 × 1日あたり ${r.costPerDay}万円 ＝ ${yen(Math.round(days * r.costPerDay))}`, ...r.otherExtra.map((x) => `${x.label} ${yen(x.amount)}`), `完成時の見込み ${yen(r.bac + im.extraDev)}（計画 ${yen(r.bac)}）`],
        sources: ['Redmine（遅れ日数）', '勤怠・工数（1日あたりの開発費）'], assumptions: [`1日あたりの開発費：${r.costPerDayNote}`] };
      if (kind === 'shift') return { title: `${r.name}：売上の後ろ倒し`, value: yen(im.revenueShift),
        formula: [`期待売上 月${yen(r.revenuePerMonth)} × 遅れた暦日 ${im.calDays}日 ÷ 30 ＝ ${yen(im.revenueShift)}`],
        sources: ['事業計画の期待売上'], assumptions: [`期待売上：${r.revenueNote}（仮値）`, '売上が失われるのではなく、入るのが遅れる金額'] };
      return { title: `${r.name}：リリース日`, value: `${md(r.planned)} → ${md(im.releaseDate)}`,
        formula: [`計画 ${md(r.planned)} に、遅れ ${days}営業日（土日を除く）を足す`],
        sources: ['Redmine のチケットの残りと、今のペース'], assumptions: ['祝日は考慮していない'] };
    }
    case 'evm': {
      const r = releaseById(id);
      const e = evmIndex(r);
      const nov = r.evm.find((p) => p.month === '11月')!;
      return { title: `${r.name}：進み具合とお金の効率`, value: `進み具合 ${e.spi.toFixed(2)}・お金の効率 ${e.cpi.toFixed(2)}`,
        formula: [`進み具合（SPI）＝ 出来高 ${nov.ev} ÷ 計画 ${nov.pv} ＝ ${e.spi.toFixed(2)}`, `お金の効率（CPI）＝ 出来高 ${nov.ev} ÷ 実コスト ${nov.ac} ＝ ${e.cpi.toFixed(2)}`, `完成時の見込み（EAC）＝ 計画 ${r.bac} ÷ ${e.cpi.toFixed(3)} ＝ ${yen(e.eac)}`],
        sources: ['出来高：Redmine のチケット完了（見積もり工数×単価）', '実コスト：勤怠・工数'], assumptions: ['いずれも11月末の累計'] };
    }
    case 'gap': {
      const g = gapOf(id);
      return { title: `${productName(id)}：つもりと実際のズレ`, value: g.amountPerMonth ? `月${yen(g.amountPerMonth)}` : 'なし',
        formula: g.amountNote ? [g.amountNote] : ['つもり（守る）と実際（守りが中心）が一致'],
        sources: ['選び直しで決めた戦略', '力の使われ方'], assumptions: id === 'C' ? ['製品Cの金額は仮値'] : [] };
    }
  }
  return null;
}
const productName = (id: string) => PRODUCTS.find((p) => p.id === id)!.name;

/** 数字を押すと根拠パネルを開くボタン */
export function Ev({ k, children, className = '' }: { k: EvidenceKey; children: ReactNode; className?: string }) {
  const { d } = useApp();
  return (
    <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); d({ type: 'evidence', key: k }); }}
      className={`bg-transparent border-0 p-0 text-inherit text-left underline decoration-dotted decoration-1 underline-offset-4 decoration-[var(--muted)] hover:decoration-[var(--accent)] ${className}`}
      title="根拠を見る">
      {children}
    </button>
  );
}

export function EvidencePanel() {
  const { s, d } = useApp();
  useEffect(() => {
    const f = (e: KeyboardEvent) => e.key === 'Escape' && d({ type: 'evidence', key: null });
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [d]);
  if (!s.evidence) return null;
  const c = build(s.evidence, s.month);
  if (!c) return null;
  return (
    <div className="fixed inset-0 z-40 bg-black/40" onClick={() => d({ type: 'evidence', key: null })}>
      <aside role="dialog" aria-modal="true" aria-label="数字の根拠" onClick={(e) => e.stopPropagation()}
        className="absolute right-0 top-0 h-full w-full max-w-[460px] bg-surface border-l border-line3 p-6 overflow-y-auto flex flex-col gap-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="text-xs text-muted">数字の根拠</div>
            <h2 className="m-0 text-lg font-bold">{c.title}</h2>
            <div className="text-2xl font-bold text-accent">{c.value}</div>
          </div>
          <button type="button" onClick={() => d({ type: 'evidence', key: null })} className="bg-surface2 border border-line3 rounded-lg px-3 min-h-9 text-sm text-text">閉じる</button>
        </div>
        <section className="flex flex-col gap-2">
          <h3 className="m-0 text-sm font-bold">計算</h3>
          <ul className="m-0 pl-5 text-sm leading-7 text-text2">{c.formula.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="m-0 text-sm font-bold">元のデータ</h3>
          <ul className="m-0 pl-5 text-sm leading-7 text-text2">{c.sources.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
        {c.assumptions.length > 0 && (
          <section className="flex flex-col gap-2 rounded-xl border border-wline p-3.5">
            <h3 className="m-0 text-sm font-bold text-warn">前提・仮値</h3>
            <ul className="m-0 pl-5 text-[13px] leading-6 text-text2">{c.assumptions.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
        )}
        <div className="text-xs text-muted">モックの数字はすべてダミーです。{monthLabel(s.month)}末時点の計算。</div>
      </aside>
    </div>
  );
}
