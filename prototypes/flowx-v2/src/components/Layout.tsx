import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { startTranslating, THEME_WORDS } from '../lib/themeWords';
import { useApp, THEMES, type Theme } from '../state';
import { MONTHS } from '../data/products';
import { PRODUCTS } from '../data/products';
import { EvidencePanel } from './Evidence';
import type { Month } from '../types';

const NAV: { stage: 'plan' | 'run' | 'review'; title: string; sub: string; items: { to: string; label: string; match: string }[] }[] = [
  { stage: 'plan', title: 'プロジェクトの計画', sub: '大きなPDCAのP', items: [
    { to: '/plan/new', label: '新しいプロジェクトの計画', match: '^/plan/new' },
    { to: '/plan/team', label: '体制とスキルマップ', match: '^/plan/team' },
  ] },
  { stage: 'run', title: '実行中', sub: '小さなPDCA', items: [
    { to: '/', label: 'ホーム', match: '^/$' },
    { to: '/releases/a30', label: 'リリースの遅れと原因', match: '^/releases/[^/]+$' },
    { to: '/releases/a30/measures', label: '打ち手の試算', match: '/measures$' },
    { to: '/products/A', label: '製品', match: '^/products' },
  ] },
  { stage: 'review', title: '評価', sub: '答え合わせと学び', items: [
    { to: '/review', label: '月次評価と選び直し', match: '^/review$' },
    { to: '/review/retro', label: 'プロジェクトの振り返り', match: '^/review/retro' },
  ] },
];

/** 画面ごとの「どのPDCAのどこか」 */
const LOOP: { match: string; loop: '大きなPDCA' | '小さなPDCA' | '経営の判断'; step: string; text: string }[] = [
  { match: '^/plan/new', loop: '大きなPDCA', step: 'P 計画', text: 'プロジェクトの開始から終わりまでの、最初の計画' },
  { match: '^/plan/team', loop: '大きなPDCA', step: 'P 計画', text: '計画したプロジェクトに人を割り当てる' },
  { match: '^/$', loop: '小さなPDCA', step: 'C 評価 → P 計画', text: '今の状況を見て、判断が必要なことを決める（毎週）' },
  { match: '^/releases/[^/]+$', loop: '小さなPDCA', step: 'C 評価', text: '遅れの原因を、記録から確かめる' },
  { match: '/measures$', loop: '小さなPDCA', step: 'P 計画', text: '打ち手を試算して決める。翌月に答え合わせ' },
  { match: '^/products', loop: '小さなPDCA', step: 'C 評価', text: '製品ごとに、力の使われ方と詰まりを見る' },
  { match: '^/review$', loop: '小さなPDCA', step: 'C 評価・A 改善 ＋ 経営の判断', text: '月に1回、打ち手の答え合わせをして、製品ごとの方針を選び直す' },
  { match: '^/review/retro', loop: '大きなPDCA', step: 'C 評価・A 改善', text: '終わったプロジェクトを振り返り、学びを次の計画に戻す' },
];

function stageOf(path: string) {
  if (path.startsWith('/plan')) return 'plan';
  if (path.startsWith('/review')) return 'review';
  if (path.startsWith('/about')) return 'about';
  return 'run';
}

function LoopTag({ path }: { path: string }) {
  const t = LOOP.find((x) => new RegExp(x.match).test(path));
  if (!t) return null;
  const big = t.loop === '大きなPDCA';
  return (
    <NavLink to="/about" className="no-underline self-start inline-flex flex-wrap items-center gap-2 rounded-full border border-line3 bg-surface px-3 py-1 text-xs text-muted hover:border-accent">
      <span className={`rounded-full px-2 py-0.5 font-bold ${big ? 'bg-[color-mix(in_srgb,#F2A541_22%,transparent)] text-warn' : 'bg-sel text-accent'}`}>{t.loop}</span>
      <b className="text-text">{t.step}</b><span>{t.text}</span>
    </NavLink>
  );
}

