import { useNavigate } from 'react-router-dom';
import { Badge, Btn, Card, H2, Note, ProductChip, Segmented } from '../components/ui';
import { PRODUCTS, STRATEGY_HINT } from '../data/products';
import { CANDIDATES, GOOD_PAIRS, NEXT_RELEASE, TALENTS } from '../data/plan';
import { gapOf, mixFor, rippleFor, yen } from '../lib/calc';
import { useApp } from '../state';
import type { Product, Strategy } from '../types';

/** 選んだ結果を、押す前に見せる */
function Preview({ p, v }: { p: Product; v: Strategy }) {
  const m = mixFor('2026-11').find((x) => x.id === p.id)!;
  const rp = rippleFor(p.id, '2026-11');
  const items: [string, string][] =
    v === '伸ばす' ? [['新機能に回す力', `今は月${yen(m.earnCost)}（稼ぐ ${m.earn}%）`], ['先に解くこと', m.chased + m.fix >= 60 ? `火消し 月${yen(m.fireCost)} を減らさないと伸ばせない` : 'レビューなどの詰まりを解く'], ['次のリリース', '作る']]
    : v === '守る' ? [['新機能', '作らない（保守と法改正だけ）'], ['目安の人数', `${Math.max(2, Math.round(p.people * 0.6))}名（今は${p.people}名）`], ['空く人', `${p.people - Math.max(2, Math.round(p.people * 0.6))}名 → ほかの製品へ`]]
    : [['空く人とお金', `${p.people}名・月${yen(p.monthlyCost)} → ほかの製品へ（段階的に）`], ['止まる新規の売上', `月${yen(p.newRevenue)}`], ['保守を続けるお客様', `${p.customers}社（サポート終了は1年後を想定）`], ['波及コスト', `月${yen(rp.total)} は保守が続く間残る`]];
  return (
    <div className={`rounded-lg px-3.5 py-3 flex flex-col gap-1.5 text-[13px] ${v === '終わらせる' ? 'border border-dline' : 'bg-surface2'}`}>
      <div className="text-xs text-muted">選ぶとどうなるか</div>
      {items.map(([k, val]) => <div key={k} className="grid grid-cols-[120px_minmax(0,1fr)] gap-2"><span className="text-muted">{k}</span><span className="text-text2">{val}</span></div>)}
    </div>
  );
}

