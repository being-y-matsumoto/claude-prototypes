import { Link } from 'react-router-dom';
import { TeamHero } from '../components/ThemeHero';
import { Badge, Btn, Card, H2, Note, ProductChip } from '../components/ui';
import { MATCH, OUTSOURCE, PAIR_RECORDS, PEOPLE, SKILLS, typeHint, type Skill } from '../data/plan';
import { RELEASES } from '../data/releases';
import { productById } from '../lib/calc';
import { availability, estimate, needs, outsourceBands, singleHolders, supply, teamFill } from '../lib/estimate';
import { useApp } from '../state';
import TeamPower from '../components/TeamPower';
import { teamPower } from '../lib/teamPower';

const cellBg = ['transparent', 'color-mix(in srgb, var(--accent) 18%, transparent)', 'color-mix(in srgb, var(--accent) 45%, transparent)', 'var(--accent)'];

export default function Team() {
  const { s, d } = useApp();
  const proj = s.planned ?? s.np;
  const nd = needs(proj);
  const need = (k: Skill) => nd.find((n) => n.category === k)?.required ?? 0;
  const sup = supply(s.strategies);
  // 1人しかいないスキルのうち、今回必要なもの・その人の稼働可能が低いものだけ出す
  const singles = singleHolders().filter((x) => need(x.s) > 0 || availability(x.holders[0], s.strategies) < 30);
  const { filled, slot, outSlots, unused } = teamFill(s.teamSel, s.teamOut, nd);
  const freed = PEOPLE.filter((p) => s.strategies[p.productId] === '終わらせる');
  const ranked = [...PEOPLE].sort((a, b) => MATCH[b.id].score - MATCH[a.id].score);
  const impacts = s.teamSel.map((id) => PEOPLE.find((p) => p.id === id)!).filter((p) => p.productId !== proj.productId || RELEASES.some((r) => r.productId === p.productId))
    .map((p) => {
      const r = RELEASES.find((x) => x.productId === p.productId);
      return r ? `${p.name}：${productById(p.productId).name} ${r.name} と兼務になる（稼働可能 ${availability(p, s.strategies)}%）` : `${p.name}：${productById(p.productId).name}の保守から移る`;
    });
  const allFilled = nd.every((n) => (filled[n.category] ?? 0) >= n.required);

  // 相性：選んだ人どうしの組み合わせ
  const chosen = PEOPLE.filter((p) => s.teamSel.includes(p.id));
  const pairList = chosen.flatMap((a, i) => chosen.slice(i + 1).map((b) => {
    const rec = PAIR_RECORDS.find((r) => (r.a === a.id && r.b === b.id) || (r.a === b.id && r.b === a.id));
    return { a, b, rec, hint: typeHint(a.type, b.type) };
  }));
  const pairDays = pairList.reduce((n, x) => n + (x.rec?.days ?? 0), 0);
  const noRecord = pairList.filter((x) => !x.rec).length;

  // 外注：管理できる人数と、過去の外注の割合ごとの遅れ
  const internal = chosen.length;
  const out = s.teamOut;
  const capacity = internal * OUTSOURCE.perInternal;
  const over = out > capacity;
  const pct = internal + out > 0 ? Math.round((out / (internal + out)) * 100) : 0;
  const bands = outsourceBands();
  const band = bands.find((b) => pct >= b.min && pct <= b.max) ?? bands[0];
  const outDays = out > 0 ? Math.max(0, Math.round(band.avg - bands[0].avg)) : 0;
  const est = estimate(proj);
  const riskDays = pairDays + outDays;
  const riskMoney = Math.round(riskDays * est.costPerDay);
  const power = teamPower(s.teamSel, out, proj, nd, s.strategies);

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

        <div className="flex flex-col gap-4">
          <TeamPower p={power} />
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
          </Card>
          <Card className="flex flex-col gap-2.5">
            <H2>決めると、ほかに起きること</H2>
            {impacts.length === 0 ? <div className="text-[13px] text-muted">人を選ぶと、兼務や移動の影響がここに出ます。</div> : (
              <ul className="m-0 pl-5 text-[13px] leading-6 text-text2">{impacts.map((x) => <li key={x}>{x}</li>)}</ul>
            )}
            {(internal > 1 || out > 0) && (
              <div className={`rounded-lg border px-3 py-2.5 text-[13px] flex flex-col gap-1 ${riskDays > 0 || over ? 'border-dline' : 'border-gline'}`}>
                <div className="font-bold">体制による見込みの遅れ <span className={riskDays > 0 ? 'text-danger' : riskDays < 0 ? 'text-good' : ''}>{riskDays > 0 ? '+' : ''}{riskDays}日</span></div>
                <div className="text-xs text-muted">相性 {pairDays > 0 ? '+' : ''}{pairDays}日・外注の割合 +{outDays}日。追加の開発費 {riskMoney >= 0 ? '約' : '約−'}{Math.abs(riskMoney)}万円（1日 {est.costPerDay}万円）</div>
                {out > 0 && <div className="text-xs text-muted">外注費 月{out * OUTSOURCE.monthlyCost}万円（{out}名×{OUTSOURCE.monthlyCost}万円）</div>}
                {over && <div className="text-xs text-danger font-bold">外注が、社内で管理できる人数（{capacity}名）を超えています</div>}
              </div>
            )}
            {!allFilled && (s.teamSel.length > 0 || out > 0) && <div className="text-xs text-warn">まだ埋まっていない枠があります（スキルマップの「埋まった枠」）</div>}
            <Btn primary disabled={(s.teamSel.length === 0 && out === 0) || s.teamConfirmed} onClick={() => d({ type: 'confirmTeam' })}>{s.teamConfirmed ? 'メンバーは確定済み' : '選んだ人をメンバーに決める'}</Btn>
            <Note>マッチ度＝スキル・適性・技術・稼働可能率から算出（重みは仮）。1人は1つの枠に数えます。</Note>
          </Card>
        </div>
      </div>

      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-2 wide:items-start">
        <Card className="flex flex-col gap-3" >
          <H2 right={<span className="text-xs text-muted">選んだ人どうし {pairList.length}組</span>}>メンバーの相性</H2>
          {internal < 2 ? <div className="text-[13px] text-muted">候補者を2人以上選ぶと、組み合わせごとの相性が出ます。</div> : (
            <div className="flex flex-col gap-2">
              {pairList.filter((x) => x.rec || x.hint).map((x) => (
                <div key={x.a.id + x.b.id} className={`rounded-lg border px-3.5 py-2.5 flex flex-col gap-1 ${x.rec?.verdict === '注意' ? 'border-dline' : x.rec ? 'border-gline' : 'border-line3'}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold">{x.a.name} × {x.b.name}</span>
                    {x.rec ? <span className="flex items-center gap-2"><Badge tone={x.rec.verdict === '良い' ? 'good' : 'danger'}>{x.rec.verdict === '良い' ? '◎ 良い' : '△ 注意'}</Badge><span className={`text-xs font-bold ${x.rec.days > 0 ? 'text-danger' : 'text-good'}`}>遅れ {x.rec.days > 0 ? '+' : ''}{x.rec.days}日</span></span> : <Badge tone="muted">実績なし</Badge>}
                  </div>
                  {x.rec && <div className="text-[13px] text-text2">実績：{x.rec.project}で、{x.rec.evidence}</div>}
                  {x.hint && <div className="text-xs text-muted">参考（タイプ診断 {x.a.type}×{x.b.type}）：{x.hint}</div>}
                </div>
              ))}
              {noRecord > 0 && <div className="text-xs text-muted">一緒にやった実績のない組み合わせが {noRecord}組 あります（見込みには入れていません）。</div>}
            </div>
          )}
          <Note>相性は、一緒にやったプロジェクトの記録（仕様確認の回答の速さ、レビューの差し戻し、待ち日数）から出す。タイプ診断は参考で、見込みの計算には使わない。個人の評価ではなく、組み合わせの傾向として見る。</Note>
        </Card>

        <Card className="flex flex-col gap-3">
          <H2 right={
            <span className="flex items-center gap-2">
              <Btn onClick={() => d({ type: 'outsource', delta: -1 })} disabled={out === 0 || s.teamConfirmed}>−</Btn>
              <span className="text-sm font-bold min-w-[64px] text-center">外注 {out}名</span>
              <Btn onClick={() => d({ type: 'outsource', delta: 1 })} disabled={s.teamConfirmed}>＋</Btn>
            </span>}>外注と管理の負荷</H2>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between text-[13px]"><span className="text-text2">管理できる人数</span><span><b className={over ? 'text-danger' : ''}>外注 {out}名</b> ／ 上限 {capacity}名（社内 {internal}名 × {OUTSOURCE.perInternal}名）</span></div>
            <div className="h-3 rounded bg-track overflow-hidden flex">
              <div style={{ width: `${capacity ? Math.min(100, (out / capacity) * 100) : out ? 100 : 0}%`, background: over ? 'var(--danger)' : out / Math.max(1, capacity) >= 0.75 ? 'var(--warn)' : 'var(--good)' }} />
            </div>
            {over && <div className="text-xs text-danger">社内の人が管理しきれない人数です。社内の人を足すか、外注を減らす</div>}
            {out > 0 && <div className="text-xs text-muted">外注が入る枠：{outSlots.length ? outSlots.join('、') : 'なし'}{unused > 0 ? `（${unused}名は空いている枠がない）` : ''}</div>}
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="text-[13px] text-text2">体制のうち外注の割合 <b className={pct > 40 ? 'text-danger' : pct > 20 ? 'text-warn' : ''}>{pct}%</b>。過去のプロジェクトでは、外注が多いほど遅れが大きい</div>
            <div className="overflow-x-auto">
              <table className="tbl">
                <thead><tr><th>外注の割合</th><th>過去の平均の遅れ</th><th>過去のプロジェクト</th></tr></thead>
                <tbody>
                  {bands.map((b) => (
                    <tr key={b.label} className={b === band && (internal + out) > 0 ? 'bg-sel' : ''}>
                      <td className="font-bold">{b.label}{b === band && (internal + out) > 0 && <span className="text-accent text-xs">　今回</span>}</td>
                      <td>{b.avg}日</td>
                      <td className="text-xs text-muted" style={{ whiteSpace: 'normal', minWidth: 260 }}>{b.projects.map((p) => `${p.name}（${p.outsourcePct}%・+${p.delay}日）`).join('、')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <Note>外注1名は月{OUTSOURCE.monthlyCost}万円、社内の1人が管理できる外注は{OUTSOURCE.perInternal}名まで（どちらも仮値）。外注の割合による遅れ＝今回の割合の平均の遅れ − 外注の少ないプロジェクトの平均の遅れ。</Note>
        </Card>
      </div>
    </div>
  );
}
