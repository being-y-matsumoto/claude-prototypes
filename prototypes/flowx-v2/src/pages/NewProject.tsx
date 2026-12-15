import { useNavigate } from 'react-router-dom';
import { NewProjectHero } from '../components/ThemeHero';
import { Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Badge, Btn, Card, H2, Note, ProductChip } from '../components/ui';
import { PRODUCTS, STRATEGY_HINT } from '../data/products';
import { RELEASES } from '../data/releases';
import { md, yen, productById } from '../lib/calc';
import { characteristics, estimate, needs, pastCharacteristics, supply, unitsOf } from '../lib/estimate';
import { useApp } from '../state';
import type { ProjectType } from '../data/plan';
import type { ProductId } from '../types';

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-[13px]">
      <span className="text-text2 font-bold">{label}</span>
      {children}
      {hint && <span className="text-[11px] text-muted">{hint}</span>}
    </label>
  );
}
const input = 'bg-surface2 border border-line3 rounded-lg px-3 min-h-10 text-sm text-text';

function Scale({ label, value, onChange, low, high }: { label: string; value: number; onChange: (v: number) => void; low: string; high: string }) {
  return (
    <div className="flex flex-col gap-1.5 text-[13px]">
      <span className="text-text2 font-bold">{label}</span>
      <div role="radiogroup" aria-label={label} className="grid grid-cols-5 gap-1 rounded-lg border border-line3 p-1 bg-surface2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} onClick={() => onChange(n)}
            className={`rounded-md border-0 py-1.5 text-sm font-bold ${value === n ? 'bg-accent text-on-accent' : 'bg-transparent text-text2 hover:bg-surface'}`}>{n}</button>
        ))}
      </div>
      <span className="flex justify-between text-[11px] text-muted"><span>1：{low}</span><span>5：{high}</span></span>
    </div>
  );
}