export default function Plan() {
  const { s, d } = useApp();
  const nav = useNavigate();
  const stopC = s.strategies[NEXT_RELEASE.productId] === '終わらせる';
  const cands = [...CANDIDATES].sort((a, b) => b.matchScore - a.matchScore);
  const talent = (id: string) => TALENTS.find((t) => t.id === id)!;
  // 選んだ人を必要スキルに順に割り当てる（1人は1つの枠）
  const filled: Record<string, number> = {};
  const slot: Record<string, string | null> = {};
  for (const c of cands.filter((c) => s.teamSel.includes(c.talentId))) {
    const t = talent(c.talentId);
    const cat = t.topSkills.find((k) => (filled[k] ?? 0) < (NEXT_RELEASE.needs.find((n) => n.category === k)?.required ?? 0)) ?? null;
    if (cat) filled[cat] = (filled[cat] ?? 0) + 1;
    slot[c.talentId] = cat;
  }
  const pairs = GOOD_PAIRS.filter((g) => s.teamSel.includes(g.a) && s.teamSel.includes(g.b));

  return (
    <div className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <h1 className="m-0 text-2xl font-bold">選び直しと次のリリース</h1>
        <div className="text-sm text-muted">経営と開発責任者が、同じ数字で製品ごとの方針を選び直し、次のリリースの体制を決める</div>
      </div>

      <div className="flex flex-col gap-[22px] wide:grid wide:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] wide:items-start">
        <section className="flex flex-col gap-3" aria-label="製品ごとの方針">
          <H2>① 製品ごとの方針（来月から）</H2>
          <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(270px,1fr))]">
            {PRODUCTS.map((p) => {
              const m = mixFor('2026-11').find((x) => x.id === p.id)!;
              const g = gapOf(p.id);
              const v = s.strategies[p.id];
              return (
                <Card key={p.id} className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex flex-col gap-0.5"><ProductChip id={p.id} name={p.name} /><span className="text-xs text-muted">{p.desc}</span></span>
                    <span className="text-xs text-muted whitespace-nowrap">前回：{p.strategy}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs text-muted">
                    <span>稼ぐ <b className="text-text">{m.earn}%</b></span>・<span>判定 <Badge>{g.verdict}</Badge></span>・<span>火消し <b className="text-text">{yen(m.fireCost)}</b></span>
                  </div>
                  <div className="text-xs text-text2">この製品を、来月から…</div>
                  <Segmented<Strategy> label={`${p.name}の方針`} value={v} options={['伸ばす', '守る', '終わらせる']} hints={STRATEGY_HINT} onChange={(x) => d({ type: 'strategy', productId: p.id, value: x })} />
                  <Preview p={p} v={v} />
                  <label className="flex flex-col gap-1.5 text-xs text-muted">
                    来月の方針（いま動いている開発の進め方）
                    <textarea value={s.notes[p.id]} rows={2} onChange={(e) => d({ type: 'note', productId: p.id, value: e.target.value })}
                      className="bg-surface2 border border-line3 rounded-lg p-2.5 text-sm text-text resize-y font-[inherit]" />
                  </label>
                </Card>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Note>反映すると、ホームに「来月からの方針」が出て、次のリリースの計画にも効きます。</Note>
            <Btn primary onClick={() => { d({ type: 'apply' }); nav('/'); }}>来月の方針と次のリリースに反映する</Btn>
          </div>
        </section>

        <section className="flex flex-col gap-3" aria-label="次のリリースの体制">
          <H2>② 次のリリースの体制</H2>
          <Card className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-[15px] font-bold">{NEXT_RELEASE.name}</span>
              <span className="text-xs text-muted">規模 {NEXT_RELEASE.size}人月（仮値）</span>
            </div>
            {stopC ? (
              <div className="rounded-lg border border-dline px-3.5 py-3 text-[13px] text-danger">製品Cを「終わらせる」にしているため、このリリースは作りません。空く人はほかの製品へ回します。</div>
            ) : (
              <>
                <div className="rounded-lg bg-surface2 px-3.5 py-3 flex flex-col gap-1 text-[13px]">
                  <span className="text-xs text-muted">似ているリリースの学び</span>
                  <ul className="m-0 pl-5 leading-6 text-text2">{NEXT_RELEASE.learnings.map((l) => <li key={l}>{l}</li>)}</ul>
                </div>
                <div className="flex flex-col gap-1.5">
                  {NEXT_RELEASE.needs.map((n) => {
                    const got = filled[n.category] ?? 0;
                    const ok = got >= n.required;
                    return (
                      <div key={n.category} className="grid grid-cols-[110px_minmax(0,1fr)_44px] gap-2 items-center text-[13px]">
                        <span>{n.category}</span>
                        <span className="h-1.5 rounded bg-track overflow-hidden"><span className={`block h-full ${ok ? 'bg-good' : 'bg-warn'}`} style={{ width: Math.min(100, (got / n.required) * 100) + '%' }} /></span>
                        <span className={`text-right font-bold ${ok ? 'text-good' : 'text-danger'}`}>{got}/{n.required}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex flex-col gap-2">
                  {cands.map((c) => {
                    const t = talent(c.talentId);
                    const on = s.teamSel.includes(c.talentId);
                    return (
                      <label key={c.talentId} className={`rounded-xl border px-3.5 py-3 flex gap-3 ${s.teamConfirmed ? '' : 'cursor-pointer'} ${on ? 'border-accent bg-sel' : 'border-line2 hover:bg-surface2'}`}>
                        <input type="checkbox" checked={on} disabled={s.teamConfirmed} onChange={() => d({ type: 'toggleTalent', id: c.talentId })} className="mt-1 w-[18px] h-[18px] accent-[var(--accent)]" />
                        <span className="flex-1 flex flex-col gap-1 min-w-0">
                          <span className="flex items-baseline justify-between gap-2">
                            <span className="font-bold text-sm">{t.name}<span className="text-xs text-muted font-normal">　{t.dept}・{t.role}・稼働可能 {t.availabilityPct}%</span></span>
                            <span className="text-lg font-bold">{c.matchScore}</span>
                          </span>
                          <span className="text-xs text-good">＋ {c.strengths[0]}</span>
                          <span className="text-xs text-warn">！ {c.concerns[0]}</span>
                          {on && slot[c.talentId] && <span className="text-xs text-accent">→ {slot[c.talentId]} の枠に入る</span>}
                        </span>
                      </label>
                    );
                  })}
                </div>
                {pairs.map((g) => <div key={g.a + g.b} className="rounded-lg border border-wline px-3 py-2 text-xs"><Badge tone="warn">検討中</Badge> ★ {talent(g.a).name} × {talent(g.b).name}：{g.note}</div>)}
                <Btn primary disabled={s.teamSel.length === 0 || s.teamConfirmed} onClick={() => d({ type: 'confirmTeam' })}>{s.teamConfirmed ? 'メンバーは確定済み' : '選んだ人をメンバーに決める'}</Btn>
                <Note>マッチ度＝スキル・適性・技術・稼働可能率から算出（重みは仮）。1人は1つのスキル枠に数えます。</Note>
              </>
            )}
          </Card>
        </section>
      </div>
    </div>
  );
}
