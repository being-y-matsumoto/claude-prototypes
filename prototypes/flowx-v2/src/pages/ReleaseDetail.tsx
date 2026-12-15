import { useNavigate, useParams } from 'react-router-dom';
import { ReleaseHero } from '../components/ThemeHero';
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ReleaseFrame from '../components/ReleaseFrame';
import { Btn, Card, H2, Note } from '../components/ui';
import { Ev } from '../components/Evidence';
import { CAUSE_COLORS, B_SLACK_DAYS } from '../data/releases';
import { evmIndex, impactOf, md, releaseById, snapshot, yen } from '../lib/calc';
import { useApp } from '../state';

function Stat({ label, from, to, ev, note, bad }: { label: string; from: string; to: React.ReactNode; ev: string; note: string; bad: boolean }) {
  return (
    <div className="flex flex-col gap-1 p-4 min-w-0">
      <div className="text-[13px] text-muted">{label}</div>
      <div className="flex items-baseline flex-wrap gap-2">
        <span className="text-[15px] text-muted">{from}</span><span className="text-muted" aria-hidden="true">→</span>
        <Ev k={ev} className={`text-[24px] font-bold ${bad ? 'text-danger' : 'text-good'}`}>{to}</Ev>
      </div>
      <div className="text-xs text-muted">{note}</div>
    </div>
  );
}

