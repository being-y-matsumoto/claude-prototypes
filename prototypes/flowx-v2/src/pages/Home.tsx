import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../state';
import { dayIndex, impactOf, kpis, md, mixFor, monthLabel, prevMonth, productById, rippleFor, snapshot, yen, diffYen } from '../lib/calc';
import { AXIS_END, AXIS_START, CAUSE_COLORS, RELEASES, TODAY } from '../data/releases';
import { PRODUCTS, STRATEGY_HINT } from '../data/products';
import { Badge, Card, H2, MixBar, MixLegend, MoreLink, ProductChip, StatusBadge } from '../components/ui';
import { Ev } from '../components/Evidence';

function KpiCard({ label, ev, value, unit, sub, sub2, tone }: { label: string; ev: string; value: string; unit: string; sub: React.ReactNode; sub2?: string; tone?: 'danger' }) {
  return (
    <div className="flex flex-col gap-1.5 p-5 min-w-0">
      <div className="text-[13px] text-muted">{label}</div>
      <div className="text-[32px] font-bold leading-tight">
        <Ev k={ev}>{value}</Ev><span className="text-base text-muted font-medium"> {unit}</span>
      </div>
      <div className={`text-[13px] ${tone === 'danger' ? 'text-danger' : 'text-text2'}`}>{sub}</div>
      {sub2 && <div className="text-xs text-muted">{sub2}</div>}
    </div>
  );
}

