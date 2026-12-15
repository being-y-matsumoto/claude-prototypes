import { Link } from 'react-router-dom';
import { TeamHero } from '../components/ThemeHero';
import { Badge, Btn, Card, H2, Note, ProductChip } from '../components/ui';
import { GOOD_PAIRS, MATCH, PEOPLE, SKILLS, type Skill } from '../data/plan';
import { RELEASES } from '../data/releases';
import { productById } from '../lib/calc';
import { assign, availability, needs, singleHolders, supply } from '../lib/estimate';
import { useApp } from '../state';

const cellBg = ['transparent', 'color-mix(in srgb, var(--accent) 18%, transparent)', 'color-mix(in srgb, var(--accent) 45%, transparent)', 'var(--accent)'];

export default function Team() {
  const { s, d } = useApp();
  const proj = s.planned ?? s.np;
  const nd = needs(proj);
  const need = (k: Skill) => nd.find((n) => n.category === k)?.required ?? 0;
  const sup = supply(s.strategies);
  // 1人しかいないスキルのうち、今回必要なもの・その人の稼働可能が低いものだけ出す
  const singles = singleHolders().filter((x) => need(x.s) > 0 || availability(x.holders[0], s.strategies) < 30);
  const { filled, slot } = assign(s.teamSel, nd);
  const freed = PEOPLE.filter((p) => s.strategies[p.productId] === '終わらせる');
  const ranked = [...PEOPLE].sort((a, b) => MATCH[b.id].score - MATCH[a.id].score);
  const pairs = GOOD_PAIRS.filter((g) => s.teamSel.includes(g.a) && s.teamSel.includes(g.b));
  const impacts = s.teamSel.map((id) => PEOPLE.find((p) => p.id === id)!).filter((p) => p.productId !== proj.productId || RELEASES.some((r) => r.productId === p.productId))
    .map((p) => {
      const r = RELEASES.find((x) => x.productId === p.productId);
      return r ? `${p.name}：${productById(p.productId).name} ${r.name} と兼務になる（稼働可能 ${availability(p, s.strategies)}%）` : `${p.name}：${productById(p.productId).name}の保守から移る`;
    });
  const allFilled = nd.every((n) => (filled[n.category] ?? 0) >= n.required);

  return (
    <div className="flex flex-col gap-[22px]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="fx-h1 m-0 text-2xl font-bold">体制とスキルマップ</h1>
          <div className="text-sm text-muted">誰が何をできて、どこが足りないか。人を選ぶと、表の穴が埋まっていく</div>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <ProductChip id={proj.productId} name={productById(proj.productId).name} /><b>{proj.name}</b>
          {!s.planned && <span className="text-xs text-warn">（未登録。<Link to="/plan/new" className="text-accent">新しいプロジェクトの計画</Link>で登録すると、その内容で表示）</span>}
        </div>
      </div>

      <TeamHero />

      {freed.length > 0 && (
        <div className="rounded-xl border border-gline bg-surface px-4 py-3 text-[13px]">
          選び直しで「終わらせる」にした製品の人（{freed.map((p) => p.name).join('、')}）は、稼働可能が上がり「出せる人」に加わっています。
        </div>
      )}

      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-[minmax(0,1fr)_380px] wide:items-start">
        <Card pad="p-0" className="overflow-hidden">
          <div className="px-5 pt-5 pb-2 flex flex-col gap-1">
            <H2 right={<span className="flex items-center gap-2 text-xs text-muted">できる度合い {[1, 2, 3].map((n) => <span key={n} className="inline-flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-sm border border-line3" style={{ background: cellBg[n] }} />{n}</span>)}</span>}>スキルマップ（代表8名）</H2>
          </div>
          <div className="overflow-x-auto">
            <table className="tbl" aria-label="スキルマップ">
              <thead>
                <tr>
                  <th className="sticky left-0 bg-surface z-10">人</th>
                  {SKILLS.map((k) => <th key={k} className={`text-center !px-2 ${need(k) ? 'text-text' : ''}`}><span className="[writing-mode:vertical-rl] inline-block min-h-[84px]">{k}</span></th>)}
                </tr>
                <tr>
                  <td className="sticky left-0 bg-surface z-10 text-xs text-muted">必要（今回）</td>
                  {SKILLS.map((k) => <td key={k} className="text-center !px-2 font-bold">{need(k) || ''}</td>)}
                </tr>
                <tr>
                  <td className="sticky left-0 bg-surface z-10 text-xs text-muted">出せる人</td>
                  {SKILLS.map((k) => {
                    const short = need(k) > sup[k];
                    return <td key={k} className={`text-center !px-2 font-bold ${short ? 'text-danger bg-[color-mix(in_srgb,var(--danger)_14%,transparent)]' : need(k) ? 'text-good' : 'text-muted'}`}>{sup[k]}</td>;
                  })}
                </tr>
                <tr>
                  <td className="sticky left-0 bg-surface z-10 text-xs text-muted">埋まった枠</td>
                  {SKILLS.map((k) => <td key={k} className={`text-center !px-2 font-bold ${need(k) && (filled[k] ?? 0) >= need(k) ? 'text-good' : 'text-muted'}`}>{need(k) ? `${filled[k] ?? 0}/${need(k)}` : ''}</td>)}
                </tr>
              </thead>
              <tbody>
                {PEOPLE.map((p) => {
                  const on = s.teamSel.includes(p.id);
                  const av = availability(p, s.strategies);
                  return (
                    <tr key={p.id} className={on ? 'bg-sel' : ''}>
                      <td className={`sticky left-0 z-10 ${on ? 'bg-sel' : 'bg-surface'}`}>
                        <span className="flex flex-col gap-0.5 min-w-[150px]">
                          <span className="font-bold text-sm">{p.name}{on && <span className="text-accent text-xs">　選択中</span>}</span>
                          <span className="flex items-center gap-1.5 text-xs text-muted"><ProductChip id={p.productId} name={productById(p.productId).name} />稼働可能 <b className={av < 30 ? 'text-danger' : 'text-text'}>{av}%</b></span>
                        </span>
                      </td>
                      {SKILLS.map((k) => {
                        const lv = p.levels[k];
                        const isSlot = on && slot[p.id] === k;
                        return (
                          <td key={k} className="!px-1.5 text-center">
                            <span className={`inline-flex items-center justify-center w-8 h-8 rounded-md text-xs font-bold ${isSlot ? 'ring-2 ring-[var(--good)]' : ''} ${need(k) ? '' : 'opacity-50'}`}
                              style={{ background: cellBg[lv], color: lv === 3 ? 'var(--on-accent)' : 'var(--text2)' }} title={`${p.name}：${k} ${lv}`}>{lv || ''}</span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-4 flex flex-col gap-2">
            {singles.map((x) => (
              <div key={x.s} className="rounded-lg border border-wline px-3 py-2 text-[13px]">⚠ <b>{x.s}</b>ができる人（レベル2以上）は <b>{x.holders[0].name}</b> だけ（稼働可能 {availability(x.holders[0], s.strategies)}%）。抜けると止まる</div>
            ))}
            <Note>出せる人＝レベル2以上で、稼働可能30%以上。レベルはヒアリングシート（自己申告）と、過去のプロジェクトの実績（担当したチケット）から。薄い列は今回は必要ないスキル。緑の枠はその人が入る枠。</Note>
          </div>
        </Card>

        <div className="flex flex-col gap-4 wide:sticky wide:top-4">
          <Card className="flex flex-col gap-3">
            <H2 right={<span className="text-xs text-muted">選択中 {s.teamSel.length}名</span>}>候補者（マッチ度順）</H2>
            <div className="flex flex-col gap-2 max-h-[560px] overflow-y-auto pr-1">
              {ranked.map((p) => {
                const m = MATCH[p.id];
                const on = s.teamSel.includes(p.id);
                return (
                  <label key={p.id} className={`rounded-xl border px-3.5 py-3 flex gap-3 ${s.teamConfirmed ? '' : 'cursor-pointer'} ${on ? 'border-accent bg-sel' : 'border-line2 hover:bg-surface2'}`}>
                    <input type="checkbox" checked={on} disabled={s.teamConfirmed} onChange={() => d({ type: 'toggleTalent', id: p.id })} className="mt-1 w-[18px] h-[18px] accent-[var(--accent)]" />
                    <span className="flex-1 flex flex-col gap-1 min-w-0">
                      <span className="flex items-baseline justify-between gap-2"><span className="font-bold text-sm">{p.name}<span className="text-xs text-muted font-normal">　{p.role}・{productById(p.productId).name}</span></span><span className="text-lg font-bold">{m.score}</span></span>
                      <span className="text-xs text-good">＋ {m.strength}</span>
                      <span className="text-xs text-warn">！ {m.concern}</span>
                      {on && <span className="text-xs text-accent">{slot[p.id] ? `→ ${slot[p.id]} の枠に入る` : '→ 今回の必要スキルの枠には入らない'}</span>}
                    </span>
                  </label>
                );
              })}
            </div>
            {pairs.map((g) => <div key={g.a} className="rounded-lg border border-wline px-3 py-2 text-xs"><Badge tone="warn">検討中</Badge> ★ {PEOPLE.find((p) => p.id === g.a)!.name} × {PEOPLE.find((p) => p.id === g.b)!.name}：{g.note}</div>)}
          </Card>
          <Card className="flex flex-col gap-2.5">
            <H2>決めると、ほかに起きること</H2>
            {impacts.length === 0 ? <div className="text-[13px] text-muted">人を選ぶと、兼務や移動の影響がここに出ます。</div> : (
              <ul className="m-0 pl-5 text-[13px] leading-6 text-text2">{impacts.map((x) => <li key={x}>{x}</li>)}</ul>
            )}
            {!allFilled && s.teamSel.length > 0 && <div className="text-xs text-warn">まだ埋まっていない枠があります（スキルマップの「埋まった枠」）</div>}
            <Btn primary disabled={s.teamSel.length === 0 || s.teamConfirmed} onClick={() => d({ type: 'confirmTeam' })}>{s.teamConfirmed ? 'メンバーは確定済み' : '選んだ人をメンバーに決める'}</Btn>
            <Note>マッチ度＝スキル・適性・技術・稼働可能率から算出（重みは仮）。1人は1つの枠に数えます。</Note>
          </Card>
        </div>
      </div>
    </div>
  );
}
