import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../state';
import { dayIndex, impactOf, kpis, md, mixFor, monthLabel, prevMonth, productById, rippleFor, snapshot, yen } from '../lib/calc';
import { RELEASES } from '../data/releases';
import { MONTHS } from '../data/products';
import { Ev } from '../components/Evidence';
import type { Month } from '../types';

/**
 * ホーム（鉄道すごろくテーマ）。数字と判断の中身は標準のホームと同じで、見た目と言葉だけをボードゲーム風にする。
 * 製品＝路線、リリース＝終着駅、月＝ターン（サイコロ）、打ち手＝物件、判断が必要なこと＝イベントマス。
 */

const SQ = { earn: { word: '青マス', std: '稼ぐ', color: '#2F6FED' }, chased: { word: '黄マス', std: '追われる', color: '#F5B700' }, fix: { word: '赤マス', std: '直す', color: '#E03131' } };
type SqKind = keyof typeof SQ;

const HUB = { x: 450, y: 300 };
const ROUTES: Record<string, { pts: [number, number][]; labelDy: number }> = {
  A: { pts: [[450, 300], [340, 310], [240, 250], [140, 290], [110, 410]], labelDy: -48 },
  C: { pts: [[450, 300], [520, 220], [600, 150], [710, 115], [815, 150]], labelDy: 44 },
  B: { pts: [[450, 300], [530, 370], [630, 440], [740, 445], [815, 385]], labelDy: 40 },
};
const N_SQ = 16;

function sample(pts: [number, number][], n: number) {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  const at = (t: number) => {
    let d = t * total;
    for (let i = 0; i < seg.length; i++) {
      if (d <= seg[i] || i === seg.length - 1) {
        const f = Math.min(1, d / seg[i]);
        return { x: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, y: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f };
      }
      d -= seg[i];
    }
    return { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1] };
  };
  return { squares: Array.from({ length: n }, (_, i) => at((i + 1) / (n + 1))), at };
}

