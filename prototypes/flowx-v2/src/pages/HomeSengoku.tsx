import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Delaunay } from 'd3-delaunay';
import { useApp } from '../state';
import { impactOf, kpis, md, mixFor, monthLabel, prevMonth, productById, rippleFor, snapshot, yen, diffYen } from '../lib/calc';
import { RELEASES } from '../data/releases';
import { MONTHS } from '../data/products';
import { Ev } from '../components/Evidence';
import type { Month, Strategy } from '../types';

/**
 * ホーム（戦国国盗りテーマ）。数字と判断の中身は標準のホームと同じで、見た目と言葉だけを歴史シミュレーション風にする。
 * 製品＝国、開発メンバー＝家臣、リリース＝攻め落とす城、月＝ターン、判断が必要なこと＝評定、打ち手＝策。
 */

const STRAT_WORD: Record<Strategy, string> = { 伸ばす: '攻める', 守る: '守る', 終わらせる: '兵を退く' };
const KIND = {
  earn: { word: '攻め', std: '稼ぐ', color: '#4E7A55' },
  chased: { word: '籠城', std: '追われる', color: '#C9A227' },
  fix: { word: '普請', std: '直す', color: '#A63A2B' },
};
type Kind = keyof typeof KIND;

const MW = 900, MH = 520;
const SEEDS: Record<string, [number, number]> = { A: [250, 300], C: [640, 160], B: [660, 390] };
const CELLS_PER_PERSON = 4;

/** 決まった乱数（毎回同じ地図になるように） */
function rng(seed: number) {
  let x = seed;
  return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
}

function buildMap(people: Record<string, number>, mix: Record<string, { earn: number; chased: number }>) {
  const r = rng(42);
  const pts: [number, number][] = [];
  const step = 46;
  for (let y = step / 2; y < MH; y += step * 0.86) for (let x = step / 2; x < MW; x += step) pts.push([x + (r() - 0.5) * 30, y + (r() - 0.5) * 26]);
  const del = Delaunay.from(pts);
  const vor = del.voronoi([0, 0, MW, MH]);
  const owner: (string | null)[] = pts.map(() => null);
  const kind: (Kind | null)[] = pts.map(() => null);
  const quota: Record<string, number> = Object.fromEntries(Object.entries(people).map(([k, v]) => [k, v * CELLS_PER_PERSON]));
  const dist = (i: number, id: string) => Math.hypot(pts[i][0] - SEEDS[id][0], (pts[i][1] - SEEDS[id][1]) * 1.15);
  // 各国が、自分の国に隣り合うマスのうち本拠に近いものを順に取っていく（飛び地にならない）
  for (const id of Object.keys(quota)) { const s = del.find(SEEDS[id][0], SEEDS[id][1]); owner[s] = id; quota[id]--; }
  let progress = true;
  while (progress) {
    progress = false;
    for (const id of Object.keys(quota)) {
      if (quota[id] <= 0) continue;
      let best = -1;
      for (let i = 0; i < pts.length; i++) {
        if (owner[i] !== id) continue;
        for (const n of del.neighbors(i)) if (owner[n] === null && (best < 0 || dist(n, id) < dist(best, id))) best = n;
      }
      if (best >= 0) { owner[best] = id; quota[id]--; progress = true; }
    }
  }
  for (const id of Object.keys(people)) {
    const own = pts.map((_, i) => i).filter((i) => owner[i] === id).sort((a, b) => dist(a, id) - dist(b, id));
    const e = Math.round((own.length * mix[id].earn) / 100), c = Math.round((own.length * mix[id].chased) / 100);
    own.forEach((i, j) => { kind[i] = j < e ? 'earn' : j < e + c ? 'chased' : 'fix'; });
  }
  const polys = pts.map((_, i) => vor.cellPolygon(i) as [number, number][] | null);
  // 国境：持ち主が違う隣どうしの、共有している辺
  const key = (p: [number, number]) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  let borders = '';
  for (let i = 0; i < pts.length; i++) {
    if (!owner[i] || !polys[i]) continue;
    for (const n of del.neighbors(i)) {
      if (owner[n] === owner[i] || (owner[n] && n < i) || !polys[n]) continue;
      const set = new Set(polys[n]!.map(key));
      const shared = polys[i]!.filter((p) => set.has(key(p)));
      const uniq = Array.from(new Map(shared.map((p) => [key(p), p])).values());
      if (uniq.length >= 2) borders += `M${uniq[0][0].toFixed(1)},${uniq[0][1].toFixed(1)}L${uniq[1][0].toFixed(1)},${uniq[1][1].toFixed(1)}`;
    }
  }
  return { polys, owner, kind, borders };
}

