import { useNavigate } from 'react-router-dom';
import { Badge, Btn, Card, Note, Page, ProductChip, Segmented } from '../components/ui';
import { INTENT_GAPS, PRODUCTS } from '../data/products';
import { mixFor, projectsFor, yen } from '../lib/calc';
import { useApp } from '../state';
import type { Strategy } from '../types';

export default function StrategyPage() {
  const { s, d } = useApp();
  const nav = useNavigate();
  const mix = mixFor('2026-11');
  const ps = projectsFor('2026-11');

  return (
    <Page title="選び直して、来月の方針と次の案件に反映する" sub="経営と開発責任者が、同じ数字で選び直す。入力は、製品ごとに伸ばす・守る・畳むを選ぶだけ">
      <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(300px,1fr))]">
        {PRODUCTS.map((p) => {
          const m = mix.find((x) => x.id === p.id)!;
          const g = INTENT_GAPS.find((x) => x.productId === p.id)!;
          const profit = ps.filter((x) => x.productId === p.id).reduce((n, x) => n + x.forecastGrossProfit, 0);
          const v = s.strategies[p.id];
          return (
            <Card key={p.id} className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <ProductChip id={p.id} name={p.name} />
                <span className="text-xs text-muted">前回：{p.strategy}</span>
              </div>
              <Segmented<Strategy> label={`${p.name}の戦略`} value={v} options={['伸ばす', '守る', '畳む']} onChange={(x) => d({ type: 'strategy', productId: p.id, value: x })} />
              <div className="grid grid-cols-3 gap-px rounded-lg overflow-hidden bg-line2 text-center">
                <div className="bg-surface2 px-2 py-2.5 flex flex-col gap-0.5"><span className="text-xs text-muted">稼ぐ比率</span><span className="font-bold">{m.earn}%</span></div>
                <div className="bg-surface2 px-2 py-2.5 flex flex-col gap-0.5"><span className="text-xs text-muted">判定</span><span><Badge>{g.verdict}</Badge></span></div>
                <div className="bg-surface2 px-2 py-2.5 flex flex-col gap-0.5"><span className="text-xs text-muted">月の金額</span><span className="font-bold">{g.amountPerMonth ? yen(g.amountPerMonth) : '—'}</span></div>
              </div>
              <div className="text-[13px] text-text2">{g.summary}。進行中の案件の見込み粗利 {yen(profit)}</div>
              <label className="flex flex-col gap-1.5 text-xs text-muted">
                来月の方針（いま動いている開発の進め方）
                <textarea value={s.nextNotes[p.id]} rows={2} onChange={(e) => d({ type: 'nextNote', productId: p.id, value: e.target.value })}
                  className="bg-surface2 border border-line3 rounded-lg p-2.5 text-sm text-text resize-y font-[inherit]" />
              </label>
              {v === '畳む' && <div className="rounded-lg border border-dline px-3 py-2 text-[13px] text-danger">この製品の新しい案件は計画に入りません</div>}
            </Card>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Note>反映すると、① 来月の方針がホームに出て、② これから始める案件（着手前の案件分析）に製品の戦略が付きます。「畳む」を選んだ製品の新しい案件は「受けない候補」になります。</Note>
        <Btn primary onClick={() => { d({ type: 'applyStrategies' }); nav('/plan/projects'); }}>来月の方針と次の案件に反映する</Btn>
      </div>
    </Page>
  );
}