/** マスの色を、比率どおりの数だけ、決まった順で混ぜて並べる */
function colorsFor(earn: number, chased: number, seed: number): SqKind[] {
  const e = Math.round((N_SQ * earn) / 100), c = Math.round((N_SQ * chased) / 100);
  const list: SqKind[] = [...Array(e).fill('earn'), ...Array(c).fill('chased'), ...Array(Math.max(0, N_SQ - e - c)).fill('fix')];
  let x = seed;
  for (let i = list.length - 1; i > 0; i--) {
    x = (x * 1103515245 + 12345) % 2147483648;
    const j = x % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function Die({ face, rolling }: { face: number; rolling: boolean }) {
  const P: Record<number, [number, number][]> = {
    1: [[20, 20]], 2: [[11, 11], [29, 29]], 3: [[11, 11], [20, 20], [29, 29]],
    4: [[11, 11], [29, 11], [11, 29], [29, 29]], 5: [[11, 11], [29, 11], [20, 20], [11, 29], [29, 29]],
    6: [[11, 10], [29, 10], [11, 20], [29, 20], [11, 30], [29, 30]],
  };
  return (
    <svg width="44" height="44" viewBox="0 0 40 40" className={rolling ? 'rail-rolling' : ''} aria-hidden="true">
      <rect x="2" y="2" width="36" height="36" rx="8" fill="#fff" stroke="#2E2416" strokeWidth="3" />
      {P[face].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={face === 1 ? 5 : 3.4} fill={face === 1 ? '#E03131' : '#2E2416'} />)}
    </svg>
  );
}

function Train({ x, y, color, flip }: { x: number; y: number; color: string; flip: boolean }) {
  return (
    <g transform={`translate(${x},${y - 18}) scale(${flip ? -1 : 1},1)`}>
      <g className="rail-bob">
        <rect x="-16" y="-2" width="30" height="16" rx="4" fill={color} stroke="#2E2416" strokeWidth="2.5" />
        <rect x="-16" y="-10" width="13" height="10" rx="2" fill={color} stroke="#2E2416" strokeWidth="2.5" />
        <rect x="-13" y="-7" width="7" height="5" fill="#fff" />
        <rect x="8" y="-8" width="5" height="7" fill="#2E2416" />
        <path d="M14 10l6 4h-6Z" fill="#2E2416" />
        <circle cx="-9" cy="15" r="4" fill="#2E2416" /><circle cx="6" cy="15" r="4" fill="#2E2416" />
      </g>
    </g>
  );
}

function Hud({ label, std, ev, value, unit, sub, tone }: { label: string; std: string; ev: string; value: string; unit: string; sub?: string; tone?: 'minus' | 'blue' }) {
  return (
    <div className="rail-panel flex flex-col gap-0.5 px-4 py-3 min-w-0">
      <div className="text-[12px] text-muted"><b className="rail-title text-[14px] text-text">{label}</b>（{std}）</div>
      <div className={`rail-title text-[30px] leading-tight ${tone === 'minus' ? 'text-danger' : tone === 'blue' ? 'text-[#2F6FED]' : 'text-strong'}`}>
        {tone === 'minus' && '−'}<Ev k={ev}>{value}</Ev><span className="text-sm text-muted"> {unit}</span>
      </div>
      {sub && <div className="text-[11px] text-muted">{sub}</div>}
    </div>
  );
}

export default function HomeRail() {
  const { s, d } = useApp();
  const nav = useNavigate();
  const m = s.month;
  const k = kpis(m);
  const pm = prevMonth(m);
  const kp = pm ? kpis(pm) : null;
  const mix = mixFor(m);
  const turn = MONTHS.findIndex((x) => x.id === m) + 1;
  const next = MONTHS[turn]?.id as Month | undefined;
  const [face, setFace] = useState(3);
  const [rolling, setRolling] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); }, []);

  const roll = () => {
    if (!next || rolling) return;
    setRolling(true);
    let n = 0;
    timer.current = window.setInterval(() => {
      setFace(1 + Math.floor(Math.random() * 6));
      if (++n >= 8) {
        window.clearInterval(timer.current!);
        setRolling(false);
        d({ type: 'month', month: next });
      }
    }, 80);
  };

  // 月末の時点で、列車が終着駅までどこまで来たか（遅れた分だけ終着駅が遠のく）
  const monthEnd = `${m}-28`;
  const progress = (r: (typeof RELEASES)[number]) => {
    const sn = snapshot(r.id, m);
    const end = impactOf(r, sn.delayDays).releaseDate;
    const t = (dayIndex(monthEnd) - dayIndex(r.start)) / Math.max(1, dayIndex(end) - dayIndex(r.start));
    return Math.max(0.03, Math.min(0.97, t));
  };

  const events: { key: string; color: string; chip: string; title: string; body: string; to: string; action: string; done?: boolean }[] = [];
  for (const r of RELEASES) {
    const sn = snapshot(r.id, m);
    if (sn.status !== '要判断') continue;
    const im = impactOf(r, sn.delayDays);
    const p = productById(r.productId);
    events.push({ key: r.id, color: p.color, chip: `${p.name}線｜終着「${r.name}」駅`,
      title: `列車が${sn.delayDays}営業日の足止め！ 到着は${md(r.planned)}→${md(im.releaseDate)}、罰金${yen(im.total)}`,
      body: `追加の開発費 ${yen(im.extraDev)}＋売上の後ろ倒し ${yen(im.revenueShift)}。原因は仕様の社内確認待ち`,
      to: `/releases/${r.id}/measures`, action: '物件（打ち手）を見に行く', done: s.decided.some((x) => x.releaseId === r.id) });
  }
  for (const p of mix) {
    if (p.chased + p.fix < 75) continue;
    const rp = rippleFor(p.id, m);
    events.push({ key: 'p' + p.id, color: p.color, chip: `${p.name}線｜方針「${s.applied?.[p.id] ?? p.strategy}」`,
      title: `路線の${Math.round((p.chased + p.fix) / 10)}割が黄マスと赤マス（月${yen(p.fireCost)}が火消しに）`,
      body: `サポート・営業にも月${yen(rp.total)}の赤字が波及${rp.churn ? `。11月は解約 ${rp.churn}` : ''}`,
      to: `/products/${p.id}`, action: '路線を点検する' });
  }

  return (
    <div data-notr className="contents">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="rail-title text-sm text-accent">ターン {turn} ／ {MONTHS.length}</div>
          <h1 className="m-0 text-[30px] rail-title text-strong">鉄道すごろく ― {monthLabel(m)}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-muted">下線のある数字は、押すと計算の根拠が開きます</span>
          <Die face={face} rolling={rolling} />
          <button type="button" className="rail-btn px-6 min-h-12 text-[15px]" disabled={!next || rolling} onClick={roll}>
            {rolling ? 'コロコロ…' : next ? `サイコロを振る ▶ ${Number(next.slice(5))}月へ` : 'ゴール（最終ターン）'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3">
        <Hud label="今月の元手" std="開発投資" ev="invest" value={k.invest.toLocaleString()} unit="万円"
          sub={`青マスに ${yen(k.invest - k.fire)}・黄と赤マスに ${yen(k.fire)}`} />
        <Hud label="青マス率" std="稼ぐ仕事の比率" ev="earn" value={String(Math.round(k.earn))} unit="%" tone="blue"
          sub={kp ? `前のターン ${Math.round(kp.earn)}%` : '製品の平均'} />
        <Hud label="足止めの罰金" std="リリースの遅れの影響" ev="delay" value={k.delayImpact.toLocaleString()} unit="万円" tone="minus"
          sub={kp ? `前のターン −${yen(kp.delayImpact)}` : undefined} />
        <Hud label="赤字の波及" std="品質の波及コスト（月）" ev="ripple" value={k.ripple.toLocaleString()} unit="万円" tone="minus"
          sub={kp ? `前のターン −${yen(kp.ripple)}` : undefined} />
      </div>

      <div className="flex flex-col gap-[22px] wide:grid wide:grid-cols-[minmax(0,3fr)_minmax(360px,2fr)] wide:items-start">
        <section className="flex flex-col gap-3" aria-label="路線図">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="m-0 text-xl rail-title">路線図</h2>
            <span className="text-xs text-muted">路線＝製品、終着駅＝進行中のリリース。路線を押すと製品の画面へ、駅を押すとリリースの画面へ</span>
          </div>
          <div className="rail-panel overflow-x-auto p-2" style={{ background: '#9BD3F0' }}>
            <svg viewBox="0 40 900 500" className="w-full h-auto min-w-[640px] block" role="img"
              aria-label={mix.map((p) => `${p.name}線：青マス${p.earn}%・黄マス${p.chased}%・赤マス${p.fix}%`).join('、')}>
              {/* 島と飾り（オリジナル） */}
              <path d="M70 330C40 230 130 170 230 190C300 120 420 150 470 200C540 90 700 50 830 100C900 140 890 230 850 270C900 330 890 470 790 490C680 520 560 500 480 440C400 500 260 500 190 470C90 470 60 410 70 330Z"
                fill="#BFE39A" stroke="#2E2416" strokeWidth="3" />
              <path d="M300 420C330 400 380 405 400 430C380 455 320 455 300 420Z" fill="#9BD3F0" stroke="#2E2416" strokeWidth="2" />
              {[[600, 300], [640, 290], [680, 305]].map(([x, y], i) => <path key={i} d={`M${x - 22} ${y + 18}L${x} ${y - 20}L${x + 22} ${y + 18}Z`} fill="#8CB369" stroke="#2E2416" strokeWidth="2" />)}
              {[[200, 370], [225, 385], [380, 220], [740, 230], [770, 215], [560, 470]].map(([x, y], i) => (
                <g key={i}><rect x={x - 2} y={y} width="4" height="10" fill="#7A5230" /><circle cx={x} cy={y - 4} r="9" fill="#4F9D4A" stroke="#2E2416" strokeWidth="2" /></g>
              ))}

              {mix.map((p, pi) => {
                const route = ROUTES[p.id];
                const { squares, at } = sample(route.pts, N_SQ);
                const kinds = colorsFor(p.earn, p.chased, 7 + pi * 13);
                const r = RELEASES.find((x) => x.productId === p.id)!;
                const sn = snapshot(r.id, m);
                const pos = at(progress(r));
                const end = route.pts[route.pts.length - 1];
                const hot = p.chased + p.fix >= 75;
                return (
                  <g key={p.id}>
                    <g onClick={() => nav(`/products/${p.id}`)} className="cursor-pointer">
                      <polyline points={route.pts.map((q) => q.join(',')).join(' ')} fill="none" stroke="#2E2416" strokeWidth="14" strokeLinejoin="round" strokeLinecap="round" />
                      <polyline points={route.pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={p.color} strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" />
                      {squares.map((q, i) => (
                        <g key={i}>
                          <rect x={q.x - 11} y={q.y - 11} width="22" height="22" rx="5" fill={SQ[kinds[i]].color} stroke="#2E2416" strokeWidth="2.5" />
                          {kinds[i] === 'fix' && <text x={q.x} y={q.y + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">−</text>}
                          {kinds[i] === 'earn' && <text x={q.x} y={q.y + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">＋</text>}
                        </g>
                      ))}
                      <g transform={`translate(${route.pts[2][0] - 52},${route.pts[2][1] + route.labelDy - 14})`}>
                        <rect width="104" height="26" rx="13" fill="#fff" stroke="#2E2416" strokeWidth="2.5" />
                        <circle cx="15" cy="13" r="6" fill={p.color} stroke="#2E2416" strokeWidth="1.5" />
                        <text x="60" y="18" textAnchor="middle" fontSize="13" fontWeight="800" fill="#2E2416" className="rail-title">{p.name}線</text>
                      </g>
                      {hot && (
                        <g transform={`translate(${route.pts[2][0] + 104},${route.pts[2][1] + route.labelDy - 1})`}>
                          <rect x="-46" y="-12" width="92" height="22" rx="4" fill="#E03131" stroke="#2E2416" strokeWidth="2" />
                          <text y="4" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">赤マス注意</text>
                        </g>
                      )}
                    </g>
                    <g onClick={() => nav(`/releases/${r.id}`)} className="cursor-pointer">
                      <rect x={end[0] - 26} y={end[1] - 22} width="52" height="34" rx="6" fill="#fff" stroke="#2E2416" strokeWidth="3" />
                      <path d={`M${end[0] - 32} ${end[1] - 20}L${end[0]} ${end[1] - 40}L${end[0] + 32} ${end[1] - 20}Z`} fill={p.color} stroke="#2E2416" strokeWidth="3" strokeLinejoin="round" />
                      <rect x={end[0] - 7} y={end[1] - 6} width="14" height="18" fill="#2E2416" />
                      <g transform={`translate(${end[0] - 78},${end[1] + 18})`}>
                        <rect width="156" height="40" rx="6" fill="#2E2416" />
                        <text x="78" y="16" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">{r.name.length > 14 ? r.name.slice(0, 14) + '…' : r.name}駅</text>
                        <text x="78" y="32" textAnchor="middle" fontSize="12" fontWeight="800" fill={sn.delayDays > 0 ? '#FF8787' : '#8CE99A'}>
                          {sn.delayDays > 0 ? `${md(r.planned)}着予定 ＋${sn.delayDays}日` : `${md(r.planned)}着 予定どおり`}
                        </text>
                      </g>
                      <title>{`${p.name} ${r.name}（${sn.status}）`}</title>
                    </g>
                    <Train x={pos.x} y={pos.y} color={p.color} flip={end[0] < HUB.x} />
                  </g>
                );
              })}

              <g>
                <circle cx={HUB.x} cy={HUB.y} r="30" fill="#fff" stroke="#2E2416" strokeWidth="3.5" />
                <text x={HUB.x} y={HUB.y - 2} textAnchor="middle" fontSize="13" fontWeight="800" fill="#2E2416" className="rail-title">本社</text>
                <text x={HUB.x} y={HUB.y + 14} textAnchor="middle" fontSize="11" fontWeight="700" fill="#7A6A4E">出発駅</text>
              </g>
              <g transform="translate(16,500)">
                <rect width="372" height="28" rx="14" fill="#fff" stroke="#2E2416" strokeWidth="2.5" />
                {(Object.keys(SQ) as SqKind[]).map((key, i) => (
                  <g key={key} transform={`translate(${14 + i * 120},7)`}>
                    <rect width="14" height="14" rx="3" fill={SQ[key].color} stroke="#2E2416" strokeWidth="1.5" />
                    <text x="20" y="12" fontSize="12" fontWeight="700" fill="#2E2416">{SQ[key].word}＝{SQ[key].std}</text>
                  </g>
                ))}
              </g>
            </svg>
          </div>

          <div className="rail-panel px-5 py-4 flex flex-col gap-2" aria-label="今月の通帳">
            <div className="rail-title text-[15px]">今月の通帳</div>
            <table className="w-full text-[14px] border-collapse">
              <tbody>
                {[
                  { l: '今月の元手（開発投資）', v: `${k.invest.toLocaleString()}万円`, c: '' },
                  { l: '　└ 青マス（稼ぐ）に使えたお金', v: `${(k.invest - k.fire).toLocaleString()}万円`, c: 'text-[#2F6FED]' },
                  { l: '　└ 黄マス・赤マス（火消し）に消えたお金', v: `${k.fire.toLocaleString()}万円`, c: 'text-[#B07F00]' },
                  { l: '足止めの罰金（リリースの遅れの影響）', v: `−${k.delayImpact.toLocaleString()}万円`, c: 'text-danger' },
                  { l: '赤字の波及（品質の波及コスト）', v: `−${k.ripple.toLocaleString()}万円`, c: 'text-danger' },
                ].map((x) => (
                  <tr key={x.l} className="border-b border-dashed border-line3">
                    <td className="py-1.5 text-text2">{x.l}</td>
                    <td className={`py-1.5 text-right font-bold rail-title ${x.c}`}>{x.v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {s.decided.length > 0 && <div className="text-[13px] text-good font-bold">買った物件：{s.decided.map((x) => x.label).join('、')}</div>}
          </div>
        </section>

        <section className="flex flex-col gap-3" aria-label="イベントマス">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="m-0 text-xl rail-title">イベントマス</h2>
            <span className="text-xs text-muted">判断が必要なこと {events.length}件</span>
          </div>
          {events.length === 0 && <div className="rail-event px-4 py-4 text-sm">このターンにイベントはありません。</div>}
          {events.map((e) => (
            <Link key={e.key} to={e.to} className="rail-event no-underline text-text px-4 py-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="rail-title text-[13px] text-accent">{e.done ? '物件を買いました' : 'イベントマスに止まった！'}</span>
                <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-text2 whitespace-nowrap">
                  <span className="w-2.5 h-2.5 rounded-full inline-block border border-[#2E2416]" style={{ background: e.color }} />{e.chip}
                </span>
              </div>
              <div className="text-[15px] font-bold leading-snug">{e.title}</div>
              <div className="text-[13px] text-muted">{e.body}</div>
              <div className="self-end rail-btn px-4 py-1 text-[13px]">{e.action} ▶</div>
            </Link>
          ))}
          <div className="rail-panel px-4 py-3 text-xs text-muted flex flex-col gap-1">
            <div className="rail-title text-[14px] text-text">ことばの対応</div>
            <div>路線＝製品　終着駅＝進行中のリリース　列車＝開発の進み具合　ターン＝月</div>
            <div>青マス＝稼ぐ　黄マス＝追われる　赤マス＝直す　物件＝打ち手　イベントマス＝判断が必要なこと</div>
            <div>右上の「テーマ」で、いつでも標準の見た目に戻せます。</div>
          </div>
        </section>
      </div>
    </div>
  );
}
