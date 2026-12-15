import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../state';
import { impactOf, kpis, md, mixFor, monthLabel, prevMonth, productById, rippleFor, snapshot, yen, diffYen } from '../lib/calc';
import { RELEASES } from '../data/releases';
import { MONTHS } from '../data/products';
import { Ev } from '../components/Evidence';
import type { Month, Strategy } from '../types';

/**
 * ホーム（作戦司令室テーマ）。数字と判断の中身は標準のホームと同じで、見た目と言葉だけを戦略ゲーム風にする。
 * 製品＝領地、人＝部隊、月＝ターン、判断が必要なこと＝軍議、打ち手＝作戦。
 */

const STRAT_WORD: Record<Strategy, string> = { 伸ばす: '進軍', 守る: '防衛', 終わらせる: '撤退' };
const FORCE = { earn: { word: '攻略', std: '稼ぐ', color: '#4F7A3A' }, chased: { word: '防戦', std: '追われる', color: '#D08A2E' }, fix: { word: '修繕', std: '直す', color: '#B2453B' } };

// ---- 六角形の地図 ----
const R = 30;
const COLS = 13;
const ROWS = 8;
const W = Math.sqrt(3) * R;
const MAP_W = W * COLS + W / 2 + 8;
const MAP_H = R * 1.5 * (ROWS - 1) + R * 2 + 8;
const SEEDS: Record<string, { col: number; row: number }> = { A: { col: 3, row: 4 }, B: { col: 9, row: 6 }, C: { col: 9, row: 1 } };
const HEX_PER_PERSON = 3;

interface Hex { col: number; row: number; x: number; y: number; owner?: string; kind?: keyof typeof FORCE }

function center(col: number, row: number) {
  return { x: 4 + W * (col + 0.5 * (row & 1)) + W / 2, y: 4 + R + row * R * 1.5 };
}
function hexPath(x: number, y: number, r = R - 1.2) {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 30);
    return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
  });
  return `M${pts.join('L')}Z`;
}

function buildMap(people: Record<string, number>, mix: Record<string, { earn: number; chased: number; fix: number }>) {
  const hexes: Hex[] = [];
  for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) hexes.push({ col, row, ...center(col, row) });
  const quota: Record<string, number> = Object.fromEntries(Object.entries(people).map(([k, v]) => [k, v * HEX_PER_PERSON]));
  const seedXY = Object.fromEntries(Object.entries(SEEDS).map(([k, v]) => [k, center(v.col, v.row)]));
  const dist = (h: Hex, id: string) => Math.hypot(h.x - seedXY[id].x, h.y - seedXY[id].y);
  // 各領地が順番に、自分の拠点に近いマスを取っていく
  let progress = true;
  while (progress) {
    progress = false;
    for (const id of Object.keys(quota)) {
      if (quota[id] <= 0) continue;
      let best: Hex | null = null;
      for (const h of hexes) if (!h.owner && (!best || dist(h, id) < dist(best, id))) best = h;
      if (best) { best.owner = id; quota[id]--; progress = true; }
    }
  }
  // 領地の中を、拠点に近い順に「攻略・防戦・修繕」で塗る（力の使われ方の比率どおり）
  for (const id of Object.keys(people)) {
    const own = hexes.filter((h) => h.owner === id).sort((a, b) => dist(a, id) - dist(b, id));
    const n = own.length;
    const earnN = Math.round((n * mix[id].earn) / 100);
    const chasedN = Math.round((n * mix[id].chased) / 100);
    own.forEach((h, i) => { h.kind = i < earnN ? 'earn' : i < earnN + chasedN ? 'chased' : 'fix'; });
  }
  // 領地の境界線（隣のマスの持ち主が違う辺）
  const borders: string[] = [];
  const at = (x: number, y: number) => hexes.find((h) => Math.abs(h.x - x) < 2 && Math.abs(h.y - y) < 2);
  for (const h of hexes) {
    if (!h.owner) continue;
    for (let i = 0; i < 6; i++) {
      const n = (Math.PI / 180) * (60 * i);
      const nb = at(h.x + W * Math.cos(n), h.y + W * Math.sin(n));
      if (nb?.owner === h.owner) continue;
      const a1 = (Math.PI / 180) * (60 * i - 30), a2 = (Math.PI / 180) * (60 * i + 30);
      borders.push(`M${(h.x + R * Math.cos(a1)).toFixed(1)},${(h.y + R * Math.sin(a1)).toFixed(1)}L${(h.x + R * Math.cos(a2)).toFixed(1)},${(h.y + R * Math.sin(a2)).toFixed(1)}`);
    }
  }
  return { hexes, seedXY, borders: borders.join('') };
}

