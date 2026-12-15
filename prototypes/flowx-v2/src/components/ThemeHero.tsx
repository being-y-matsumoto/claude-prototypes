import type { ReactNode } from 'react';
import { useApp, type Theme } from '../state';
import { impactOf, md, mixFor, productById, releaseById, rippleFor, snapshot, yen } from '../lib/calc';
import { PAST_MEASURES, PRODUCTS, STAGE_WAITS } from '../data/products';
import { PEOPLE, RETRO } from '../data/plan';
import { estimate, needs, teamFill } from '../lib/estimate';

/**
 * テーマを選んだときだけ各画面の上に出す「見せ場」。標準のテーマでは何も出さない。
 * 数字は標準の画面と同じ計算から取り、言葉と絵だけをテーマに合わせる。
 */

type GameTheme = 'war' | 'rail' | 'sengoku';
const isGame = (t: Theme): t is GameTheme => t === 'war' || t === 'rail' || t === 'sengoku';

const KIND_COLOR: Record<GameTheme, { earn: string; chased: string; fix: string }> = {
  war: { earn: '#4F7A3A', chased: '#D08A2E', fix: '#B2453B' },
  rail: { earn: '#2F6FED', chased: '#F5B700', fix: '#E03131' },
  sengoku: { earn: '#4E7A55', chased: '#C9A227', fix: '#A63A2B' },
};
const KIND_WORD: Record<GameTheme, { earn: string; chased: string; fix: string }> = {
  war: { earn: '攻略', chased: '防戦', fix: '修繕' },
  rail: { earn: '青マス', chased: '黄マス', fix: '赤マス' },
  sengoku: { earn: '攻め', chased: '籠城', fix: '普請' },
};
const INK: Record<GameTheme, string> = { war: '#2C2618', rail: '#2E2416', sengoku: '#231D14' };

