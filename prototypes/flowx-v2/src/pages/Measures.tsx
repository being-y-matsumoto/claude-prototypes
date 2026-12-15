import { useState } from 'react';
import { useParams } from 'react-router-dom';
import ReleaseFrame from '../components/ReleaseFrame';
import { Badge, Btn, Card, H2, Note, ProductChip } from '../components/ui';
import { MEASURE_OPTIONS } from '../data/releases';
import { combos, md, productById, releaseById, yen } from '../lib/calc';
import { useApp, type Theme } from '../state';
import type { MeasureOption } from '../types';

const KANJI = ['一', '二', '三', '四'];
export const DECIDE_LABEL: Partial<Record<Theme, string>> = { war: 'この作戦でいく！', rail: 'この物件を買う！', sengoku: 'この策を下知する' };

/** テーマごとの打ち手のカード（作戦カード・物件・軍師の献策） */
function ThemedOption({ theme, o, i, on, toggle }: { theme: Theme; o: MeasureOption; i: number; on: boolean; toggle: () => void }) {
  const box = <input type="checkbox" checked={on} onChange={toggle} className="sr-only" />;
  if (theme === 'war') {
    return (
      <label className={`war-card cursor-pointer flex flex-col overflow-hidden transition-transform ${on ? 'outline outline-4 outline-[#E3C26B] -translate-y-1' : ''}`}>
        {box}
        <div className="flex items-center justify-between bg-[#2C2618] text-[#E3C26B] px-4 py-1.5 war-mono text-xs tracking-[0.15em]">
          <span>作戦カード No.{String(i + 1).padStart(2, '0')}</span>
          <span>{on ? '■ 選択中' : '□ 未選択'}</span>
        </div>
        <div className="px-4 py-3 flex flex-col gap-2">
          <div className="text-[16px] font-bold leading-snug">{o.label}</div>
          <div className="text-[13px] text-[#5A5038] leading-relaxed">{o.detail}</div>
          <div className="grid grid-cols-2 gap-2">
            <div className="border border-[#8C7A4A] px-2.5 py-1.5"><div className="text-[11px] text-[#7A6A40]">効果</div><div className="war-mono text-lg font-bold text-[#2F6B2A]">到着 −{o.reduceDays}日</div></div>
            <div className="border border-[#8C7A4A] px-2.5 py-1.5"><div className="text-[11px] text-[#7A6A40]">使う軍資金</div><div className="war-mono text-lg font-bold">{o.addedCost}万円</div></div>
          </div>
          <div className="bg-[#A0362B] text-[#FFF8DC] px-3 py-1.5 text-xs leading-relaxed"><b>代償：</b>{o.sideEffect}</div>
        </div>
        {on && <span className="war-stamp self-end mr-4 mb-3 text-[13px] text-[#A0362B]">発令候補</span>}
      </label>
    );
  }
  if (theme === 'rail') {
    return (
      <label className={`rail-event cursor-pointer flex flex-col overflow-hidden relative ${on ? 'outline outline-4 outline-offset-2 outline-[#D9480F]' : ''}`}>
        {box}
        <div className="bg-[#2F6FED] text-white px-4 py-2 flex items-center justify-between border-b-[3px] border-[#2E2416]">
          <span className="rail-title text-[13px]">物件 {i + 1}</span>
          <span className="rail-title text-[13px]">効き目：足止め −{o.reduceDays}日</span>
        </div>
        <div className="px-4 py-3 flex flex-col gap-2">
          <div className="rail-title text-[17px] leading-snug">{o.label}</div>
          <div className="text-[13px] text-muted leading-relaxed">{o.detail}</div>
          <div className="flex items-baseline justify-between border-t-2 border-dashed border-[#D9C190] pt-2">
            <span className="text-[13px] text-muted">買値</span>
            <span className="rail-title text-[26px]">{o.addedCost === 0 ? '0' : o.addedCost}<span className="text-sm text-muted">万円</span></span>
          </div>
          <div className="rounded-xl border-2 border-[#F5B700] bg-[#FFF6D6] px-3 py-1.5 text-xs leading-relaxed text-[#6B4A00]"><b>注意：</b>{o.sideEffect}</div>
        </div>
        {on && <span className="absolute -top-1 left-20 rotate-6 rounded-full bg-[#E03131] text-white rail-title text-sm px-3 py-1 border-[3px] border-[#2E2416]">購入予定</span>}
      </label>
    );
  }
  return (
    <label className={`sg-scroll cursor-pointer flex flex-col gap-2 px-5 py-4 relative ${on ? 'outline-4 outline outline-[#B0301C]' : ''}`}>
      {box}
      <div className="sg-brush text-[15px] text-accent">軍師の献策　其の{KANJI[i]}</div>
      <div className="sg-brush text-[20px] leading-snug">{o.label}</div>
      <div className="text-[13px] text-muted leading-relaxed">{o.detail}</div>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-[14px]">
        <span>効き目：<b className="sg-brush text-[18px] text-[#3E6B48] font-normal">落城を{o.reduceDays}日早める</b></span>
        <span>費え：<b className="sg-brush text-[18px] font-normal">{o.addedCost}万円</b></span>
      </div>
      <div className="border-l-4 border-[#B0301C] pl-3 text-xs text-[#5A3A2A] leading-relaxed"><b>代償：</b>{o.sideEffect}</div>
      {on && <span className="sg-seal absolute top-3 right-4 text-[18px]">採用</span>}
    </label>
  );
}

