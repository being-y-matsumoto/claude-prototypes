import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../state';
import { kpis, mixFor, monthLabel, prevMonth, projectsFor, yen, pct } from '../lib/calc';
import { DELAY_CAUSES, PAST_MEASURES, REPORTS, SES, SES_STATUS, TIMELINE_DAYS, TIMELINE_MONTHS, TODAY, CAUSE_COLORS } from '../data/projects';
import { Badge, Card, H2, Kpi, MixBar, MixLegend, MoreLink, ProductChip, ProjectChip } from '../components/ui';
import { PRODUCTS } from '../data/products';

export default function Home() {
  const { s } = useApp();
  const m = s.month;
  const k = kpis(m);
  const pm = prevMonth(m);
  const kp = pm ? kpis(pm) : null;
  const ps = projectsFor(m);
  const mix = mixFor(m);
  const nav = useNavigate();

  const decisions: { key: string; chip: { name: string; color: string; sub: string }; title: string; body: string; to: string; link: string; tone: 'danger' | 'warn'; done?: boolean }[] = [];
  for (const p of ps) {
    if (p.status !== '要判断') continue;
    if (p.delayDays > 0) {
      decisions.push({ key: p.id, chip: { name: p.name, color: p.color, sub: p.client }, tone: 'danger',
        title: `${p.delayDays}日の遅れ。粗利は${yen(p.planGrossProfit)}から${yen(p.forecastGrossProfit)}に下がる見込み`,
        body: '主因は顧客の仕様回答待ち。打ち手を比較できます', to: `/run/projects/${p.id}/measures`, link: '打ち手を試算する',
        done: s.decided.some((x) => x.projectId === p.id) });
    } else {
      decisions.push({ key: p.id, chip: { name: p.name, color: p.color, sub: p.client }, tone: 'danger',
        title: `予算超過のペース。粗利は${yen(p.planGrossProfit)}から${yen(p.forecastGrossProfit)}に下がる見込み`,
        body: `想定外の改修と障害対応で +${yen(p.overBudgetCost)}`, to: `/run/projects/${p.id}/causes`, link: '原因を見る',
        done: s.decided.some((x) => x.projectId === p.id) });
    }
  }
  if (SES_STATUS[m] === '要判断') {
    for (const c of SES) {
      decisions.push({ key: c.id, chip: { name: c.name, color: '#6E7FA3', sub: c.client }, tone: 'warn',
        title: '12月末で1名の契約が終了。1月からの配置先が未定',
        body: `月${yen(c.monthlySales)}の売上が止まる可能性。遅れている配車管理への配置も候補です`, to: '/run/projects', link: '案件一覧（SES）を見る' });
    }
  }

  const past = pm ? PAST_MEASURES.filter((x) => x.month === pm) : [];
  const count = (j: string) => past.filter((x) => x.result === j).length;
  const protectedSum = past.reduce((n, x) => n + (x.protectedGrossProfit ?? 0), 0);

  return (
    <>
      <h1 className="m-0 text-2xl font-bold">{monthLabel(m)}の状況</h1>

      <Card pad="p-0" className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] divide-x divide-line2 overflow-hidden">
        <Kpi label="見込み粗利" value={k.forecast.toLocaleString()} unit="万円" tone="danger"
          sub={`計画 ${yen(k.plan)}から −${yen(k.plan - k.forecast)}（達成率 ${pct((k.forecast / k.plan) * 100)}）`}
          sub2={kp ? `前月の見込み ${yen(kp.forecast)}（${k.forecast - kp.forecast >= 0 ? '+' : '−'}${yen(Math.abs(k.forecast - kp.forecast))}）` : undefined} />
        <Kpi label="計画を超えるコスト（見込み）" value={k.excess.toLocaleString()} unit="万円"
          sub={`遅れ ${yen(k.delay)}・予算超過 ${yen(k.over)}`}
          sub2={kp ? `前月の見込み ${yen(kp.excess)}（${k.excess - kp.excess >= 0 ? '+' : '−'}${yen(Math.abs(k.excess - kp.excess))}）` : undefined} />
        <Kpi label="稼ぐ仕事の比率" value={String(Math.round(k.earn))} unit="%"
          sub={mix.map((x) => `${x.name.replace('製品', '')} ${x.earn}%`).join('・') + '（製品の平均）'}
          sub2={kp ? `前月 ${pct(kp.earn)}（${Math.round(k.earn) - Math.round(kp.earn) >= 0 ? '+' : '−'}${Math.abs(Math.round(k.earn) - Math.round(kp.earn))}pt）` : undefined} />
        <Kpi label="判断が必要" value={String(k.decisions)} unit="件"
          sub={k.decisions > 0 ? '下の一覧から対応する画面へ' : '判断が必要なことはありません'}
          sub2={kp ? `前月 ${kp.decisions}件` : undefined} />
      </Card>

      <div className="flex flex-col gap-[22px] wide:grid wide:grid-cols-[minmax(0,3fr)_minmax(340px,2fr)] wide:items-start">
        <section className="flex flex-col gap-2.5" aria-label="判断が必要なこと">
          <H2>判断が必要なこと</H2>
          {decisions.length === 0 && <Card><div className="text-sm text-muted">この月に判断が必要なことはありません。</div></Card>}
          {decisions.map((x) => (
            <Link key={x.key} to={x.to}
              className={`no-underline text-text rounded-xl border bg-surface px-[18px] py-4 flex flex-wrap items-center justify-between gap-3 hover:bg-surface2 ${x.tone === 'danger' ? 'border-dline' : 'border-wline'}`}>
              <div className="flex flex-col gap-2 min-w-0 flex-[1_1_380px]">
                <div className="flex flex-wrap items-center gap-2">
                  <ProjectChip name={`${x.chip.name}｜${x.chip.sub}`} color={x.chip.color} />
                  {x.done && <Badge tone="good">打ち手決定済み</Badge>}
                </div>
                <div className="text-[15px] font-bold">{x.title}</div>
                <div className="text-[13px] text-muted">{x.body}</div>
              </div>
              <span className="text-[13px] text-accent whitespace-nowrap">{x.link}</span>
            </Link>
          ))}
        </section>

        <div className="flex flex-col gap-4">
          {s.appliedStrategies && (
            <>
              <H2 right={<MoreLink to="/review/strategy">選び直しを見る</MoreLink>}>来月（12月）からの方針</H2>
              <Card pad="px-[18px] py-4" className="flex flex-col gap-2.5 border border-gline">
                {PRODUCTS.map((p) => (
                  <div key={p.id} className="flex flex-wrap items-center gap-2 text-[13px]">
                    <ProductChip id={p.id} name={p.name} />
                    <Badge>{s.appliedStrategies![p.id]}</Badge>
                    <span className="text-text2">{s.nextNotes[p.id]}</span>
                  </div>
                ))}
                <div className="text-xs text-muted">月次評価の選び直しで決めた方針。これから始める案件にも反映済み</div>
              </Card>
            </>
          )}
          <H2 right={<MoreLink to="/review/periodic">月次評価を見る</MoreLink>}>先月の打ち手の成績</H2>
          <Card pad="px-[18px] py-4" className="flex flex-col gap-2">
            {past.length > 0 ? (
              <>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                  <span className="text-good">効いた {count('効いた')}</span>
                  <span className="text-warn">一部 {count('一部効いた')}</span>
                  <span className="text-danger">効かず {count('効かず')}</span>
                  <span>守った粗利 <b>+{yen(protectedSum)}</b></span>
                </div>
                <div className="text-xs text-muted">{pm && monthLabel(pm)}に決めた案件の打ち手 {past.length}件の結果</div>
              </>
            ) : (
              <div className="text-sm text-muted">
                {pm ? `${monthLabel(pm)}の打ち手の記録はありません（モックでは10月分のみ）` : '前月のデータはありません'}
              </div>
            )}
          </Card>

          <H2 right={<MoreLink to="/run/products">製品別に見る</MoreLink>}>力の使われ方</H2>
          <Card pad="px-[18px] py-4" className="flex flex-col gap-3.5">
            {mix.map((x) => (
              <div key={x.id} className="grid grid-cols-[76px_minmax(0,1fr)_44px] items-center gap-3">
                <ProductChip id={x.id} name={x.name} />
                <MixBar earn={x.earn} chased={x.chased} fix={x.fix} />
                <span className="text-sm font-bold text-right">{x.earn}%</span>
              </div>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <MixLegend />
              <span className="text-xs text-muted">右の数字は稼ぐ比率</span>
            </div>
            {(() => {
              const worst = [...mix].sort((a, b) => b.chased + b.fix - (a.chased + a.fix))[0];
              return (
                <div className="text-[13px] text-text2">
                  {worst.name}は力の{Math.round((worst.chased + worst.fix) / 10)}割が火消し（月{yen(worst.fireCost)}）
                </div>
              );
            })()}
          </Card>
        </div>
      </div>

      <Card className="flex flex-col gap-3">
        <H2 right={
          <span className="flex flex-wrap gap-3 text-xs text-muted">
            {['回答待ち', '手戻り', '担当の集中', 'レビュー待ち'].map((l) => (
              <span key={l} className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-[2px] inline-block" style={{ background: CAUSE_COLORS[l] }} />{l}</span>
            ))}
          </span>}>案件の流れ</H2>
        <div className="overflow-x-auto">
          <div className="min-w-[720px]">
            <div className="grid grid-cols-[150px_minmax(0,1fr)_64px] gap-3 text-xs text-muted pb-2 border-b border-line2">
              <span />
              <div className="relative h-4">
                {TIMELINE_MONTHS.map((mm) => (
                  <span key={mm.label} className="absolute" style={{ left: (mm.day / TIMELINE_DAYS) * 100 + '%' }}>{mm.label}</span>
                ))}
              </div>
              <span />
            </div>
            {ps.map((p) => {
              const r = REPORTS.find((x) => x.projectId === p.id)!;
              const t = r.timeline;
              const L = (d: number) => (d / TIMELINE_DAYS) * 100 + '%';
              const causes = DELAY_CAUSES.filter((c) => c.projectId === p.id);
              const total = causes.reduce((n, c) => n + c.days, 0);
              const ext = t.forecastEnd - t.plannedEnd;
              const clickable = p.delayDays > 0 || p.overBudgetCost > 0;
              return (
                <div key={p.id}
                  onClick={clickable ? () => nav(`/run/projects/${p.id}/causes`) : undefined}
                  className={`grid grid-cols-[150px_minmax(0,1fr)_64px] gap-3 items-center py-3.5 border-b border-line2 ${clickable ? 'cursor-pointer hover:bg-surface2' : ''}`}>
                  <ProjectChip name={p.name} color={p.color} sub={p.client} />
                  <div className="relative h-4">
                    <div className="absolute inset-y-0 rounded border border-line4" style={{ left: L(t.start), width: L(t.plannedEnd - t.start) }} />
                    <div className="absolute inset-y-0 rounded-l" style={{ left: L(t.start), width: L(Math.min(TODAY, t.plannedEnd) - t.start), background: p.color }} />
                    {ext > 0 && total > 0 && (
                      <div className="absolute inset-y-0 flex rounded-r overflow-hidden" style={{ left: L(t.plannedEnd), width: L(ext) }}>
                        {causes.map((c) => <div key={c.label} style={{ width: (c.days / total) * 100 + '%', background: CAUSE_COLORS[c.label] }} title={`${c.label} ${c.days}日`} />)}
                      </div>
                    )}
                    <div className="absolute -inset-y-2 w-px bg-text2" style={{ left: L(TODAY) }} />
                  </div>
                  <span className={`text-sm font-bold text-right ${p.delayDays > 0 ? 'text-danger' : 'text-muted'}`}>{p.delayDays > 0 ? `+${p.delayDays}日` : '±0日'}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="text-xs text-muted">縦線は今日（11/30）。枠は計画、色は経過分、延長部分の色は遅れの原因です。遅れ・超過のある案件は、行を押すと原因を表示します。</div>
      </Card>
    </>
  );
}
