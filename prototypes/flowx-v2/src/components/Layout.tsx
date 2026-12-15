import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../state';
import { MONTHS } from '../data/products';
import { PRODUCTS } from '../data/products';
import { EvidencePanel } from './Evidence';
import type { Month } from '../types';

const NAV: { stage: 'run' | 'review' | 'plan'; title: string; sub: string; items: { to: string; label: string; match: string }[] }[] = [
  { stage: 'run', title: '実行・改善', sub: '今の状況と打ち手', items: [
    { to: '/', label: 'ホーム', match: '^/$' },
    { to: '/products/A', label: '製品', match: '^/products' },
    { to: '/releases/a30', label: 'リリースの遅れと原因', match: '^/releases/[^/]+$' },
    { to: '/releases/a30/measures', label: '打ち手の試算', match: '/measures$' },
  ] },
  { stage: 'review', title: '評価', sub: '答え合わせ', items: [
    { to: '/review', label: '月次評価', match: '^/review' },
  ] },
  { stage: 'plan', title: '計画', sub: '選び直して次へ', items: [
    { to: '/plan', label: '選び直しと次のリリース', match: '^/plan' },
  ] },
];

function stageOf(path: string) {
  if (path.startsWith('/plan')) return 'plan';
  if (path.startsWith('/review')) return 'review';
  if (path.startsWith('/about')) return 'about';
  return 'run';
}

export default function Layout() {
  const { s, d } = useApp();
  const { pathname } = useLocation();
  const stage = stageOf(pathname);

  return (
    <div className="min-h-screen bg-bg text-text flex flex-wrap">
      <aside aria-label="メニュー" className="flex-[1_1_220px] max-w-full bg-side border-r border-line px-3.5 py-5 box-border flex flex-col gap-5">
        <div className="flex items-center gap-2.5 px-2.5">
          <svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true"><path d="M1 3h7l4 8h9M14 3h7" stroke="var(--accent)" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
          <span className="font-bold tracking-[0.08em] text-strong">FLOWX</span>
        </div>
        <nav className="flex flex-col gap-4">
          {NAV.map((g) => (
            <div key={g.stage} className="flex flex-col gap-1">
              {g.title && (
                <div className={`px-2.5 pb-1 flex items-baseline gap-2 ${stage === g.stage ? 'text-accent' : 'text-muted'}`}>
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
            <button
              type="button"
              onClick={() => d({ type: 'theme' })}
              className="inline-flex items-center gap-1.5 rounded-full border border-line3 bg-surface2 text-text px-3.5 min-h-9 text-[13px]"
            >
              ◐ {s.theme === 'dark' ? 'ライトにする' : 'ダークにする'}
            </button>
            <span>最終同期 11/30 06:00</span>
            {['Redmine', 'GitHub', 'Slack', 'サポート'].map((x) => (
              <span key={x} className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-good" />{x}</span>
            ))}
            <span className="rounded-full bg-surface2 px-3 py-1 text-text2">開発部長</span>
          </div>
        </header>
        <div className="w-full max-w-[1120px] wide:max-w-[1600px] box-border p-7 flex flex-col gap-[22px]">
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