function Frame({ theme, kicker, title, children }: { theme: GameTheme; kicker: string; title: string; children: ReactNode }) {
  const frame = { war: 'war-panel', rail: 'rail-panel', sengoku: 'sg-paper' }[theme];
  const kick = { war: 'war-mono text-[11px] tracking-[0.2em] text-accent', rail: 'rail-title text-[13px] text-accent', sengoku: 'sg-brush text-[15px] text-accent' }[theme];
  const head = { war: 'war-title text-[22px] text-strong', rail: 'rail-title text-[22px]', sengoku: 'sg-brush text-[26px]' }[theme];
  return (
    <section data-notr className={`${frame} px-5 py-4 flex flex-col gap-3`} aria-label={title}>
      <div className="flex flex-col gap-0.5">
        <div className={kick}>{kicker}</div>
        <h2 className={`m-0 font-normal ${head}`}>{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Lines({ theme, items }: { theme: GameTheme; items: { text: string; tone?: 'bad' | 'good' }[] }) {
  const prefix = { war: '> ', rail: '● ', sengoku: '一、' }[theme];
  const font = { war: 'war-mono', rail: '', sengoku: '' }[theme];
  return (
    <ul className={`list-none m-0 p-0 flex flex-col gap-1 text-[14px] ${font}`}>
      {items.map((x, i) => (
        <li key={i} className={x.tone === 'bad' ? 'text-danger' : x.tone === 'good' ? 'text-good' : 'text-text2'}>
          <span className={theme === 'sengoku' ? 'sg-brush text-text' : 'text-muted'}>{prefix}</span>{x.text}
        </li>
      ))}
    </ul>
  );
}

/** 小さな駒（部隊のコマ・マス・家臣の札） */
function Token({ theme, color, label }: { theme: GameTheme; color: string; label?: string }) {
  if (theme === 'war') return <span className="inline-flex items-center justify-center w-7 h-5 border-2 border-[#2C2618] text-[10px] font-bold" style={{ background: color }} title={label}>✕</span>;
  if (theme === 'rail') return <span className="inline-block w-6 h-6 rounded-md border-[2.5px] border-[#2E2416]" style={{ background: color }} title={label} />;
  return <span className="inline-block w-4 h-8 border-2 border-[#231D14]" style={{ background: color }} title={label} />;
}

// ---- リリースの遅れと原因 ----
export function ReleaseHero({ id }: { id: string }) {
  const { s } = useApp();
  if (!isGame(s.theme)) return null;
  const t = s.theme;
  const r = releaseById(id);
  const sn = snapshot(id, s.month);
  const im = impactOf(r, sn.delayDays);
  const p = productById(r.productId);
  const total = r.causes.reduce((n, c) => n + c.days, 0);
  const top = r.causes[0];
  const repeat = top ? r.past.filter((x) => [...x.causes].sort((a, b) => b.days - a.days)[0].label === top.label).length : 0;
  const W = 860, Y = 70, x0 = 40, xPlan = 560, xEnd = sn.delayDays > 0 ? 820 : 560;
  const goal = { war: '目標地点', rail: '終着駅', sengoku: '城' }[t];
  const stop = { war: '障害', rail: '赤信号', sengoku: '関所' }[t];
  const ink = INK[t];
  const title = { war: '進軍の遅れの報告', rail: '列車の運行記録', sengoku: '城攻めの戦況' }[t];
  return (
    <Frame theme={t} kicker={`${p.name}｜${r.name}`} title={title}>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} 110`} className="w-full min-w-[620px] h-auto block" role="img" aria-label={`${md(r.planned)}の予定が${md(im.releaseDate)}に。原因：${r.causes.map((c) => `${c.label}${c.days}日`).join('、')}`}>
          <line x1={x0} y1={Y} x2={xPlan} y2={Y} stroke={t === 'war' ? '#B89B5A' : ink} strokeWidth={t === 'rail' ? 10 : 4} strokeLinecap="round" />
          {t === 'rail' && <line x1={x0} y1={Y} x2={xPlan} y2={Y} stroke={p.color} strokeWidth="5" strokeLinecap="round" />}
          {sn.delayDays > 0 && <line x1={xPlan} y1={Y} x2={xEnd} y2={Y} stroke="#E03131" strokeWidth={t === 'rail' ? 10 : 4} strokeDasharray="10 8" />}
          {/* 出発 */}
          <circle cx={x0} cy={Y} r="12" fill={t === 'war' ? '#EDE3C4' : '#fff'} stroke={ink} strokeWidth="3" />
          <text x={x0} y={Y + 34} textAnchor="middle" fontSize="12" fill="currentColor">出発 {md(r.start)}</text>
          {/* 予定 */}
          <rect x={xPlan - 10} y={Y - 26} width="20" height="20" fill={p.color} stroke={ink} strokeWidth="2.5" transform={`rotate(45 ${xPlan} ${Y - 16})`} />
          <text x={xPlan} y={Y + 34} textAnchor="middle" fontSize="12" fill="currentColor">予定 {md(r.planned)}</text>
          {/* 原因（障害・赤信号・関所）を遅れの区間に並べる */}
          {sn.delayDays > 0 && r.causes.map((c, i) => {
            const before = r.causes.slice(0, i).reduce((n, x) => n + x.days, 0);
            const cx = xPlan + ((before + c.days / 2) / total) * (xEnd - xPlan);
            return (
              <g key={c.label}>
                {t === 'war' && <path d={`M${cx - 9} ${Y - 9}L${cx + 9} ${Y + 9}M${cx + 9} ${Y - 9}L${cx - 9} ${Y + 9}`} stroke="#B2453B" strokeWidth="4" />}
                {t === 'rail' && <g><rect x={cx - 7} y={Y - 34} width="14" height="26" rx="4" fill="#2E2416" /><circle cx={cx} cy={Y - 26} r="4" fill="#E03131" /><circle cx={cx} cy={Y - 16} r="4" fill="#555" /></g>}
                {t === 'sengoku' && <path d={`M${cx - 14} ${Y + 6}V${Y - 22}H${cx + 14}V${Y + 6}M${cx - 18} ${Y - 22}H${cx + 18}M${cx - 16} ${Y - 14}H${cx + 16}`} stroke="#231D14" strokeWidth="3" fill="none" />}
              </g>
            );
          })}
          {/* 見込みの到着 */}
          <g transform={`translate(${xEnd},${Y})`}>
            {t === 'war' && <path d="M-12 12V-22h3v8l18 -6v14l-18 6" fill={p.color} stroke={ink} strokeWidth="2" />}
            {t === 'rail' && <g><rect x="-16" y="-28" width="32" height="24" rx="4" fill="#fff" stroke={ink} strokeWidth="3" /><path d="M-20 -26L0 -40L20 -26Z" fill={p.color} stroke={ink} strokeWidth="3" /></g>}
            {t === 'sengoku' && <g><path d="M-16 0L-12 -10H12L16 0Z" fill="#8C8270" stroke={ink} strokeWidth="2" /><rect x="-9" y="-20" width="18" height="10" fill="#F7F1E2" stroke={ink} strokeWidth="1.6" /><path d="M-14 -19Q0 -26 14 -19L11 -23H-11Z" fill="#2E3A44" stroke={ink} strokeWidth="1.4" /></g>}
            <text x="0" y={-46} textAnchor="middle" fontSize="12" fontWeight="700" fill={sn.delayDays > 0 ? '#E03131' : 'currentColor'}>{goal} {md(im.releaseDate)}</text>
          </g>
        </svg>
      </div>
      {sn.delayDays > 0 && (
        <div className="flex flex-wrap gap-2">
          {r.causes.map((c) => (
            <span key={c.label} className={`text-[13px] px-3 py-1 ${t === 'war' ? 'bg-[#3A1F18] text-[#FFF8DC] border border-[#B2453B]' : t === 'rail' ? 'rounded-full border-2 border-[#E03131] bg-[#FFF0F0]' : 'border-2 border-[#231D14] bg-[#F7F1E2]'}`}>
              <span className="text-danger">{stop}</span>　<b>{c.label}</b> {c.days}日
            </span>
          ))}
        </div>
      )}
      <Lines theme={t} items={[
        sn.delayDays > 0
          ? { text: `${goal}への到着が${sn.delayDays}営業日遅れる見込み。損害は${yen(im.total)}（追加の開発費 ${yen(im.extraDev)}＋売上の後ろ倒し ${yen(im.revenueShift)}）`, tone: 'bad' }
          : { text: `${goal}へは予定どおりに着く見込み`, tone: 'good' },
        ...(top && sn.delayDays > 0 ? [{ text: `いちばん大きな${stop}は「${top.label}」${top.days}日。${repeat >= 2 ? `過去のリリースを含めて${repeat + 1}回続けて1位` : ''}` }] : []),
      ]} />
    </Frame>
  );
}

// ---- 製品 ----
export function ProductHero({ id }: { id: string }) {
  const { s } = useApp();
  if (!isGame(s.theme)) return null;
  const t = s.theme;
  const m = mixFor(s.month).find((x) => x.id === id)!;
  const rp = rippleFor(id, s.month);
  const waits = STAGE_WAITS.filter((w) => w.productId === id);
  const worst = [...waits].sort((a, b) => b.avgWaitDays - a.avgWaitDays)[0];
  const st = s.applied?.[id] ?? m.strategy;
  const unit = 20; // 駒1つ＝5%
  const e = Math.round((m.earn / 100) * unit), c = Math.round((m.chased / 100) * unit);
  const kinds = Array.from({ length: unit }, (_, i) => (i < e ? 'earn' : i < e + c ? 'chased' : 'fix') as 'earn' | 'chased' | 'fix');
  const W = KIND_WORD[t], C = KIND_COLOR[t];
  const place = { war: `${m.name}領`, rail: `${m.name}線`, sengoku: `${m.name}の国` }[t];
  const title = { war: '領地の偵察報告', rail: '路線の点検表', sengoku: '国の検分' }[t];
  const strat = { war: { 伸ばす: '進軍', 守る: '防衛', 終わらせる: '撤退' }, rail: { 伸ばす: '延伸', 守る: '維持', 終わらせる: '廃線' }, sengoku: { 伸ばす: '攻める', 守る: '守る', 終わらせる: '兵を退く' } }[t][st];
  const ripple = { war: '波及の損害', rail: '赤字の波及', sengoku: '一揆の損害' }[t];
  return (
    <Frame theme={t} kicker={`${place}｜方針「${strat}」`} title={title}>
      <div className="flex flex-col gap-2">
        <div className="text-[13px] text-muted">力の配分（駒1つ＝5%）</div>
        <div className="flex flex-wrap gap-1.5 items-end">{kinds.map((k, i) => <Token key={i} theme={t} color={C[k]} label={W[k]} />)}</div>
        <div className="flex flex-wrap gap-4 text-[13px]">
          {(['earn', 'chased', 'fix'] as const).map((k) => (
            <span key={k} className="inline-flex items-center gap-1.5"><span className="w-3 h-3 inline-block border border-[#2E2416]" style={{ background: C[k] }} />{W[k]} <b>{m[k]}%</b></span>
          ))}
        </div>
      </div>
      <Lines theme={t} items={[
        { text: `${W.chased}と${W.fix}に月${yen(m.fireCost)}（${m.chased + m.fix}%）`, tone: m.chased + m.fix >= 70 ? 'bad' : undefined },
        { text: `いちばんの詰まりは「${worst.stage}」待ち 平均${worst.avgWaitDays.toFixed(1)}日`, tone: worst.avgWaitDays >= 3 ? 'bad' : undefined },
        { text: `${ripple}：月${yen(rp.total)}（問い合わせ ${rp.inquiries}件）${rp.churn ? `、解約 ${rp.churn}` : ''}`, tone: rp.total >= 100 ? 'bad' : undefined },
      ]} />
    </Frame>
  );
}

// ---- 月次評価と選び直し ----
export function ReviewHero() {
  const { s } = useApp();
  if (!isGame(s.theme)) return null;
  const t = s.theme;
  const mix = [...mixFor('2026-11')].sort((a, b) => b.earn - a.earn);
  const title = { war: '戦果の発表', rail: '決算発表', sengoku: '手柄の発表' }[t];
  const rank = { war: ['殊勲', '健闘', '苦戦'], rail: ['1位', '2位', '3位'], sengoku: ['一番手柄', '二番手柄', '三番手柄'] }[t];
  const verdict: Record<string, Record<GameTheme, string>> = {
    効いた: { war: '勝利', rail: '黒字', sengoku: '大功' },
    一部効いた: { war: '辛勝', rail: 'とんとん', sengoku: '功あり' },
    効かず: { war: '敗北', rail: '赤字', sengoku: '不首尾' },
  };
  const measureWord = { war: '作戦', rail: '物件', sengoku: '策' }[t];
  const place = (n: string) => ({ war: `${n}領`, rail: `${n}線`, sengoku: `${n}の国` }[t]);
  const heights = [120, 90, 70];
  const order = [1, 0, 2];
  return (
    <Frame theme={t} kicker="2026年11月の答え合わせ" title={title}>
      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-2 wide:items-end">
        <div className="flex flex-col gap-2">
          <div className="text-[13px] text-muted">{KIND_WORD[t].earn}の比率で並べると</div>
          <div className="flex items-end justify-center gap-3">
            {order.map((i) => {
              const p = mix[i];
              return (
                <div key={p.id} className="flex flex-col items-center gap-1 w-[30%] max-w-[150px]">
                  <span className="text-[13px] font-bold">{place(p.name)}</span>
                  <span className={t === 'war' ? 'war-mono text-xl' : t === 'rail' ? 'rail-title text-xl' : 'sg-brush text-2xl'}>{p.earn}%</span>
                  <div className={`w-full flex items-start justify-center pt-2 border-2 ${t === 'rail' ? 'rounded-t-xl border-[3px]' : ''}`}
                    style={{ height: heights[i], background: i === 0 ? (t === 'war' ? '#E3C26B' : t === 'rail' ? '#FFD43B' : '#B0301C') : t === 'war' ? '#3A4230' : t === 'rail' ? '#F1F3F5' : '#E2D6B8', borderColor: INK[t] }}>
                    <span className={`text-[13px] font-bold ${i === 0 ? (t === 'sengoku' ? 'text-[#FFF8E6]' : 'text-[#2C2618]') : 'text-text2'}`}>{rank[i]}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className="text-[13px] text-muted">10月に決めた{measureWord}の結果</div>
          {PAST_MEASURES.map((pm) => {
            const v = verdict[pm.result][t];
            const tone = pm.result === '効いた' ? 'text-good' : pm.result === '効かず' ? 'text-danger' : 'text-warn';
            return (
              <div key={pm.id} className={`flex items-center justify-between gap-3 px-3 py-2 ${t === 'rail' ? 'rounded-xl border-2 border-[#2E2416] bg-white' : t === 'war' ? 'border border-[#4A4630]' : 'border-b border-dashed border-[#B9A67E]'}`}>
                <span className="text-[13px]"><span className="text-muted">{pm.target}｜</span><b>{pm.label}</b></span>
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <span className="text-[13px]">{pm.saved > 0 ? `月${yen(pm.saved)}分の力を取り戻した` : '取り戻せず'}</span>
                  <span className={`${t === 'sengoku' ? 'sg-seal text-[14px]' : t === 'war' ? 'war-stamp text-[12px]' : 'rail-title rounded-full border-[3px] border-current px-2.5 text-[13px]'} ${tone}`}>{v}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Frame>
  );
}

// ---- 新しいプロジェクトの計画 ----
export function NewProjectHero() {
  const { s } = useApp();
  if (!isGame(s.theme)) return null;
  const t = s.theme;
  const np = s.np;
  const e = estimate(np);
  const p = productById(np.productId);
  const title = { war: '新しい作戦の立案書', rail: '新路線の建設計画', sengoku: '新しい城攻めの陣立て' }[t];
  const goal = { war: '作戦完了', rail: '開業', sengoku: '落城' }[t];
  const ppl = { war: '必要な兵力', rail: '必要な乗務員', sengoku: '必要な家臣' }[t];
  const money = { war: '軍資金', rail: '建設費', sengoku: '軍資金' }[t];
  const stops = Math.min(24, e.u);
  const items: [string, string][] = [
    [money, `${yen(e.cost)}（${yen(e.costLo)}〜${yen(e.costHi)}）`],
    ['期間', `${e.months}か月`],
    [`${goal}の見込み`, `${md(e.release)}（いつもの遅れ${e.avgDelay}日なら ${md(e.releaseIfDelay)}）`],
    [ppl, `${e.people}名`],
    ['元が取れるまで', e.payback ? `${e.payback}か月` : '新規の売上なし'],
  ];
  return (
    <Frame theme={t} kicker={`${p.name}｜${np.name}`} title={title}>
      <div className="overflow-x-auto">
        <svg viewBox="0 0 860 90" className="w-full min-w-[620px] h-auto block" role="img" aria-label={`規模 ${e.u}（画面${np.screens}・連携${np.integrations}）、${goal}見込み ${md(e.release)}`}>
          <line x1="30" y1="45" x2="800" y2="45" stroke={t === 'war' ? '#B89B5A' : INK[t]} strokeWidth={t === 'rail' ? 8 : 3} strokeDasharray={t === 'war' ? '12 8' : undefined} />
          {Array.from({ length: stops }, (_, i) => {
            const x = 60 + (i * 700) / Math.max(1, stops - 1);
            return t === 'rail'
              ? <rect key={i} x={x - 10} y="35" width="20" height="20" rx="5" fill="#fff" stroke="#2E2416" strokeWidth="2.5" />
              : t === 'war'
                ? <path key={i} d={`M${x - 6} 39L${x + 6} 51M${x + 6} 39L${x - 6} 51`} stroke="#E3C26B" strokeWidth="2" />
                : <rect key={i} x={x - 5} y="30" width="10" height="22" fill={p.color} stroke="#231D14" strokeWidth="1.5" />;
          })}
          <text x="30" y="80" fontSize="10" fill="currentColor">着手 {md(np.start)}</text>
          <text x="800" y="80" textAnchor="end" fontSize="10" fill="currentColor">{goal} {md(e.release)}</text>
          <text x="430" y="18" textAnchor="middle" fontSize="10" fill="currentColor">規模 {e.u}（画面{np.screens}＋連携{np.integrations}×2）＝{t === 'rail' ? '駅' : t === 'war' ? '攻略地点' : '幟'} {stops}</text>
        </svg>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-2">
        {items.map(([k, v]) => (
          <div key={k} className={`px-3 py-2 flex flex-col gap-0.5 ${t === 'rail' ? 'rounded-xl border-2 border-[#2E2416] bg-white' : t === 'war' ? 'border border-[#4A4630]' : 'border-2 border-[#231D14] bg-[#F7F1E2]'}`}>
            <span className="text-[12px] text-muted">{k}</span>
            <b className={t === 'war' ? 'war-mono text-[15px]' : t === 'rail' ? 'rail-title text-[15px]' : 'sg-brush text-[17px] font-normal'}>{v}</b>
          </div>
        ))}
      </div>
    </Frame>
  );
}

// ---- 体制とスキルマップ ----
export function TeamHero() {
  const { s } = useApp();
  if (!isGame(s.theme)) return null;
  const t = s.theme;
  const proj = s.planned ?? s.np;
  const nd = needs(proj);
  const { filled } = teamFill(s.teamSel, s.teamOut, nd);
  const chosen = PEOPLE.filter((p) => s.teamSel.includes(p.id));
  const totalNeed = nd.reduce((n, x) => n + x.required, 0);
  const totalFilled = nd.reduce((n, x) => n + Math.min(x.required, filled[x.category] ?? 0), 0);
  const title = { war: '部隊編成表', rail: '乗務員の配置表', sengoku: '家臣団の配置' }[t];
  const slotWord = { war: '配置', rail: '乗務', sengoku: '持ち場' }[t];
  const ok = KIND_COLOR[t].earn;
  return (
    <Frame theme={t} kicker={`${productById(proj.productId).name}｜${proj.name}`} title={title}>
      <div className="text-[13px] text-text2">{slotWord}の埋まり具合 <b className="text-[16px]">{totalFilled} / {totalNeed}</b>（下の表で人を選ぶと埋まります）</div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-2">
        {nd.map((n) => {
          const f = Math.min(n.required, filled[n.category] ?? 0);
          return (
            <div key={n.category} className={`px-3 py-2 flex flex-col gap-1.5 ${t === 'rail' ? 'rounded-xl border-2 border-[#2E2416] bg-white' : t === 'war' ? 'border border-[#4A4630]' : 'border-2 border-[#231D14] bg-[#F7F1E2]'}`}>
              <span className="text-[13px] font-bold">{n.category}</span>
              <span className="flex gap-1.5 items-end">
                {Array.from({ length: n.required }, (_, i) => (
                  i < f ? <Token key={i} theme={t} color={ok} /> : (
                    <span key={i} className={`inline-block border-2 border-dashed ${t === 'war' ? 'w-7 h-5 border-[#8C7A4A]' : t === 'rail' ? 'w-6 h-6 rounded-md border-[#B9B2A4]' : 'w-4 h-8 border-[#A8946A]'}`} />
                  )
                ))}
                <span className="text-xs text-muted ml-1">{f < n.required ? `あと${n.required - f}名` : '充足'}</span>
              </span>
            </div>
          );
        })}
      </div>
      {(chosen.length > 0 || s.teamOut > 0) && <div className="text-[13px] text-text2">選んだ人：{chosen.map((p) => p.name).join('、')}{s.teamOut > 0 ? `${chosen.length ? '、' : ''}外注${s.teamOut}名` : ''}</div>}
    </Frame>
  );
}

// ---- プロジェクトの振り返り ----
export function RetroHero() {
  const { s } = useApp();
  if (!isGame(s.theme)) return null;
  const t = s.theme;
  const title = { war: '戦訓のまとめ', rail: '開業後の振り返り', sengoku: '合戦の振り返り' }[t];
  const good = { war: '戦果', rail: '黒字', sengoku: '手柄' }[t];
  const bad = { war: '損害', rail: '赤字', sengoku: '不覚' }[t];
  const lesson = { war: '次の作戦への戦訓', rail: '次の路線への申し送り', sengoku: '家訓に加えること' }[t];
  return (
    <Frame theme={t} kicker={`${RETRO.name}｜${RETRO.completed}に完了`} title={title}>
      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-2 wide:items-start">
        <div className="flex flex-col gap-1.5">
          {RETRO.rows.map((x) => (
            <div key={x.item} className={`flex items-center justify-between gap-2 px-3 py-1.5 text-[13px] ${t === 'rail' ? 'rounded-lg border-2 border-[#2E2416] bg-white' : t === 'war' ? 'border border-[#4A4630]' : 'border-b border-dashed border-[#B9A67E]'}`}>
              <span><b>{x.item}</b>　<span className="text-muted">予定 {x.plan} → 実際 {x.actual}</span></span>
              <span className={`whitespace-nowrap font-bold ${x.bad ? 'text-danger' : 'text-good'}`}>{x.bad ? bad : good} {x.diff}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          <div className={t === 'war' ? 'war-title text-accent' : t === 'rail' ? 'rail-title' : 'sg-brush text-[18px]'}>{lesson}</div>
          <Lines theme={t} items={s.learnings.map((l) => ({ text: l }))} />
        </div>
      </div>
    </Frame>
  );
}

export const PRODUCT_IDS = PRODUCTS.map((p) => p.id);
