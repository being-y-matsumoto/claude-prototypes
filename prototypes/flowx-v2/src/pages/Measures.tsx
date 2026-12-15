import { useState } from 'react';
import { useParams } from 'react-router-dom';
import ProjectFrame from '../components/ProjectFrame';
import { Btn, Card, H2, Note, ProjectChip } from '../components/ui';
import { MEASURE_COMBOS, MEASURE_OPTIONS, MEASURE_PREMISE } from '../data/projects';
import { projectById, yen } from '../lib/calc';
import { useApp } from '../state';

function Arrow({ label, from, to, better }: { label: string; from: string; to: string; better: boolean | null }) {
  return (
    <div className="flex flex-col gap-1 p-4 min-w-0">
      <div className="text-[13px] text-muted">{label}</div>
      <div className="flex items-baseline flex-wrap gap-2">
        <span className="text-[15px] text-muted">{from}</span>
        <span className="text-muted" aria-hidden="true">→</span>
        <span className={`text-[26px] font-bold ${better === null ? '' : better ? 'text-good' : 'text-danger'}`}>{to}</span>
      </div>
    </div>
  );
}

export default function Measures() {
  const { id = 'haisha' } = useParams();
  const { s, d } = useApp();
  const p = projectById(id);
  const [sel, setSel] = useState<Record<string, string[]>>({});
  if (!p) return <div>案件が見つかりません</div>;
  const options = MEASURE_OPTIONS.filter((o) => o.projectId === id);
  const chosen = (sel[id] ?? []).slice().sort();
  const combo = (ids: string[]) => MEASURE_COMBOS.find((c) => c.projectId === id && c.optionIds.join('+') === ids.join('+'));
  const base = combo([]);
  const cur = combo(chosen);
  const toggle = (oid: string) => setSel((x) => {
    const c = x[id] ?? [];
    return { ...x, [id]: c.includes(oid) ? c.filter((v) => v !== oid) : [...c, oid] };
  });
  const decide = () => {
    if (!cur) return;
    d({ type: 'decide', measure: {
      id: 'm-' + id + '-' + chosen.join('+'), month: '2026-12', projectId: id,
      label: chosen.map((c) => options.find((o) => o.id === c)!.label.replace(/（.*）$/, '')).join('＋'),
      optionIds: chosen, delayDays: cur.delayDays, addedCost: cur.addedCost, grossProfit: cur.grossProfit,
    } });
  };

  return (
    <ProjectFrame id={id} tab="measures" title="打ち手の試算">
      {!base ? (
        <Card><div className="text-sm text-muted">この案件は計画どおりに進んでいるため、試算する打ち手はありません。</div></Card>
      ) : (
        <>
          <div className="text-sm text-muted">打ち手を選ぶと、遅れ・追加コスト・粗利の見込みがすぐに変わります（複数選べます）</div>
          <div className="flex flex-col gap-4 wide:grid wide:grid-cols-[minmax(0,1fr)_360px] wide:items-start">
            <div role="group" aria-label="打ち手" className="grid gap-2.5 grid-cols-[repeat(auto-fit,minmax(280px,1fr))]">
              {options.map((o) => {
                const on = chosen.includes(o.id);
                return (
                  <label key={o.id} className={`rounded-xl border p-[18px] flex gap-3 cursor-pointer ${on ? 'border-accent bg-sel' : 'border-line2 bg-surface hover:bg-surface2'}`}>
                    <input type="checkbox" checked={on} onChange={() => toggle(o.id)} className="mt-1 w-[18px] h-[18px] accent-[var(--accent)]" />
                    <span className="flex flex-col gap-2">
                      <span className="text-[15px] font-bold">{o.label}</span>
                      <span className="text-[13px] text-text2 leading-relaxed">{o.detail}</span>
                      {(() => {
                        const single = combo([o.id]);
                        return single && <span className="text-xs text-muted">単独なら：遅れ {single.delayDays}日・追加 {yen(single.addedCost)}・粗利 {yen(single.grossProfit)}</span>;
                      })()}
                    </span>
                  </label>
                );
              })}
            </div>
            <Card pad="p-0" className="flex flex-col overflow-hidden" >
              <div className="px-4 pt-4 text-sm font-bold flex items-center gap-2"><ProjectChip name={p.name} color={p.color} /> 現状 → 実施後</div>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] wide:grid-cols-1 divide-line2">
                <Arrow label="遅れ" from={`${base.delayDays}日`} to={`${cur!.delayDays}日`} better={cur!.delayDays === base.delayDays ? null : cur!.delayDays < base.delayDays} />
                <Arrow label="追加コスト" from={yen(base.addedCost)} to={yen(cur!.addedCost)} better={cur!.addedCost === base.addedCost ? null : cur!.addedCost < base.addedCost} />
                <Arrow label="見込み粗利" from={yen(base.grossProfit)} to={yen(cur!.grossProfit)} better={cur!.grossProfit === base.grossProfit ? null : cur!.grossProfit > base.grossProfit} />
              </div>
              <div className="p-4 pt-2 flex flex-col gap-2">
                <Btn primary disabled={chosen.length === 0} onClick={decide} className="w-full">この打ち手に決める</Btn>
                {chosen.length === 0 && <div className="text-xs text-muted">打ち手を1つ以上選ぶと決められます</div>}
              </div>
            </Card>
          </div>
          <Note>{MEASURE_PREMISE[id]} 決めた打ち手は「12月の打ち手」として登録され、月次評価で答え合わせします。</Note>
        </>
      )}

      <H2>登録済みの12月の打ち手</H2>
      <Card pad="p-0" className="overflow-hidden">
        {s.decided.length === 0 ? (
          <div className="p-5 text-sm text-muted">まだ登録されていません。</div>
        ) : (
          <ul className="list-none m-0 p-0">
            {s.decided.map((m) => {
              const mp = projectById(m.projectId)!;
              return (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-line2 last:border-b-0">
                  <span className="flex flex-wrap items-center gap-3">
                    <ProjectChip name={mp.name} color={mp.color} />
                    <span className="text-sm font-bold">{m.label}</span>
                    <span className="text-[13px] text-muted">遅れ {m.delayDays}日・追加 {yen(m.addedCost)}・粗利 {yen(m.grossProfit)}</span>
                  </span>
                  <Btn onClick={() => d({ type: 'undecide', id: m.id })}>取り消す</Btn>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </ProjectFrame>
  );
}