export default function NewProject() {
  const { s, d } = useApp();
  const nav = useNavigate();
  const np = s.np;
  const set = (patch: Partial<typeof np>) => d({ type: 'np', patch });
  const e = estimate(np);
  const ch = characteristics(np, e.tightness);
  const top = e.sims[0];
  const radar = ch.map((c, i) => ({ axis: c.axis, value: c.value, past: pastCharacteristics(top)[i].value }));
  const strategy = s.strategies[np.productId];
  const align: { tone: 'good' | 'warn' | 'danger'; text: string } =
    strategy === '終わらせる' ? { tone: 'danger', text: `${productById(np.productId).name}は「終わらせる」方針。新しいプロジェクトは立てない` }
    : strategy === '守る' && np.type === '新機能' ? { tone: 'warn', text: `${productById(np.productId).name}は「守る」方針。新機能のプロジェクトは方針と合わない（法改正・保守なら合う）` }
    : { tone: 'good', text: `${productById(np.productId).name}の方針「${strategy}」（${STRATEGY_HINT[strategy]}）と合っている` };
  const nd = needs(np);
  const sup = supply(s.strategies);
  const busy = RELEASES.filter((r) => r.productId === np.productId);
  const risks: { text: string; from: string }[] = [];
  const causeCount: Record<string, number> = {};
  for (const p of e.sims) if (p.topCause !== '—') causeCount[p.topCause] = (causeCount[p.topCause] ?? 0) + 1;
  for (const [c, n] of Object.entries(causeCount)) risks.push({ text: `「${c}」で遅れやすい（似ている${e.sims.length}件のうち${n}件で遅れの1位）`, from: e.sims.filter((p) => p.topCause === c).map((p) => p.name).join('、') });
  if (np.coordination >= 4) risks.push({ text: '社内調整が多い。仕様の社内確認待ちで平均+5日（製品A v2.8〜v3.0 の実績）', from: '製品A のリリースの遅れの内訳' });
  if (e.deadlineGapIfDelay < 0) risks.push({ text: `過去の平均の遅れ（${e.avgDelay}営業日）が出ると、希望の${md(np.desired)}に間に合わない`, from: '似ているプロジェクトの遅れの平均' });
  for (const n of nd) if ((sup[n.category] ?? 0) < n.required) risks.push({ text: `${n.category}が足りない（必要${n.required}名・出せる人${sup[n.category] ?? 0}名）`, from: 'スキルマップ' });

  return (
    <div className="flex flex-col gap-[22px]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="fx-h1 m-0 text-2xl font-bold">新しいプロジェクトの計画</h1>
          <div className="text-sm text-muted">何を作るかを入れると、似ている過去のプロジェクトから見積もり・リスク・必要な人を出す。入力を変えると下の数字がその場で変わる</div>
        </div>
        <Btn onClick={() => d({ type: 'npReset' })}>入力を初期値に戻す</Btn>
      </div>

      <NewProjectHero />

      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-[400px_minmax(0,1fr)] wide:items-start">
        <Card className="flex flex-col gap-4 wide:sticky wide:top-4">
          <H2>① 何を作るか</H2>
          <Field label="プロジェクト名"><input className={input} value={np.name} onChange={(ev) => set({ name: ev.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="製品">
              <select className={input} value={np.productId} onChange={(ev) => set({ productId: ev.target.value as ProductId })}>
                {PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.name}（{p.desc.replace(/（.*）/, '')}）</option>)}
              </select>
            </Field>
            <Field label="ねらい">
              <select className={input} value={np.type} onChange={(ev) => set({ type: ev.target.value as ProjectType })}>
                {['新機能', '作り直し', '法改正'].map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="開始"><input type="date" className={input} value={np.start} onChange={(ev) => set({ start: ev.target.value })} /></Field>
            <Field label="希望のリリース"><input type="date" className={input} value={np.desired} onChange={(ev) => set({ desired: ev.target.value })} /></Field>
            <Field label="画面の数"><input type="number" min={1} max={40} className={input} value={np.screens} onChange={(ev) => set({ screens: Math.max(1, Number(ev.target.value) || 1) })} /></Field>
            <Field label="連携先の数"><input type="number" min={0} max={10} className={input} value={np.integrations} onChange={(ev) => set({ integrations: Math.max(0, Number(ev.target.value) || 0) })} /></Field>
          </div>
          <Field label="期待売上（月）" hint="リリース後の新規の売上。法改正・作り直しは0でもよい">
            <span className="flex items-center gap-2"><input type="number" min={0} step={10} className={`${input} flex-1`} value={np.revenue} onChange={(ev) => set({ revenue: Math.max(0, Number(ev.target.value) || 0) })} /><span className="text-muted">万円</span></span>
          </Field>
          <Scale label="要件の曖昧さ" value={np.ambiguity} onChange={(v) => set({ ambiguity: v })} low="決まっている" high="これから決める" />
          <Scale label="技術の新しさ" value={np.novelty} onChange={(v) => set({ novelty: v })} low="いつもの技術" high="初めて使う" />
          <Scale label="社内調整の多さ（企画・営業・サポート）" value={np.coordination} onChange={(v) => set({ coordination: v })} low="開発だけで決まる" high="関係部署が多い" />
        </Card>

        <div className="flex flex-col gap-4">
          <div className={`rounded-xl border px-4 py-3 text-sm flex flex-wrap items-center gap-2 bg-surface ${align.tone === 'good' ? 'border-gline' : align.tone === 'warn' ? 'border-wline' : 'border-dline'}`}>
            <span className="text-xs text-muted">② 方針との整合</span><ProductChip id={np.productId} name={productById(np.productId).name} /><Badge>{strategy}</Badge>
            <span className={align.tone === 'good' ? 'text-good' : align.tone === 'warn' ? 'text-warn' : 'text-danger'}>{align.text}</span>
          </div>

          <Card className="flex flex-col gap-3">
            <H2 right={<span className="text-xs text-muted">規模の単位＝画面{np.screens}＋連携{np.integrations}×2＝{e.u}</span>}>③ 見積もり（似ている過去のプロジェクトから）</H2>
            <div className="grid gap-px rounded-lg overflow-hidden bg-line2 grid-cols-[repeat(auto-fit,minmax(170px,1fr))]">
              {[
                ['開発費', yen(e.cost), `${yen(e.costLo)}〜${yen(e.costHi)}`],
                ['期間', `${e.months}か月`, `${e.monthsLo}〜${e.monthsHi}か月`],
                ['リリースの見込み', md(e.release), `希望 ${md(np.desired)}（${e.deadlineGap >= 0 ? `余裕 ${e.deadlineGap}日` : `${-e.deadlineGap}日遅い`}）`],
                ['必要な人（スキルの枠）', `${e.people}名`, nd.map((n) => `${n.category}${n.required}`).join('・')],
              ].map(([l, v, sub]) => (
                <div key={l} className="bg-surface2 px-4 py-3 flex flex-col gap-0.5">
                  <span className="text-xs text-muted">{l}</span><span className="text-2xl font-bold">{v}</span><span className="text-xs text-muted">{sub}</span>
                </div>
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="tbl">
                <thead><tr><th>見積もりに使った過去のプロジェクト</th><th>規模</th><th>開発費</th><th>期間</th><th>遅れ</th><th>遅れの1位</th></tr></thead>
                <tbody>{e.sims.map((p) => (
                  <tr key={p.id}><td className="font-bold">{p.name}</td><td>{unitsOf(p)}</td><td>{yen(p.cost)}</td><td>{p.months}か月</td><td>+{p.delay}日</td><td className="text-[13px]">{p.topCause}</td></tr>
                ))}</tbody>
              </table>
            </div>
            <Note>開発費＝規模の単位 × 過去の「単位あたりの開発費」の真ん中の値（幅は最小〜最大）{e.factor > 1 ? ` × ${e.factor.toFixed(2)}（曖昧さ・新しさ・社内調整が3を超える分の上乗せ）` : ''}。似ている順＝同じ製品・同じねらい・近い規模。</Note>
          </Card>

          <div className="flex flex-col gap-4 wide:grid wide:grid-cols-2 wide:items-start">
            <Card className="flex flex-col gap-3">
              <H2>④ 特性とリスク</H2>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radar} outerRadius="70%">
                    <PolarGrid stroke="var(--line3)" />
                    <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11 }} />
                    <PolarRadiusAxis domain={[0, 5]} tickCount={6} tick={false} axisLine={false} />
                    <Radar isAnimationActive={false} name={`${top.name}（似ている過去）`} dataKey="past" stroke="#9AA3B2" fill="#9AA3B2" fillOpacity={0.12} strokeDasharray="4 3" />
                    <Radar isAnimationActive={false} name="今回" dataKey="value" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.3} />
                    <Legend /><Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <ul className="list-none m-0 p-0 flex flex-col gap-2">
                {risks.map((r) => (
                  <li key={r.text} className="rounded-lg border border-wline px-3 py-2 text-[13px] flex flex-col gap-0.5">
                    <span>⚠ {r.text}</span><span className="text-[11px] text-muted">根拠：{r.from}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <div className="flex flex-col gap-4">
              <Card className="flex flex-col gap-3">
                <H2>⑤ お金の見通し</H2>
                <div className="grid grid-cols-2 gap-px rounded-lg overflow-hidden bg-line2">
                  <div className="bg-surface2 px-3.5 py-3 flex flex-col gap-0.5"><span className="text-xs text-muted">回収までの期間</span><span className="text-xl font-bold">{e.payback ? `${e.payback}か月` : '—'}</span><span className="text-[11px] text-muted">開発費 ÷ 期待売上（月）</span></div>
                  <div className="bg-surface2 px-3.5 py-3 flex flex-col gap-0.5"><span className="text-xs text-muted">過去の平均の遅れが出たら</span><span className="text-xl font-bold text-danger">{yen(e.delayCost + e.delayShift)}</span><span className="text-[11px] text-muted">+{e.avgDelay}営業日：開発費 {yen(e.delayCost)}＋売上の後ろ倒し {yen(e.delayShift)}</span></div>
                </div>
                <Note>遅れ1日あたりの開発費＝開発費 ÷（期間×21営業日）＝{e.costPerDay}万円。</Note>
              </Card>
              <Card className="flex flex-col gap-3">
                <H2>⑥ 必要なスキルと、社内で出せる人</H2>
                <div className="flex flex-col gap-1.5">
                  {nd.map((n) => {
                    const have = sup[n.category] ?? 0;
                    return (
                      <div key={n.category} className="grid grid-cols-[110px_minmax(0,1fr)_96px] gap-2 items-center text-[13px]">
                        <span className="font-bold">{n.category}</span><span className="text-xs text-muted">{n.why}</span>
                        <span className={`text-right font-bold ${have >= n.required ? 'text-good' : 'text-danger'}`}>必要{n.required}・出せる{have}</span>
                      </div>
                    );
                  })}
                </div>
                <Note>出せる人＝スキルのレベル2以上で、稼働可能30%以上の人。{busy.length > 0 && `${productById(np.productId).name}は今 ${busy.map((r) => r.name).join('、')} を進行中。`}</Note>
              </Card>
              <Card className="flex flex-col gap-2.5">
                <H2>過去の学び（振り返りから）</H2>
                <ul className="m-0 pl-5 text-[13px] leading-6 text-text2">{s.learnings.map((l) => <li key={l}>{l}</li>)}</ul>
              </Card>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Note>登録すると「体制とスキルマップ」で人を割り当てられます。{s.planned && `（登録済み：${s.planned.name}）`}</Note>
            <Btn primary disabled={align.tone === 'danger'} onClick={() => { d({ type: 'register' }); nav('/plan/team'); }}>計画として登録して、体制を決める</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}