function Castle({ x, y, color }: { x: number; y: number; color: string }) {
  // 石垣と、重なった屋根の天守（オリジナルの簡略図）
  return (
    <g transform={`translate(${x - 20},${y - 40})`} aria-hidden="true">
      <path d="M2 40L6 28H34L38 40Z" fill="#8C8270" stroke="#231D14" strokeWidth="1.8" />
      <rect x="10" y="18" width="20" height="10" fill="#F7F1E2" stroke="#231D14" strokeWidth="1.6" />
      <path d="M4 19Q20 12 36 19L33 15H7Z" fill="#2E3A44" stroke="#231D14" strokeWidth="1.4" />
      <rect x="13" y="8" width="14" height="8" fill="#F7F1E2" stroke="#231D14" strokeWidth="1.4" />
      <path d="M8 9Q20 3 32 9L29 5H11Z" fill="#2E3A44" stroke="#231D14" strokeWidth="1.4" />
      <path d="M20 4V-8" stroke="#231D14" strokeWidth="1.4" />
      <rect x="20" y="-8" width="11" height="7" fill={color} stroke="#231D14" strokeWidth="1" />
    </g>
  );
}

/** 縦書きの札 */
function VLabel({ x, y, text, sub, color }: { x: number; y: number; text: string; sub: string; color: string }) {
  const chars = [...text];
  const h = chars.length * 19 + 14;
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x="-15" y="0" width="30" height={h} fill="#F7F1E2" stroke="#231D14" strokeWidth="2" />
      <rect x="-15" y="0" width="30" height="6" fill={color} stroke="#231D14" strokeWidth="1.5" />
      {chars.map((c, i) => <text key={i} x="0" y={24 + i * 19} textAnchor="middle" fontSize="17" fill="#231D14" className="sg-brush">{c}</text>)}
      <g transform={`translate(0,${h + 4})`}>
        <rect x="-26" y="0" width="52" height="20" fill="#B0301C" stroke="#231D14" strokeWidth="1.5" />
        <text x="0" y="15" textAnchor="middle" fontSize="13" fill="#FFF8E6" className="sg-brush">{sub}</text>
      </g>
    </g>
  );
}

function Fuda({ label, std, ev, value, unit, sub, red }: { label: string; std: string; ev: string; value: string; unit: string; sub?: string; red?: boolean }) {
  return (
    <div className="sg-fuda flex flex-col gap-0.5 px-4 py-3 min-w-0">
      <div className="text-[12px] text-muted"><b className="sg-brush text-[17px] text-text font-normal">{label}</b>（{std}）</div>
      <div className={`sg-brush text-[32px] leading-tight ${red ? 'text-accent' : 'text-strong'}`}>
        <Ev k={ev}>{value}</Ev><span className="text-sm text-muted"> {unit}</span>
      </div>
      {sub && <div className="text-[11px] text-muted">{sub}</div>}
    </div>
  );
}