export default function Layout() {
  const { s, d } = useApp();
  const { pathname } = useLocation();
  const stage = stageOf(pathname);
  const rootRef = useRef<HTMLDivElement>(null);
  const [wordsOpen, setWordsOpen] = useState(false);
  const words = THEME_WORDS[s.theme];
  useEffect(() => (rootRef.current ? startTranslating(rootRef.current, s.theme) : undefined), [s.theme]);

  return (
    <div ref={rootRef} key={s.theme} className="min-h-screen bg-bg text-text flex flex-wrap">
      <aside aria-label="メニュー" className="flex-[1_1_220px] max-w-full bg-side border-r border-line px-3.5 py-5 box-border flex flex-col gap-5">
        <div className="flex items-center gap-2.5 px-2.5">
          <svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true"><path d="M1 3h7l4 8h9M14 3h7" stroke="var(--accent)" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
          <span className="font-bold tracking-[0.08em] text-strong">FLOWX</span>
        </div>
        <nav className="flex flex-col gap-4">
          {NAV.map((g) => (
            <div key={g.stage} className="flex flex-col gap-1">
              {g.title && (
                <div className={`px-2.5 pb-1 flex flex-col gap-0.5 ${stage === g.stage ? 'text-accent' : 'text-muted'}`}>
                  <span className="text-[13px] font-bold">{g.title}</span>
                  <span className="text-[11px] opacity-80">{g.sub}</span>
                </div>
              )}
              {g.items.map((it) => {
                const active = new RegExp(it.match).test(pathname);
                return (
                  <NavLink
                    key={it.to}
                    to={it.to}
                    className={`flex items-center gap-2.5 rounded-lg px-3 min-h-10 text-sm no-underline ${active ? 'bg-navon text-strong font-bold' : 'text-text2 hover:bg-surface2'}`}
                  >
                    <span className={`inline-block w-1.5 h-1.5 rounded-[2px] ${active ? 'bg-accent' : 'bg-line4'}`} />
                    {it.label}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="flex flex-col gap-2 px-2.5">
          <div className="text-xs text-muted">製品</div>
          {PRODUCTS.map((p) => (
            <NavLink key={p.id} to={`/products/${p.id}`} className="flex items-center gap-2 text-[13px] text-text2 no-underline hover:text-text">
              <span className="inline-block w-2 h-2 rounded-[2px]" style={{ background: p.color }} />
              {p.name}<span className="text-[11px] text-muted truncate">{p.desc.replace(/（.*）/, '')}</span>
            </NavLink>
          ))}
        </div>
        <div className="mt-auto rounded-xl bg-surface2 p-3 flex flex-col gap-1">
          <div className="text-xs text-muted">表示中の会社</div>
          <div className="text-sm font-bold">サンプルシステムズ（架空）</div>
          <div className="text-xs text-muted">業務パッケージメーカー・エンジニア30名</div>
        </div>
      </aside>

      <main className="flex-[999_1_640px] min-w-0 flex flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 px-7 py-4 border-b border-line">
          <label className="inline-flex items-center gap-2 text-sm">
            <span className="sr-only">期間</span>
            <select
              value={s.month}
              onChange={(e) => d({ type: 'month', month: e.target.value as Month })}
              className="bg-surface text-text border border-line3 rounded-lg px-3 min-h-10 text-sm"
            >
              {MONTHS.map((m) => <option key={m.id} value={m.id}>{m.label}度</option>)}
            </select>
          </label>
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
            <NavLink to="/about" className={`inline-flex items-center rounded-full border px-3.5 min-h-9 text-[13px] no-underline ${stage === 'about' ? 'border-accent text-accent' : 'border-line3 text-text'}`}>FLOWXのしくみ</NavLink>
            {words && (
              <span className="relative" data-notr>
                <button type="button" onClick={() => setWordsOpen((v) => !v)} aria-expanded={wordsOpen}
                  className="inline-flex items-center rounded-full border border-line3 bg-surface2 text-text px-3.5 min-h-9 text-[13px]">ことばの対応</button>
                {wordsOpen && (
                  <div className="absolute right-0 top-11 z-40 w-[300px] rounded-xl border border-line3 bg-surface p-4 shadow-lg flex flex-col gap-1.5 text-[13px] text-text">
                    <div className="font-bold">このテーマの言葉 → 標準の言葉</div>
                    {words.table.map(([a, b]) => (
                      <div key={a} className="flex justify-between gap-3 border-b border-line2 pb-1"><b>{a}</b><span className="text-muted">{b}</span></div>
                    ))}
                    <div className="text-xs text-muted pt-1">数字と計算は、どのテーマでも同じです。</div>
                  </div>
                )}
              </span>
            )}
            <label className="inline-flex items-center gap-1.5 text-[13px] text-text">
              <span>テーマ</span>
              <select
                value={s.theme}
                onChange={(e) => d({ type: 'theme', value: e.target.value as Theme })}
                className="bg-surface2 text-text border border-line3 rounded-full px-3 min-h-9 text-[13px]"
              >
                {THEMES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </label>
            <span>最終同期 11/30 06:00</span>
            {['Redmine', 'GitHub', 'Slack', 'サポート'].map((x) => (
              <span key={x} className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-good" />{x}</span>
            ))}
            <span className="rounded-full bg-surface2 px-3 py-1 text-text2">開発部長</span>
          </div>
        </header>
        <div className="w-full max-w-[1120px] wide:max-w-[1600px] box-border p-7 flex flex-col gap-[22px]">
          <LoopTag path={pathname} />
          <Outlet />
        </div>
      </main>

      <EvidencePanel />
      {s.toast && (
        <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-lg bg-strong text-bg px-5 py-3 text-sm font-bold shadow-lg z-50">
          {s.toast}
        </div>
      )}
    </div>
  );
}