export default function Home() {
  const { s } = useApp();
  const m = s.month;
  const k = kpis(m);
  const pm = prevMonth(m);
  const kp = pm ? kpis(pm) : null;
  const mix = mixFor(m);
  const nav = useNavigate();
  const total = dayIndex(AXIS_END) + 1;
  const L = (date: string) => (dayIndex(date) / total) * 100 + '%';
  const monthsAxis = ['2026-09-01', '2026-10-01', '2026-11-01', '2026-12-01', '2027-01-01', '2027-02-01', '2027-03-01'];

  const decisions: { key: string; color: string; chip: string; title: string; body: string; to: string; link: string; done?: boolean }[] = [];
  for (const r of RELEASES) {
    const sn = snapshot(r.id, m);
    if (sn.status !== '要判断') continue;
    const im = impactOf(r, sn.delayDays);
    decisions.push({ key: r.id, color: productById(r.productId).color, chip: `${productById(r.productId).name}｜${r.name}`,
      title: `${sn.delayDays}営業日の遅れ。リリースは${md(r.planned)}→${md(im.releaseDate)}、影響は${yen(im.total)}`,
      body: `追加の開発費 ${yen(im.extraDev)}＋売上の後ろ倒し ${yen(im.revenueShift)}。主因は仕様の社内確認待ち`,
      to: `/releases/${r.id}/measures`, link: '打ち手を試算する', done: s.decided.some((x) => x.releaseId === r.id) });
  }
  for (const p of mix) {
    if (p.chased + p.fix < 75) continue;
    const rp = rippleFor(p.id, m);
    decisions.push({ key: 'p' + p.id, color: p.color, chip: `${p.name}｜${p.desc.replace(/（.*）/, '')}`,
      title: `力の${Math.round((p.chased + p.fix) / 10)}割が火消し（月${yen(p.fireCost)}）。戦略は「${p.strategy}」`,
      body: `サポート・営業にも月${yen(rp.total)}が波及${rp.churn ? `。11月は解約 ${rp.churn}` : ''}`,
      to: `/products/${p.id}`, link: '製品を見る' });
  }

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="fx-h1 m-0 text-2xl font-bold">{monthLabel(m)}の状況</h1>
        <span className="text-xs text-muted">下線のある数字は、押すと計算の根拠が開きます</span>
      </div>

      <Card pad="p-0" className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] divide-x divide-line2 overflow-hidden">
        <KpiCard label="今月の開発投資" ev="invest" value={k.invest.toLocaleString()} unit="万円"
          sub={<>うち火消し <b>{yen(k.fire)}</b>（追われる＋直す）</>} sub2={kp ? `前月の火消し ${yen(kp.fire)}（${diffYen(k.fire - kp.fire)}）` : undefined} />
        <KpiCard label="稼ぐ仕事の比率" ev="earn" value={String(Math.round(k.earn))} unit="%"
          sub={mix.map((x) => `${x.name.replace('製品', '')} ${x.earn}%`).join('・') + '（製品の平均）'}
          sub2={kp ? `前月 ${Math.round(kp.earn)}%` : undefined} />
        <KpiCard label="リリースの遅れの影響" ev="delay" value={k.delayImpact.toLocaleString()} unit="万円" tone="danger"
          sub={`追加の開発費 ${yen(k.extraDev)}・売上の後ろ倒し ${yen(k.revenueShift)}`} sub2={kp ? `前月 ${yen(kp.delayImpact)}（${diffYen(k.delayImpact - kp.delayImpact)}）` : undefined} />
        <KpiCard label="品質の波及コスト（月）" ev="ripple" value={k.ripple.toLocaleString()} unit="万円" tone="danger"
          sub="不具合がサポート・営業に広げたコスト" sub2={kp ? `前月 ${yen(kp.ripple)}（${diffYen(k.ripple - kp.ripple)}）` : undefined} />
      </Card>

      <div className="flex flex-col gap-[22px] wide:grid wide:grid-cols-[minmax(0,3fr)_minmax(340px,2fr)] wide:items-start">
        <section className="flex flex-col gap-2.5" aria-label="判断が必要なこと">
          <H2 right={<span className="text-[13px] text-muted">{decisions.length}件</span>}>判断が必要なこと</H2>
          {decisions.length === 0 && <Card><div className="text-sm text-muted">この月に判断が必要なことはありません。</div></Card>}
          {decisions.map((x) => (
            <Link key={x.key} to={x.to} className="no-underline text-text rounded-xl border border-dline bg-surface px-[18px] py-4 flex flex-wrap items-center justify-between gap-3 hover:bg-surface2">
              <div className="flex flex-col gap-2 min-w-0 flex-[1_1_380px]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-bold"><span className="w-2 h-2 rounded-[2px] inline-block" style={{ background: x.color }} />{x.chip}</span>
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
          {s.applied && (
            <>
              <H2 right={<MoreLink to="/review">選び直しを見る</MoreLink>}>来月（12月）からの方針</H2>
              <Card pad="px-[18px] py-4" className="flex flex-col gap-3 border border-gline">
                {PRODUCTS.map((p) => (
                  <div key={p.id} className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2 text-[13px]">
                      <ProductChip id={p.id} name={p.name} /><Badge>{s.applied![p.id]}</Badge>
                      <span className="text-xs text-muted">{STRATEGY_HINT[s.applied![p.id]]}</span>
                    </div>
                    <div className="text-[13px] text-text2 pl-1">{s.notes[p.id]}</div>
                  </div>
                ))}
              </Card>
            </>
          )}
          <H2 right={<MoreLink to="/review">月次評価を見る</MoreLink>}>力の使われ方</H2>
          <Card pad="px-[18px] py-4" className="flex flex-col gap-3.5">
            {mix.map((x) => (
              <Link key={x.id} to={`/products/${x.id}`} className="no-underline text-text grid grid-cols-[76px_minmax(0,1fr)_92px] items-center gap-3">
                <ProductChip id={x.id} name={x.name} />
                <MixBar earn={x.earn} chased={x.chased} fix={x.fix} />
                <span className="text-xs text-right text-muted">稼ぐ <b className="text-sm text-text">{x.earn}%</b></span>
              </Link>
            ))}
            <MixLegend />
          </Card>
        </div>
      </div>

      <Card pad="p-0" className="overflow-hidden">
        <div className="px-5 pt-5 pb-3"><H2>製品の一覧</H2></div>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead><tr><th>製品</th><th>戦略</th><th>火消し（月）</th><th>品質の波及（月）</th><th>進行中のリリース</th><th>状態</th></tr></thead>
            <tbody>
              {mix.map((p) => {
                const rp = rippleFor(p.id, m);
                const rels = RELEASES.filter((r) => r.productId === p.id);
                return (
                  <tr key={p.id} className="clickable" onClick={() => nav(`/products/${p.id}`)}>
                    <td><span className="flex flex-col gap-0.5"><ProductChip id={p.id} name={p.name} /><span className="text-xs text-muted">{p.desc}</span></span></td>
                    <td><Badge>{s.applied?.[p.id] ?? p.strategy}</Badge></td>
                    <td><Ev k={`fire:${p.id}`} className="font-bold">{yen(p.fireCost)}</Ev><span className="text-xs text-muted">（{p.chased + p.fix}%）</span></td>
                    <td><Ev k={`rippleP:${p.id}`} className="font-bold">{yen(rp.total)}</Ev><span className="text-xs text-muted">（問い合わせ {rp.inquiries}件）</span></td>
                    <td className="text-[13px]">{rels.map((r) => r.name).join('、')}</td>
                    <td>{rels.map((r) => <StatusBadge key={r.id} s={snapshot(r.id, m).status} />)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <H2 right={
          <span className="flex flex-wrap gap-3 text-xs text-muted">
            {Object.entries(CAUSE_COLORS).map(([l, c]) => (
              <span key={l} className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-[2px] inline-block" style={{ background: c }} />{l}</span>
            ))}
          </span>}>リリースの流れ</H2>
        <div className="overflow-x-auto">
          <div className="min-w-[760px]">
            <div className="grid grid-cols-[220px_minmax(0,1fr)_72px] gap-3 text-xs text-muted pb-2 border-b border-line2">
              <span />
              <div className="relative h-4">{monthsAxis.map((d) => <span key={d} className="absolute" style={{ left: L(d) }}>{Number(d.slice(5, 7))}月</span>)}</div>
              <span />
            </div>
            {RELEASES.map((r) => {
              const sn = snapshot(r.id, m);
              const im = impactOf(r, sn.delayDays);
              const totalDays = r.causes.reduce((n, c) => n + c.days, 0);
              const p = productById(r.productId);
              return (
                <div key={r.id} onClick={() => nav(`/releases/${r.id}`)} className="grid grid-cols-[220px_minmax(0,1fr)_72px] gap-3 items-center py-3.5 border-b border-line2 cursor-pointer hover:bg-surface2">
                  <span className="flex flex-col gap-0.5 min-w-0">
                    <ProductChip id={p.id} name={p.name} />
                    <span className="text-xs text-muted truncate">{r.name}</span>
                  </span>
                  <div className="relative h-4">
                    <div className="absolute inset-y-0 rounded border border-line4" style={{ left: L(r.start), width: `calc(${L(r.planned)} - ${L(r.start)})` }} />
                    <div className="absolute inset-y-0 rounded-l" style={{ left: L(r.start), width: `calc(${L(TODAY)} - ${L(r.start)})`, background: p.color }} />
                    {sn.delayDays > 0 && totalDays > 0 && (
                      <div className="absolute inset-y-0 flex rounded-r overflow-hidden" style={{ left: L(r.planned), width: `calc(${L(im.releaseDate)} - ${L(r.planned)})` }}>
                        {r.causes.map((c) => <div key={c.label} style={{ width: (c.days / totalDays) * 100 + '%', background: CAUSE_COLORS[c.label] }} title={`${c.label} ${c.days}日`} />)}
                      </div>
                    )}
                    <div className="absolute -inset-y-2 w-px bg-text2" style={{ left: L(TODAY) }} />
                  </div>
                  <span className={`text-sm font-bold text-right ${sn.delayDays > 0 ? 'text-danger' : 'text-muted'}`}>{sn.delayDays > 0 ? `+${sn.delayDays}日` : '±0日'}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="text-xs text-muted">縦線は今日（11/30）。枠は計画、色は経過分、延長部分の色は遅れの原因です。行を押すとリリースの画面へ。開始は{md(AXIS_START)}。</div>
      </Card>
    </>
  );
}