export default function HomeSengoku() {
  const { s, d } = useApp();
  const nav = useNavigate();
  const m = s.month;
  const k = kpis(m);
  const pm = prevMonth(m);
  const kp = pm ? kpis(pm) : null;
  const mix = mixFor(m);
  const turn = MONTHS.findIndex((x) => x.id === m) + 1;
  const next = MONTHS[turn]?.id as Month | undefined;

  const map = useMemo(() => buildMap(
    Object.fromEntries(mix.map((p) => [p.id, p.people])),
    Object.fromEntries(mix.map((p) => [p.id, { earn: p.earn, chased: p.chased }])),
  ), [m]); // eslint-disable-line react-hooks/exhaustive-deps

  const council: { key: string; color: string; from: string; speech: string; body: string; to: string; action: string; done?: boolean }[] = [];
  for (const r of RELEASES) {
    const sn = snapshot(r.id, m);
    if (sn.status !== '要判断') continue;
    const im = impactOf(r, sn.delayDays);
    const p = productById(r.productId);
    council.push({ key: r.id, color: p.color, from: `${p.name}の国より`,
      speech: `殿、「${r.name}」の城攻めが${sn.delayDays}日遅れておりまする。落城は${md(r.planned)}から${md(im.releaseDate)}へ、損害は${yen(im.total)}にござる`,
      body: `追加の開発費 ${yen(im.extraDev)}＋売上の後ろ倒し ${yen(im.revenueShift)}。足止めの元は、仕様の社内確認待ち`,
      to: `/releases/${r.id}/measures`, action: '策を練る', done: s.decided.some((x) => x.releaseId === r.id) });
  }
  for (const p of mix) {
    if (p.chased + p.fix < 75) continue;
    const rp = rippleFor(p.id, m);
    const st = s.applied?.[p.id] ?? p.strategy;
    council.push({ key: 'p' + p.id, color: p.color, from: `${p.name}の国より（方針「${STRAT_WORD[st]}」）`,
      speech: `一大事にござる。家臣の${Math.round((p.chased + p.fix) / 10)}割が籠城と普請に追われ、月${yen(p.fireCost)}が火消しに消えておりまする`,
      body: `一揆の損害がサポート・営業にも月${yen(rp.total)}${rp.churn ? `。11月は解約 ${rp.churn}` : ''}`,
      to: `/products/${p.id}`, action: '国を検分する' });
  }

  const record: string[] = [];
  for (const p of mix) record.push(`${p.name}の国：家臣${p.people}名。攻め${p.earn}%・籠城${p.chased}%・普請${p.fix}%`);
  for (const r of RELEASES) { const sn = snapshot(r.id, m); if (sn.delayDays > 0) record.push(`「${r.name}」の城、落城が${sn.delayDays}日遅れる見込み`); }
  for (const x of s.decided) record.push(`策「${x.label}」を下知した`);
  record.push(`一揆の損害、サポート・営業に月${yen(k.ripple)}`);

  return (
    <div data-notr className="contents">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="sg-brush text-[15px] text-accent">第{turn}ターン ／ 全{MONTHS.length}ターン</div>
          <h1 className="m-0 text-[34px] sg-brush font-normal text-strong">国盗り ― {monthLabel(m)}の形勢</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-muted">下線のある数字は、押すと計算の根拠が開きます</span>
          <button type="button" className="sg-btn px-6 min-h-12 text-[17px]" disabled={!next}
            onClick={() => next && d({ type: 'month', month: next })}>
            {next ? `評定を終える ▶ ${Number(next.slice(5))}月へ` : '最後のターン'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3">
        <Fuda label="軍資金" std="今月の開発投資" ev="invest" value={k.invest.toLocaleString()} unit="万円"
          sub={`うち籠城と普請に ${yen(k.fire)}${kp ? `（前のターン ${diffYen(k.fire - kp.fire)}）` : ''}`} />
        <Fuda label="攻めの力" std="稼ぐ仕事の比率" ev="earn" value={String(Math.round(k.earn))} unit="%"
          sub={kp ? `前のターン ${Math.round(kp.earn)}%` : '国の平均'} />
        <Fuda label="城攻めの遅れの損害" std="リリースの遅れの影響" ev="delay" value={k.delayImpact.toLocaleString()} unit="万円" red
          sub={kp ? `前のターン ${yen(kp.delayImpact)}` : undefined} />
        <Fuda label="一揆の損害" std="品質の波及コスト（月）" ev="ripple" value={k.ripple.toLocaleString()} unit="万円" red
          sub={kp ? `前のターン ${yen(kp.ripple)}` : undefined} />
      </div>

      <div className="flex flex-col gap-[22px] wide:grid wide:grid-cols-[minmax(0,3fr)_minmax(360px,2fr)] wide:items-start">
        <section className="flex flex-col gap-3" aria-label="国の地図">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="m-0 text-[22px] sg-brush font-normal">天下の形勢</h2>
            <span className="text-xs text-muted">国＝製品、城＝進行中のリリース。国を押すと製品の画面へ、城を押すとリリースの画面へ</span>
          </div>
          <div className="sg-paper p-2 overflow-x-auto">
            <svg viewBox={`0 0 ${MW} ${MH}`} className="w-full h-auto min-w-[640px] block" role="img"
              aria-label={mix.map((p) => `${p.name}の国：攻め${p.earn}%・籠城${p.chased}%・普請${p.fix}%`).join('、')}>
              <defs>
                <filter id="sg-rough"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" /><feDisplacementMap in="SourceGraphic" scale="3" /></filter>
                <pattern id="sg-wave" width="40" height="16" patternUnits="userSpaceOnUse">
                  <path d="M0 12Q10 2 20 12T40 12" fill="none" stroke="#6E8AA0" strokeWidth="1" opacity=".5" />
                </pattern>
              </defs>
              <rect width={MW} height={MH} fill="url(#sg-wave)" />
              <g filter="url(#sg-rough)">
                {map.polys.map((poly, i) => {
                  if (!poly) return null;
                  const o = map.owner[i];
                  const kd = map.kind[i];
                  const dpath = 'M' + poly.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L') + 'Z';
                  return (
                    <path key={i} d={dpath}
                      fill={kd ? KIND[kd].color : '#EFE4C8'} fillOpacity={kd ? 0.82 : 0.9}
                      stroke="#231D14" strokeOpacity={o ? 0.35 : 0.15} strokeWidth="1"
                      onClick={o ? () => nav(`/products/${o}`) : undefined} className={o ? 'cursor-pointer' : ''} />
                  );
                })}
                <path d={map.borders} stroke="#231D14" strokeWidth="4" strokeLinecap="round" fill="none" />
              </g>

              {mix.map((p) => {
                const [cx, cy] = SEEDS[p.id];
                const st = s.applied?.[p.id] ?? p.strategy;
                const hot = p.chased + p.fix >= 75;
                const r = RELEASES.find((x) => x.productId === p.id)!;
                const sn = snapshot(r.id, m);
                return (
                  <g key={p.id}>
                    {hot && <ellipse cx={cx} cy={cy} rx="150" ry="120" fill="none" stroke="#B0301C" strokeWidth="4" strokeDasharray="10 7" className="sg-pulse" />}
                    <g onClick={() => nav(`/products/${p.id}`)} className="cursor-pointer">
                      <VLabel x={cx - 70} y={cy - 78} text={`${p.name}の国`} sub={STRAT_WORD[st]} color={p.color} />
                      {/* 家臣の幟 */}
                      <g transform={`translate(${cx - 18},${cy + 26})`}>
                        <path d="M0 -40V20" stroke="#231D14" strokeWidth="2" />
                        <rect x="1" y="-40" width="22" height="40" fill={p.color} stroke="#231D14" strokeWidth="1.6" />
                        <text x="12" y="-24" textAnchor="middle" fontSize="11" fill="#231D14" className="sg-brush">家臣</text>
                        <text x="12" y="-7" textAnchor="middle" fontSize="15" fontWeight="700" fill="#231D14">{p.people}</text>
                      </g>
                      {hot && (
                        <g transform={`translate(${cx + 70},${cy - 92})`}>
                          <rect x="-34" y="-14" width="68" height="26" fill="#B0301C" stroke="#231D14" strokeWidth="2" />
                          <text y="6" textAnchor="middle" fontSize="16" fill="#FFF8E6" className="sg-brush">一揆！</text>
                        </g>
                      )}
                    </g>
                    <g onClick={() => nav(`/releases/${r.id}`)} className="cursor-pointer">
                      <Castle x={cx + 42} y={cy + 20} color={p.color} />
                      <g transform={`translate(${cx + 42 - 76},${cy + 26})`}>
                        <rect width="152" height="40" fill="#231D14" />
                        <text x="76" y="16" textAnchor="middle" fontSize="11" fill="#F5EEDC">{r.name.length > 13 ? r.name.slice(0, 13) + '…' : r.name}城</text>
                        <text x="76" y="32" textAnchor="middle" fontSize="12" fontWeight="700" fill={sn.delayDays > 0 ? '#FF9C8A' : '#B6E3B0'}>
                          {sn.delayDays > 0 ? `落城予定${md(r.planned)}　＋${sn.delayDays}日` : `落城予定${md(r.planned)}　予定どおり`}
                        </text>
                      </g>
                      <title>{`${p.name} ${r.name}（${sn.status}）`}</title>
                    </g>
                  </g>
                );
              })}

              <g transform={`translate(14,${MH - 40})`}>
                <rect width="380" height="28" fill="#F7F1E2" stroke="#231D14" strokeWidth="2" />
                {(Object.keys(KIND) as Kind[]).map((key, i) => (
                  <g key={key} transform={`translate(${12 + i * 122},7)`}>
                    <rect width="14" height="14" fill={KIND[key].color} stroke="#231D14" strokeWidth="1.2" />
                    <text x="20" y="12" fontSize="12" fill="#231D14">{KIND[key].word}（{KIND[key].std}）</text>
                  </g>
                ))}
              </g>
            </svg>
          </div>

          <div className="sg-paper px-5 py-4 flex flex-col gap-1.5" aria-label="戦の記録">
            <div className="sg-brush text-[18px]">戦の記録　<span className="text-xs text-muted font-sans">11/30 06:00 までの報せ</span></div>
            <ul className="list-none m-0 p-0 flex flex-col gap-1 text-[14px]">
              {record.map((t, i) => (
                <li key={i} className={/遅れ|一揆/.test(t) ? 'text-accent' : /下知/.test(t) ? 'text-good' : 'text-text2'}>
                  <span className="sg-brush text-text">一、</span>{t}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="flex flex-col gap-3" aria-label="評定">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="m-0 text-[22px] sg-brush font-normal">評定</h2>
            <span className="text-xs text-muted">判断が必要なこと {council.length}件</span>
          </div>
          {council.length === 0 && <div className="sg-scroll px-4 py-4 text-sm">このターンに評定はありません。</div>}
          {council.map((c) => (
            <Link key={c.key} to={c.to} className="sg-scroll no-underline text-text px-5 py-4 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-muted">
                  <span className="w-2.5 h-2.5 inline-block border border-[#231D14]" style={{ background: c.color }} />{c.from}
                </span>
                <span className="sg-seal text-[13px] whitespace-nowrap">{c.done ? '下知済み' : '未決'}</span>
              </div>
              <div className="sg-brush text-[18px] leading-snug">{c.speech}</div>
              <div className="text-[13px] text-muted">{c.body}</div>
              <div className="self-end sg-btn px-4 py-1 text-[15px]">{c.action} ▶</div>
            </Link>
          ))}
          <div className="sg-paper px-4 py-3 text-xs text-muted flex flex-col gap-1">
            <div className="sg-brush text-[16px] text-text">ことばの対応</div>
            <div>国＝製品　家臣＝開発メンバー　城＝進行中のリリース　ターン＝月　評定＝判断が必要なこと　策＝打ち手</div>
            <div>攻め＝稼ぐ　籠城＝追われる　普請＝直す　一揆＝品質の波及　攻める・守る・兵を退く＝伸ばす・守る・終わらせる</div>
            <div>右上の「テーマ」で、いつでも標準の見た目に戻せます。</div>
          </div>
        </section>
      </div>
    </div>
  );
}