function Fort({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x - 12},${y - 14})`} aria-hidden="true">
      <path d="M0 26V8h4V4h4v4h8V4h4v4h4v18Z" fill="#EDE3C4" stroke="#2C2618" strokeWidth="1.6" />
      <rect x="9" y="16" width="6" height="10" fill="#2C2618" />
      <path d="M12 4V-6" stroke="#2C2618" strokeWidth="1.4" />
      <path d="M12 -6h9l-3 3 3 3h-9Z" fill={color} stroke="#2C2618" strokeWidth="1" />
    </g>
  );
}

/** 部隊のコマ（四角に×の、一般的な歩兵の記号） */
function Unit({ x, y, n, color }: { x: number; y: number; n: number; color: string }) {
  return (
    <g transform={`translate(${x - 22},${y - 13})`} aria-hidden="true">
      <rect width="44" height="26" rx="2" fill="#EDE3C4" stroke="#2C2618" strokeWidth="1.6" />
      <rect width="5" height="26" fill={color} stroke="#2C2618" strokeWidth="1" />
      <path d="M9 4L21 22M21 4L9 22" stroke="#2C2618" strokeWidth="1.4" />
      <text x="34" y="18" textAnchor="middle" fontSize="13" fontWeight="700" fill="#2C2618" className="war-mono">{n}</text>
    </g>
  );
}

function Hud({ label, std, ev, value, unit, sub, danger }: { label: string; std: string; ev: string; value: string; unit: string; sub?: string; danger?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5 px-4 py-3 min-w-0">
      <div className="text-[12px] text-muted"><b className="text-accent war-title text-[13px]">{label}</b>（{std}）</div>
      <div className={`war-mono text-[28px] leading-tight ${danger ? 'text-danger' : 'text-strong'}`}>
        <Ev k={ev}>{value}</Ev><span className="text-sm text-muted"> {unit}</span>
      </div>
      {sub && <div className="text-[11px] text-muted">{sub}</div>}
    </div>
  );
}

export default function HomeWar() {
  const { s, d } = useApp();
  const nav = useNavigate();
  const m = s.month;
  const k = kpis(m);
  const pm = prevMonth(m);
  const kp = pm ? kpis(pm) : null;
  const mix = mixFor(m);
  const turn = MONTHS.findIndex((x) => x.id === m) + 1;
  const next = MONTHS[turn]?.id as Month | undefined;

  const { hexes, seedXY, borders } = useMemo(() => buildMap(
    Object.fromEntries(mix.map((p) => [p.id, p.people])),
    Object.fromEntries(mix.map((p) => [p.id, { earn: p.earn, chased: p.chased, fix: p.fix }])),
  ), [m]); // eslint-disable-line react-hooks/exhaustive-deps

  // 軍議（判断が必要なこと）。標準のホームと同じ条件
  const orders: { key: string; color: string; chip: string; title: string; body: string; to: string; action: string; done?: boolean }[] = [];
  for (const r of RELEASES) {
    const sn = snapshot(r.id, m);
    if (sn.status !== '要判断') continue;
    const im = impactOf(r, sn.delayDays);
    const p = productById(r.productId);
    orders.push({ key: r.id, color: p.color, chip: `${p.name}領｜攻略目標「${r.name}」`,
      title: `到着が${sn.delayDays}営業日遅れる。${md(r.planned)}→${md(im.releaseDate)}、損害は${yen(im.total)}`,
      body: `追加の開発費 ${yen(im.extraDev)}＋売上の後ろ倒し ${yen(im.revenueShift)}。足止めの主因は仕様の社内確認待ち`,
      to: `/releases/${r.id}/measures`, action: '作戦を立てる', done: s.decided.some((x) => x.releaseId === r.id) });
  }
  for (const p of mix) {
    if (p.chased + p.fix < 75) continue;
    const rp = rippleFor(p.id, m);
    const st = s.applied?.[p.id] ?? p.strategy;
    orders.push({ key: 'p' + p.id, color: p.color, chip: `${p.name}領｜方針「${STRAT_WORD[st]}」（${st}）`,
      title: `部隊の${Math.round((p.chased + p.fix) / 10)}割が防戦と修繕に釘付け（月${yen(p.fireCost)}）`,
      body: `サポート・営業にも月${yen(rp.total)}の損害が波及${rp.churn ? `。11月は解約 ${rp.churn}` : ''}`,
      to: `/products/${p.id}`, action: '領地を偵察する' });
  }

  const log: { t: string; text: string; tone?: 'danger' | 'good' }[] = [];
  for (const p of mix) log.push({ t: p.name, text: `部隊${p.people}名。攻略 ${p.earn}%・防戦 ${p.chased}%・修繕 ${p.fix}%`, tone: p.chased + p.fix >= 75 ? 'danger' : undefined });
  for (const r of RELEASES) {
    const sn = snapshot(r.id, m);
    if (sn.delayDays > 0) log.push({ t: productById(r.productId).name, text: `「${r.name}」の到着が${sn.delayDays}日遅れる見込み`, tone: 'danger' });
  }
  for (const x of s.decided) log.push({ t: '作戦', text: `${x.label} を発令済み`, tone: 'good' });
  log.push({ t: '波及', text: `品質の損害がサポート・営業に月${yen(k.ripple)}` });

  return (
    <div data-notr className="contents">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="war-mono text-xs text-accent tracking-[0.2em]">TURN {String(turn).padStart(2, '0')} ／ {MONTHS.length}</div>
          <h1 className="m-0 text-[28px] war-title text-strong">作戦司令室 ― {monthLabel(m)}の戦況</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-muted">下線のある数字は、押すと計算の根拠が開きます</span>
          <button type="button" className="war-btn px-5 min-h-11 text-sm" disabled={!next}
            onClick={() => next && d({ type: 'month', month: next })}>
            {next ? `ターン終了 ▶ ${Number(next.slice(5))}月へ` : '最終ターン'}
          </button>
        </div>
      </div>

      <div className="war-panel grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] divide-x divide-line3 overflow-hidden">
        <Hud label="軍資金" std="今月の開発投資" ev="invest" value={k.invest.toLocaleString()} unit="万円"
          sub={`うち防戦と修繕 ${yen(k.fire)}${kp ? `（前ターン ${diffYen(k.fire - kp.fire)}）` : ''}`} />
        <Hud label="攻略にあてた力" std="稼ぐ仕事の比率" ev="earn" value={String(Math.round(k.earn))} unit="%"
          sub={kp ? `前ターン ${Math.round(kp.earn)}%` : '製品の平均'} />
        <Hud label="遅れの損害" std="リリースの遅れの影響" ev="delay" value={k.delayImpact.toLocaleString()} unit="万円" danger
          sub={kp ? `前ターン ${yen(kp.delayImpact)}` : undefined} />
        <Hud label="波及の損害" std="品質の波及コスト（月）" ev="ripple" value={k.ripple.toLocaleString()} unit="万円" danger
          sub={kp ? `前ターン ${yen(kp.ripple)}` : undefined} />
        <div className="flex flex-col justify-center gap-1 px-4 py-3">
          <div className="text-[12px] text-muted"><b className="text-accent war-title text-[13px]">未決の軍議</b>（判断が必要なこと）</div>
          <div className="war-mono text-[28px] leading-tight text-strong">{orders.filter((o) => !o.done).length}<span className="text-sm text-muted"> 件</span></div>
        </div>
      </div>

      <div className="flex flex-col gap-[22px] wide:grid wide:grid-cols-[minmax(0,3fr)_minmax(360px,2fr)] wide:items-start">
        <section className="flex flex-col gap-3" aria-label="戦況図">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="m-0 text-lg war-title text-strong">戦況図</h2>
            <span className="text-xs text-muted">領地＝製品、マス1つ＝部隊0.33名分。領地を押すと製品の画面へ、砦を押すとリリースの画面へ</span>
          </div>
          <div className="war-map p-2 overflow-x-auto">
            <svg viewBox={`0 0 ${MAP_W} ${MAP_H + 6}`} className="w-full h-auto min-w-[640px] block" role="img"
              aria-label={mix.map((p) => `${p.name}：攻略${p.earn}%・防戦${p.chased}%・修繕${p.fix}%`).join('、')}>
              <defs>
                <pattern id="war-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <path d="M0 0V6" stroke="#3B3324" strokeWidth="1.2" opacity=".35" />
                </pattern>
              </defs>
              {hexes.map((h) => {
                const own = h.owner ? mix.find((p) => p.id === h.owner)! : null;
                return (
                  <g key={`${h.col}-${h.row}`} onClick={own ? () => nav(`/products/${own.id}`) : undefined} className={own ? 'cursor-pointer' : ''}>
                    <path d={hexPath(h.x, h.y)} fill={h.kind ? FORCE[h.kind].color : 'transparent'} fillOpacity={h.kind ? 0.8 : 0}
                      stroke="#3B3324" strokeOpacity={own ? 0.75 : 0.22} strokeWidth={own ? 1.3 : 1} />
                    {h.kind === 'fix' && <path d={hexPath(h.x, h.y)} fill="url(#war-hatch)" />}
                  </g>
                );
              })}
              <path d={borders} stroke="#2C2618" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              {mix.map((p) => {
                const c = seedXY[p.id];
                const st = s.applied?.[p.id] ?? p.strategy;
                const rels = RELEASES.filter((r) => r.productId === p.id);
                const hot = p.chased + p.fix >= 75;
                return (
                  <g key={p.id}>
                    {hot && <circle cx={c.x} cy={c.y} r={R * 2.6} fill="none" stroke="#B2453B" strokeWidth="3" strokeDasharray="6 5" className="war-pulse" />}
                    <g transform={`translate(${c.x - 58},${c.y - R * 1.5 - 34})`} onClick={() => nav(`/products/${p.id}`)} className="cursor-pointer">
                      <rect width="116" height="30" rx="3" fill="#2C2618" stroke={p.color} strokeWidth="2" />
                      <text x="58" y="13" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFF8DC">{p.name}領</text>
                      <text x="58" y="25" textAnchor="middle" fontSize="10" fill="#E3C26B">方針：{STRAT_WORD[st]}（{st}）</text>
                    </g>
                    <Unit x={c.x - 30} y={c.y + 4} n={p.people} color={p.color} />
                    {rels.map((r, i) => {
                      const sn = snapshot(r.id, m);
                      const fx = c.x + 34 + i * 10, fy = c.y + 8;
                      return (
                        <g key={r.id} onClick={(e) => { e.stopPropagation(); nav(`/releases/${r.id}`); }} className="cursor-pointer">
                          <Fort x={fx} y={fy} color={p.color} />
                          <g transform={`translate(${fx - 30},${fy + 16})`}>
                            <rect width="60" height="18" rx="2" fill={sn.delayDays > 0 ? '#B2453B' : '#4F7A3A'} />
                            <text x="30" y="13" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFF8DC" className="war-mono">
                              {sn.delayDays > 0 ? `+${sn.delayDays}日` : '予定どおり'}
                            </text>
                          </g>
                          <title>{`${p.name} ${r.name}（${sn.status}）`}</title>
                        </g>
                      );
                    })}
                  </g>
                );
              })}
              <g transform={`translate(10,${MAP_H - 22})`}>
                <rect width="330" height="24" rx="3" fill="#2C2618" opacity=".88" />
                {(Object.keys(FORCE) as (keyof typeof FORCE)[]).map((key, i) => (
                  <g key={key} transform={`translate(${10 + i * 105},6)`}>
                    <rect width="12" height="12" fill={FORCE[key].color} />
                    <text x="18" y="11" fontSize="11" fill="#FFF8DC">{FORCE[key].word}（{FORCE[key].std}）</text>
                  </g>
                ))}
              </g>
            </svg>
          </div>
          <div className="war-panel px-4 py-3 flex flex-col gap-1.5" aria-label="戦況報告">
            <div className="text-[13px] war-title text-accent">戦況報告　<span className="war-mono text-[11px] text-muted">11/30 06:00 受信</span></div>
            <ul className="list-none m-0 p-0 flex flex-col gap-1 war-mono text-[13px]">
              {log.map((l, i) => (
                <li key={i} className={l.tone === 'danger' ? 'text-danger' : l.tone === 'good' ? 'text-good' : 'text-text2'}>
                  <span className="text-muted">&gt; [{l.t}]</span> {l.text}
                </li>
              ))}
              <li className="text-accent"><span className="war-cursor">▌</span></li>
            </ul>
          </div>
        </section>

        <section className="flex flex-col gap-3" aria-label="軍議">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="m-0 text-lg war-title text-strong">軍議</h2>
            <span className="text-xs text-muted">判断が必要なこと {orders.length}件</span>
          </div>
          {orders.length === 0 && <div className="war-card px-4 py-4 text-sm">このターンに軍議はありません。</div>}
          {orders.map((o) => (
            <Link key={o.key} to={o.to} className="war-card no-underline px-4 py-3.5 flex flex-col gap-2 transition-transform">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#5B4A22]">
                  <span className="w-2.5 h-2.5 inline-block border border-[#2C2618]" style={{ background: o.color }} />{o.chip}
                </span>
                {o.done
                  ? <span className="war-stamp whitespace-nowrap text-[11px] text-[#2F6B2A]">発令済み</span>
                  : <span className="war-stamp whitespace-nowrap text-[11px] text-[#A0362B]">要決裁</span>}
              </div>
              <div className="text-[15px] font-bold leading-snug">{o.title}</div>
              <div className="text-[13px] text-[#5A5038]">{o.body}</div>
              <div className="self-end text-[13px] font-bold text-[#7A5A12]">{o.action} ▶</div>
            </Link>
          ))}
          <div className="war-panel px-4 py-3 text-xs text-muted flex flex-col gap-1">
            <div className="text-[13px] war-title text-accent">用語の対応</div>
            <div>領地＝製品　部隊＝開発メンバー　ターン＝月　砦＝進行中のリリース</div>
            <div>攻略＝稼ぐ　防戦＝追われる　修繕＝直す　進軍・防衛・撤退＝伸ばす・守る・終わらせる</div>
            <div>右上の「テーマ」で、いつでも標準の見た目に戻せます。</div>
          </div>
        </section>
      </div>
    </div>
  );
}