function Row({ label, from, to, better }: { label: string; from: string; to: string; better: boolean | null }) {
  return (
    <div className="flex items-baseline justify-between gap-3 px-4 py-2.5 border-b border-line2 last:border-b-0">
      <span className="text-[13px] text-muted">{label}</span>
      <span className="flex items-baseline gap-2">
        <span className="text-[13px] text-muted">{from}</span><span className="text-muted" aria-hidden="true">→</span>
        <span className={`text-lg font-bold ${better === null ? '' : better ? 'text-good' : 'text-danger'}`}>{to}</span>
      </span>
    </div>
  );
}

function Slider({ label, value, min, max, step, unit, onChange, note }: { label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void; note: string }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="flex items-baseline justify-between gap-2 text-[13px]"><span className="text-text2">{label}</span><b className="text-base">{value.toLocaleString()}{unit}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--accent)]" aria-label={label} />
      <span className="text-[11px] text-muted">{note}</span>
    </label>
  );
}

export default function Measures() {
  const { id = 'a30' } = useParams();
  const { s, d } = useApp();
  const r = releaseById(id);
  const [sel, setSel] = useState<Record<string, string[]>>({});
  const [assume, setAssume] = useState<Record<string, { revenuePerMonth: number; costPerDay: number }>>({});
  if (!r) return <div>リリースが見つかりません</div>;
  const opts = MEASURE_OPTIONS.filter((o) => o.releaseId === id);
  const a = assume[id] ?? { revenuePerMonth: r.revenuePerMonth, costPerDay: r.costPerDay };
  const changed = a.revenuePerMonth !== r.revenuePerMonth || a.costPerDay !== r.costPerDay;
  const list = combos(r, a);
  const chosen = (sel[id] ?? []).slice().sort();
  const base = list.find((c) => c.ids.length === 0)!;
  const cur = list.find((c) => c.ids.join('+') === chosen.join('+'))!;
  const best = [...list].sort((x, y) => x.total - y.total)[0];
  const toggle = (oid: string) => setSel((x) => {
    const c = x[id] ?? [];
    return { ...x, [id]: c.includes(oid) ? c.filter((v) => v !== oid) : [...c, oid] };
  });
  const p = productById(r.productId);

  if (opts.length === 0) {
    return (
      <ReleaseFrame id={id} tab="measures" title="打ち手の試算">
        <Card><div className="text-sm text-muted">このリリースは計画どおりに進んでいるため、試算する打ち手はありません。</div></Card>
      </ReleaseFrame>
    );
  }

  return (
    <ReleaseFrame id={id} tab="measures" title="打ち手の試算">
      <div className="text-sm text-muted">打ち手を選ぶと、遅れ・追加の開発費・売上の後ろ倒し・リリース日がすぐに変わります（複数選べます）。前提の数字も動かせます。</div>
      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-[minmax(0,1fr)_380px] wide:items-start">
        <div className="flex flex-col gap-4">
          {DECIDE_LABEL[s.theme] ? (
            <div role="group" aria-label="打ち手" data-notr className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(300px,1fr))]">
              {opts.map((o, i) => <ThemedOption key={o.id} theme={s.theme} o={o} i={i} on={chosen.includes(o.id)} toggle={() => toggle(o.id)} />)}
            </div>
          ) : (
          <div role="group" aria-label="打ち手" className="grid gap-2.5 grid-cols-[repeat(auto-fit,minmax(300px,1fr))]">
            {opts.map((o) => {
              const on = chosen.includes(o.id);
              return (
                <label key={o.id} className={`rounded-xl border p-[18px] flex gap-3 cursor-pointer ${on ? 'border-accent bg-sel' : 'border-line2 bg-surface hover:bg-surface2'}`}>
                  <input type="checkbox" checked={on} onChange={() => toggle(o.id)} className="mt-1 w-[18px] h-[18px] accent-[var(--accent)]" />
                  <span className="flex flex-col gap-2">
                    <span className="text-[15px] font-bold">{o.label}</span>
                    <span className="text-[13px] text-text2 leading-relaxed">{o.detail}</span>
                    <span className="text-xs text-muted">遅れ −{o.reduceDays}日・費用 {yen(o.addedCost)}</span>
                    <span className="rounded-lg border border-wline px-2.5 py-1.5 text-xs text-warn leading-relaxed">引き換えにするもの：{o.sideEffect}</span>
                  </span>
                </label>
              );
            })}
          </div>
          )}

          <Card className="flex flex-col gap-3">
            <H2 right={changed && <button type="button" onClick={() => setAssume((x) => ({ ...x, [id]: { revenuePerMonth: r.revenuePerMonth, costPerDay: r.costPerDay } }))} className="bg-transparent border-0 text-[13px] text-accent">元に戻す</button>}>すべての組み合わせの比較</H2>
            <div className="overflow-x-auto">
              <table className="tbl">
                <thead><tr><th>打ち手</th><th>遅れ</th><th>追加の開発費</th><th>売上の後ろ倒し</th><th>影響の合計</th><th>リリース日</th></tr></thead>
                <tbody>
                  {[...list].sort((x, y) => x.total - y.total).map((c) => (
                    <tr key={c.ids.join('+') || 'none'} className={c.ids.join('+') === chosen.join('+') ? 'bg-sel' : ''}>
                      <td className="whitespace-normal min-w-[200px]"><span className="flex flex-wrap items-center gap-2">{c.label}{c === best && <Badge tone="good">影響がいちばん小さい</Badge>}</span></td>
                      <td>{c.delayDays}日</td>
                      <td>{yen(c.extraDev)}</td>
                      <td>{yen(c.revenueShift)}</td>
                      <td className="font-bold">{yen(c.total)}</td>
                      <td>{md(c.releaseDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Note>影響の合計＝追加の開発費＋売上の後ろ倒し。打ち手の「引き換えにするもの」は金額に入れていない（判断のときに一緒に見る）。</Note>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card pad="p-0" className="overflow-hidden">
            <div className="px-4 pt-4 pb-2 text-sm font-bold flex items-center gap-2"><ProductChip id={p.id} name={p.name} /> 現状 → 実施後</div>
            <Row label="遅れ" from={`${base.delayDays}日`} to={`${cur.delayDays}日`} better={cur.delayDays === base.delayDays ? null : cur.delayDays < base.delayDays} />
            <Row label="リリース日" from={md(base.releaseDate)} to={md(cur.releaseDate)} better={cur.releaseDate === base.releaseDate ? null : cur.releaseDate < base.releaseDate} />
            <Row label="追加の開発費" from={yen(base.extraDev)} to={yen(cur.extraDev)} better={cur.extraDev === base.extraDev ? null : cur.extraDev < base.extraDev} />
            <Row label="売上の後ろ倒し" from={yen(base.revenueShift)} to={yen(cur.revenueShift)} better={cur.revenueShift === base.revenueShift ? null : cur.revenueShift < base.revenueShift} />
            <Row label="影響の合計" from={yen(base.total)} to={yen(cur.total)} better={cur.total === base.total ? null : cur.total < base.total} />
            <div className="p-4 flex flex-col gap-2">
              {chosen.includes('andon') && <div className="rounded-lg border border-wline px-3 py-2 text-xs text-warn">製品Bの法改正対応（3/31 必達）の余裕が 5日→1日 になります</div>}
              <Btn primary disabled={chosen.length === 0} className="w-full"
                onClick={() => d({ type: 'decide', measure: { id: `m-${id}-${chosen.join('+')}`, releaseId: id, optionIds: chosen, label: cur.label, delayDays: cur.delayDays, extraDev: cur.extraDev, revenueShift: cur.revenueShift, releaseDate: cur.releaseDate } })}>
                <span data-notr>{DECIDE_LABEL[s.theme] ?? 'この打ち手に決める'}</span>
              </Btn>
              {chosen.length === 0 && <div className="text-xs text-muted">打ち手を1つ以上選ぶと決められます</div>}
            </div>
          </Card>

          <Card className="flex flex-col gap-4">
            <H2>前提を動かす</H2>
            {r.revenuePerMonth > 0 && (
              <Slider label="期待売上（月）" value={a.revenuePerMonth} min={0} max={600} step={50} unit="万円"
                onChange={(v) => setAssume((x) => ({ ...x, [id]: { ...a, revenuePerMonth: v } }))} note={`初期値 ${r.revenuePerMonth}万円：${r.revenueNote}`} />
            )}
            <Slider label="遅れ1日あたりの開発費" value={a.costPerDay} min={10} max={40} step={0.1} unit="万円"
              onChange={(v) => setAssume((x) => ({ ...x, [id]: { ...a, costPerDay: Math.round(v * 10) / 10 } }))} note={`初期値 ${r.costPerDay}万円：${r.costPerDayNote}`} />
            <div className="rounded-lg bg-surface2 px-3 py-2.5 text-[13px]">
              この前提で影響がいちばん小さいのは <b className="text-accent">{best.label}</b>（{yen(best.total)}）
            </div>
          </Card>
        </div>
      </div>

      <H2>登録済みの12月の打ち手</H2>
      <Card pad="p-0" className="overflow-hidden">
        {s.decided.length === 0 ? <div className="p-5 text-sm text-muted">まだ登録されていません。</div> : (
          <ul className="list-none m-0 p-0">
            {s.decided.map((m) => {
              const mr = releaseById(m.releaseId);
              return (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-line2 last:border-b-0">
                  <span className="flex flex-wrap items-center gap-3">
                    <ProductChip id={mr.productId} name={productById(mr.productId).name} />
                    <span className="text-[13px] text-muted">{mr.name}</span>
                    <span className="text-sm font-bold">{m.label}</span>
                    <span className="text-[13px] text-muted">遅れ {m.delayDays}日・リリース {md(m.releaseDate)}・影響 {yen(m.extraDev + m.revenueShift)}</span>
                  </span>
                  <Btn onClick={() => d({ type: 'undecide', id: m.id })}>取り消す</Btn>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </ReleaseFrame>
  );
}
