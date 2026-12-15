import { Link, NavLink, useParams } from 'react-router-dom';
import { ProductHero } from '../components/ThemeHero';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge, Card, H2, Note, StatusBadge } from '../components/ui';
import { Ev } from '../components/Evidence';
import { COST_PER_INQUIRY, IMPROVEMENTS, MONTHS, PRODUCTS, STAGE_WAITS, STRATEGY_HINT } from '../data/products';
import { RELEASES } from '../data/releases';
import { impactOf, md, mixFor, monthLabel, rippleFor, snapshot, yen } from '../lib/calc';
import { useApp } from '../state';

export default function Product() {
  const { id = 'A' } = useParams();
  const { s } = useApp();
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) return <div>製品が見つかりません</div>;
  const m = mixFor(s.month).find((x) => x.id === id)!;
  const rp = rippleFor(id, s.month);
  const hist = MONTHS.map((mm) => {
    const x = mixFor(mm.id).find((y) => y.id === id)!;
    return { month: monthLabel(mm.id), 稼ぐ: x.earnCost, 追われる: x.chasedCost, 直す: x.fixCost };
  });
  const rippleHist = MONTHS.map((mm) => ({ ...rippleFor(id, mm.id), month: monthLabel(mm.id) }));
  const waits = STAGE_WAITS.filter((w) => w.productId === id);
  const max = Math.max(...waits.map((w) => w.avgWaitDays));
  const bottleneck = waits.find((w) => w.avgWaitDays === max)!;
  const rels = RELEASES.filter((r) => r.productId === id);
  const imps = IMPROVEMENTS.filter((i) => i.productId === id);
  const fire = m.chased + m.fix;
  const level: 'danger' | 'warn' | 'ok' = fire >= 70 ? 'danger' : max >= 3 ? 'warn' : 'ok';
  const headline = level === 'danger'
    ? `${p.name}は時間の半分以上が不具合対応（${fire}%）。サポート・営業にも月${yen(rp.total)}が波及`
    : level === 'warn'
      ? `${p.name}は${bottleneck.stage}待ちが多く発生（平均${bottleneck.avgWaitDays.toFixed(1)}日）。出荷が遅れるいちばんの原因`
      : `${p.name}は保守が中心（追われる＋直す ${fire}%）。大きな詰まりはない`;
  return (
    <div className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-3">
        <nav aria-label="製品" className="flex flex-wrap gap-1 border-b border-line2">
          {PRODUCTS.map((x) => (
            <NavLink key={x.id} to={`/products/${x.id}`} className={`px-3.5 py-2.5 text-sm no-underline -mb-px border-b-2 inline-flex items-center gap-2 ${x.id === id ? 'border-accent text-strong font-bold' : 'border-transparent text-muted hover:text-text'}`}>
              <span className="w-2 h-2 rounded-[2px] inline-block" style={{ background: x.color }} />{x.name}
            </NavLink>
          ))}
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="fx-h1 m-0 text-2xl font-bold">{p.name}｜{p.desc}</h1>
            <div className="text-sm text-muted">{p.people}名・月の人件費 {yen(p.monthlyCost)}・契約中のお客様 {p.customers}社・{monthLabel(s.month)}</div>
          </div>
          <div className="flex items-center gap-2"><span className="text-xs text-muted">戦略</span><Badge>{s.applied?.[id] ?? p.strategy}</Badge><span className="text-xs text-muted">{STRATEGY_HINT[s.applied?.[id] ?? p.strategy]}</span></div>
        </div>
      </div>

      <ProductHero id={id} />

      <Card pad="px-5 py-4" className={`border ${level === 'danger' ? 'border-dline' : level === 'warn' ? 'border-wline' : 'border-gline'}`}>
        <div className="text-[15px] font-bold">{headline}</div>
      </Card>

      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-2 wide:items-start">
        <Card className="flex flex-col gap-3">
          <H2 right={<span className="text-[13px]">火消し <Ev k={`fire:${id}`} className="font-bold text-danger">月{yen(m.fireCost)}</Ev></span>}>力の使われ方（金額）</H2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hist} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="var(--line2)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--line3)" tickLine={false} />
                <YAxis stroke="var(--line3)" tickLine={false} width={48} unit="万" />
                <Tooltip formatter={(v: number) => yen(v)} cursor={{ fill: 'var(--surface2)' }} />
                <Legend />
                <Bar isAnimationActive={false} dataKey="稼ぐ" stackId="a" fill="var(--earn)" maxBarSize={56} />
                <Bar isAnimationActive={false} dataKey="追われる" stackId="a" fill="var(--chased)" maxBarSize={56} />
                <Bar isAnimationActive={false} dataKey="直す" stackId="a" fill="var(--fix)" maxBarSize={56}>
                  <LabelList position="top" valueAccessor={(e: { payload: { 追われる: number; 直す: number } }) => e.payload.追われる + e.payload.直す} formatter={(v: number) => '火消し ' + v} fill="var(--text2)" fontSize={11} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <Note>稼ぐ＝新機能、追われる＝問い合わせ・割り込み対応、直す＝不具合修正。{monthLabel(s.month)}は稼ぐ {m.earn}%・追われる {m.chased}%・直す {m.fix}%。</Note>
        </Card>

        <Card className="flex flex-col gap-3">
          <H2 right={<span className="text-[13px]"><Ev k={`rippleP:${id}`} className="font-bold text-danger">月{yen(rp.total)}</Ev></span>}>品質の波及（サポート・営業）</H2>
          <div className="grid grid-cols-3 gap-px rounded-lg overflow-hidden bg-line2 text-center">
            <div className="bg-surface2 px-2 py-3 flex flex-col gap-0.5"><span className="text-xs text-muted">不具合の問い合わせ</span><span className="text-xl font-bold">{rp.inquiries}件</span></div>
            <div className="bg-surface2 px-2 py-3 flex flex-col gap-0.5"><span className="text-xs text-muted">サポートのコスト</span><span className="text-xl font-bold">{yen(rp.support)}</span></div>
            <div className="bg-surface2 px-2 py-3 flex flex-col gap-0.5"><span className="text-xs text-muted">営業のコスト</span><span className="text-xl font-bold">{yen(rp.salesCost)}</span></div>
          </div>
          {rp.churn && <div className="rounded-lg border border-dline px-3 py-2 text-[13px] text-danger">11月は品質を理由に解約 {rp.churn}</div>}
          <div className="flex items-end gap-3 h-[120px] px-2">
            {rippleHist.map((h) => {
              const top = Math.max(...rippleHist.map((x) => x.total)) || 1;
              return (
                <div key={h.month} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <span className="text-[11px] text-text2">{h.total}</span>
                  <div className="w-full max-w-[44px] rounded-t bg-[var(--fix)] opacity-80" style={{ height: (h.total / top) * 80 + '%' }} />
                  <span className="text-[11px] text-muted">{h.month}</span>
                </div>
              );
            })}
          </div>
          <Note>サポートのコスト＝問い合わせ件数×1件{COST_PER_INQUIRY}万円。直接測った調査がないため推計（仮値）。</Note>
        </Card>

        <Card className="flex flex-col gap-3">
          <H2>ボトルネック（工程別の平均待ち日数）</H2>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={waits} margin={{ top: 20, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="var(--line2)" vertical={false} />
                <XAxis dataKey="stage" stroke="var(--line3)" tickLine={false} />
                <YAxis stroke="var(--line3)" tickLine={false} unit="日" width={40} domain={[0, 5]} />
                <Tooltip formatter={(v: number) => v.toFixed(1) + '日'} cursor={{ fill: 'var(--surface2)' }} />
                <Bar isAnimationActive={false} dataKey="avgWaitDays" name="平均待ち日数" maxBarSize={52} radius={[4, 4, 0, 0]}>
                  {waits.map((w) => <Cell key={w.stage} fill={w === bottleneck ? 'var(--danger)' : 'var(--line4)'} />)}
                  <LabelList dataKey="avgWaitDays" position="top" formatter={(v: number) => v.toFixed(1) + '日'} fill="var(--text2)" fontSize={12} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-[13px] text-text2">いちばんの詰まり：<b className="text-danger">{bottleneck.stage}（{bottleneck.avgWaitDays.toFixed(1)}日）</b>{id === 'A' && '。要件定義の待ちは、仕様の社内確認待ちと同じ原因'}</div>
          <Note>{id === 'C' ? '製品Cの待ち日数は発表資料の値。' : '待ち日数は仮値。'}</Note>
        </Card>

        <Card className="flex flex-col gap-3">
          <H2>進行中のリリース</H2>
          {rels.map((r) => {
            const sn = snapshot(r.id, s.month);
            const im = impactOf(r, sn.delayDays);
            return (
              <Link key={r.id} to={`/releases/${r.id}`} className="no-underline text-text rounded-xl border border-line2 p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-surface2">
                <span className="flex flex-col gap-1">
                  <span className="text-[15px] font-bold">{r.name}</span>
                  <span className="text-[13px] text-muted">リリース {md(r.planned)}{sn.delayDays > 0 ? ` → ${md(im.releaseDate)}（+${sn.delayDays}営業日）` : '（計画どおり）'}・{r.revenueNote}</span>
                </span>
                <StatusBadge s={sn.status} />
              </Link>
            );
          })}
          <H2>改善施策</H2>
          {imps.length === 0 && <div className="text-[13px] text-muted">この製品で進めている改善施策はありません。</div>}
          {imps.map((i) => (
            <div key={i.id} className="rounded-xl border border-line2 p-4 flex flex-col gap-1">
              <span className="text-sm font-bold">{i.label}</span>
              <span className="text-[13px] text-text2">{i.aim}</span>
              <span className="text-xs text-muted">11月に開始。<Link to="/review" className="text-accent">月次評価で答え合わせ</Link></span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