export default function ReleaseDetail() {
  const { id = 'a30' } = useParams();
  const { s } = useApp();
  const nav = useNavigate();
  const r = releaseById(id);
  if (!r) return <div>リリースが見つかりません</div>;
  const sn = snapshot(id, s.month);
  const im = impactOf(r, sn.delayDays);
  const e = evmIndex(r);
  const total = r.causes.reduce((n, c) => n + c.days, 0);
  const tone = (v: number) => (v < 0.95 ? 'text-danger' : v < 1 ? 'text-warn' : 'text-good');
  const top = r.causes[0]?.label;
  const repeat = top ? r.past.filter((p) => [...p.causes].sort((a, b) => b.days - a.days)[0].label === top).length : 0;

  return (
    <ReleaseFrame id={id} tab="detail" title="リリースの遅れと原因">
      <ReleaseHero id={id} />
      <Card pad="p-0" className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] divide-x divide-line2 overflow-hidden">
        <Stat label="開発費（計画→見込み）" from={yen(r.bac)} to={yen(r.bac + im.extraDev)} ev={`dev:${id}`} note={sn.delayDays > 0 ? `追加 ${yen(im.extraDev)}` : '計画どおり'} bad={im.extraDev > 0} />
        <Stat label="リリース日（計画→見込み）" from={md(r.planned)} to={md(im.releaseDate)} ev={`date:${id}`} note={sn.delayDays > 0 ? `+${sn.delayDays}営業日（暦日で${im.calDays}日）` : id === 'b27' ? `3/31 必達。余裕 ${B_SLACK_DAYS}営業日` : '計画どおり'} bad={sn.delayDays > 0} />
        {r.revenuePerMonth > 0 ? (
          <Stat label="売上の後ろ倒し" from={`月${yen(r.revenuePerMonth)}`} to={yen(im.revenueShift)} ev={`shift:${id}`} note={r.revenueNote} bad={im.revenueShift > 0} />
        ) : (
          <div className="flex flex-col gap-1 p-4"><div className="text-[13px] text-muted">売上への影響</div><div className="text-[15px] font-bold">{r.revenueNote}</div></div>
        )}
      </Card>

      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-[minmax(0,1fr)_260px] wide:items-start">
        <Card className="flex flex-col gap-3">
          <H2>計画した開発費と実際（累計・万円）</H2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={r.evm} margin={{ top: 16, right: 16, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="var(--line2)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--line3)" tickLine={false} />
                <YAxis stroke="var(--line3)" tickLine={false} width={52} tickFormatter={(v) => v.toLocaleString()} />
                <Tooltip formatter={(v: number) => yen(v)} />
                <Legend />
                <ReferenceLine x="11月" stroke="var(--muted)" strokeDasharray="2 3" label={{ value: '今日', fill: 'var(--muted)', fontSize: 12, position: 'top' }} />
                <Line isAnimationActive={false} name="計画" dataKey="pv" stroke="#9AA3B2" strokeWidth={2} dot={false} connectNulls />
                <Line isAnimationActive={false} name="出来高" dataKey="ev" stroke="var(--accent)" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line isAnimationActive={false} name="実コスト" dataKey="ac" stroke="#F2A541" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line isAnimationActive={false} name="見込み" dataKey="forecast" stroke="#F2A541" strokeWidth={2} strokeDasharray="6 5" dot={false} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <div className="grid gap-3 grid-cols-2 wide:grid-cols-1">
          <Card pad="p-[18px]" className="flex flex-col gap-1">
            <div className="text-[13px] text-muted">予定に対する進み具合</div>
            <Ev k={`evm:${id}`} className={`text-[28px] font-bold ${tone(e.spi)}`}>{e.spi.toFixed(2)}</Ev>
            <div className="text-[13px] text-text2">{e.spi < 1 ? `予定の${Math.round(e.spi * 100)}%しか進んでいない` : '予定どおり進んでいる'}</div>
          </Card>
          <Card pad="p-[18px]" className="flex flex-col gap-1">
            <div className="text-[13px] text-muted">お金の効率</div>
            <Ev k={`evm:${id}`} className={`text-[28px] font-bold ${tone(e.cpi)}`}>{e.cpi.toFixed(2)}</Ev>
            <div className="text-[13px] text-text2">{e.cpi < 1 ? `100万円で${Math.round(e.cpi * 100)}万円分しか進んでいない` : '計画どおりの効率'}</div>
          </Card>
        </div>
      </div>

      {total > 0 ? (
        <Card className="flex flex-col gap-4">
          <H2 right={<span className="text-2xl font-bold text-danger">+{total}営業日</span>}>遅れの内訳</H2>
          <div className="flex h-9 rounded-lg overflow-hidden gap-[2px]" role="img" aria-label={r.causes.map((c) => `${c.label} ${c.days}日`).join('、')}>
            {r.causes.map((c) => (
              <div key={c.label} className="flex items-center pl-2.5 text-[13px] font-bold whitespace-nowrap overflow-hidden" style={{ width: (c.days / total) * 100 + '%', background: CAUSE_COLORS[c.label], color: '#14110C' }}>{c.label} {c.days}日</div>
            ))}
          </div>
          <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(260px,1fr))]">
            {r.causes.map((c) => (
              <div key={c.label} className="rounded-xl border border-line2 p-[18px] flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-bold"><span className="w-2.5 h-2.5 rounded-[3px] inline-block" style={{ background: CAUSE_COLORS[c.label] }} />{c.label}</span>
                  <span className="text-lg font-bold">{c.days}日</span>
                </div>
                <div className="text-[13px] text-text2 leading-relaxed">{c.note}</div>
                <div className="rounded-lg bg-surface2 px-3 py-2.5 text-xs text-muted leading-relaxed">
                  <div className="font-bold text-text2 mb-0.5">根拠：{c.evidence[0]}</div>
                  {c.evidence.slice(1).map((x) => <div key={x}>{x}</div>)}
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <Card><div className="text-sm text-muted">このリリースは計画どおりに進んでいて、遅れはありません。製品Bの法改正対応は3/31が必達のため、ほかのリリースに人を貸すと余裕（{B_SLACK_DAYS}営業日）が減ります。</div></Card>
      )}

      {r.past.length > 0 && (
        <Card className="flex flex-col gap-3">
          <H2>過去のリリースとの比較</H2>
          {repeat > 0 && <div className="rounded-lg border border-dline px-3.5 py-2.5 text-[13px]"><b className="text-danger">「{top}」は{repeat + 1}回続けて遅れの1位</b>。たまたまではなく、進め方の問題です。</div>}
          <div className="flex flex-col gap-2">
            {[...r.past, { name: r.name.split(' ')[0], when: '今回', delay: total, causes: r.causes }].map((p) => (
              <div key={p.name} className="grid grid-cols-[120px_minmax(0,1fr)_64px] gap-3 items-center text-[13px]">
                <span className="flex flex-col"><b>{p.name}</b><span className="text-xs text-muted">{p.when}</span></span>
                <div className="flex h-5 rounded overflow-hidden gap-[2px] bg-track" style={{ width: (p.delay / 14) * 100 + '%', minWidth: 40 }}>
                  {p.causes.map((c) => <div key={c.label} style={{ width: (c.days / p.delay) * 100 + '%', background: CAUSE_COLORS[c.label] }} title={`${c.label} ${c.days}日`} />)}
                </div>
                <span className="text-right font-bold">+{p.delay}日</span>
              </div>
            ))}
          </div>
          <Note>色は遅れの原因（上の内訳と同じ）。バーの長さは遅れの日数。</Note>
        </Card>
      )}

      {total > 0 && <div className="flex justify-end"><Btn primary onClick={() => nav(`/releases/${id}/measures`)}>打ち手を試算する</Btn></div>}
    </ReleaseFrame>
  );
}
