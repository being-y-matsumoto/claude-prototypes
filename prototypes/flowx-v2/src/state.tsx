import { createContext, useContext, useEffect, useReducer, type ReactNode } from 'react';
import type { DecidedMeasure, Month, Strategy } from './types';
import { PRODUCTS, DEFAULT_THRESHOLD, NEXT_NOTES } from './data/products';
import type { EvidenceKey } from './components/Evidence';
import { NEW_PROJECT_DEFAULT, RETRO } from './data/plan';
import type { NewProject } from './lib/estimate';

export type Theme = 'dark' | 'light' | 'war' | 'rail' | 'sengoku';
export const THEMES: { id: Theme; label: string }[] = [
  { id: 'dark', label: 'ダーク（標準）' },
  { id: 'light', label: 'ライト' },
  { id: 'war', label: '作戦司令室（戦略ゲーム風）' },
  { id: 'rail', label: '鉄道すごろく（ボードゲーム風）' },
  { id: 'sengoku', label: '戦国国盗り（歴史シミュレーション風）' },
];

export interface State {
  month: Month;
  theme: Theme;
  decided: DecidedMeasure[];
  strategies: Record<string, Strategy>;
  applied: Record<string, Strategy> | null;
  notes: Record<string, string>;
  threshold: number;
  teamSel: string[];
  teamConfirmed: boolean;
  teamOut: number;
  evidence: EvidenceKey | null;
  toast: string | null;
  np: NewProject;
  planned: NewProject | null;
  learnings: string[];
}

type Action =
  | { type: 'month'; month: Month }
  | { type: 'theme'; value: Theme }
  | { type: 'decide'; measure: DecidedMeasure }
  | { type: 'undecide'; id: string }
  | { type: 'strategy'; productId: string; value: Strategy }
  | { type: 'note'; productId: string; value: string }
  | { type: 'apply' }
  | { type: 'threshold'; value: number }
  | { type: 'toggleTalent'; id: string }
  | { type: 'confirmTeam' }
  | { type: 'outsource'; delta: number }
  | { type: 'evidence'; key: EvidenceKey | null }
  | { type: 'toast'; message: string | null }
  | { type: 'np'; patch: Partial<NewProject> }
  | { type: 'npReset' }
  | { type: 'register' }
  | { type: 'learning'; text: string };

function loadTheme(): Theme {
  try {
    const v = localStorage.getItem('flowx-theme');
    return v === 'light' || v === 'war' || v === 'rail' || v === 'sengoku' ? v : 'dark';
  } catch {
    return 'dark';
  }
}

const initial: State = {
  month: '2026-11',
  theme: 'dark',
  decided: [],
  strategies: Object.fromEntries(PRODUCTS.map((p) => [p.id, p.strategy])),
  applied: null,
  notes: { ...NEXT_NOTES },
  threshold: DEFAULT_THRESHOLD,
  teamSel: [],
  teamConfirmed: false,
  teamOut: 0,
  evidence: null,
  toast: null,
  np: { ...NEW_PROJECT_DEFAULT },
  planned: null,
  learnings: [...RETRO.initialLearnings],
};

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'month': return { ...s, month: a.month };
    case 'theme': return { ...s, theme: a.value };
    case 'decide': {
      const same = s.decided.find((m) => m.releaseId === a.measure.releaseId);
      if (same && same.optionIds.join('+') === a.measure.optionIds.join('+')) return { ...s, toast: 'この打ち手はすでに登録されています' };
      return { ...s, decided: [...s.decided.filter((m) => m.releaseId !== a.measure.releaseId), a.measure], toast: same ? '12月の打ち手を入れ替えました' : '12月の打ち手に登録しました' };
    }
    case 'undecide': return { ...s, decided: s.decided.filter((m) => m.id !== a.id), toast: '登録を取り消しました' };
    case 'strategy': return { ...s, strategies: { ...s.strategies, [a.productId]: a.value } };
    case 'note': return { ...s, notes: { ...s.notes, [a.productId]: a.value } };
    case 'apply': return { ...s, applied: { ...s.strategies }, toast: '来月の方針と、新しいプロジェクトの計画に反映しました' };
    case 'threshold': return { ...s, threshold: a.value };
    case 'toggleTalent':
      if (s.teamConfirmed) return s;
      return { ...s, teamSel: s.teamSel.includes(a.id) ? s.teamSel.filter((x) => x !== a.id) : [...s.teamSel, a.id] };
    case 'confirmTeam': return { ...s, teamConfirmed: true, toast: s.teamSel.length + '名' + (s.teamOut ? `と外注${s.teamOut}名` : '') + 'をメンバーに決めました' };
    case 'outsource':
      if (s.teamConfirmed) return s;
      return { ...s, teamOut: Math.max(0, Math.min(8, s.teamOut + a.delta)) };
    case 'evidence': return { ...s, evidence: a.key };
    case 'toast': return { ...s, toast: a.message };
    case 'np': return { ...s, np: { ...s.np, ...a.patch } };
    case 'npReset': return { ...s, np: { ...NEW_PROJECT_DEFAULT } };
    case 'register': return { ...s, planned: { ...s.np }, teamSel: [], teamOut: 0, teamConfirmed: false, toast: '計画として登録しました。体制とスキルマップへ送りました' };
    case 'learning': return { ...s, learnings: [...s.learnings, a.text], toast: '学びを保存しました。新しいプロジェクトの計画に出ます' };
  }
}

const Ctx = createContext<{ s: State; d: React.Dispatch<Action> } | null>(null);

export function StateProvider({ children }: { children: ReactNode }) {
  const [s, d] = useReducer(reducer, { ...initial, theme: loadTheme() });
  useEffect(() => {
    document.documentElement.classList.toggle('light', s.theme === 'light');
    document.documentElement.classList.toggle('war', s.theme === 'war');
    document.documentElement.classList.toggle('rail', s.theme === 'rail');
    document.documentElement.classList.toggle('sengoku', s.theme === 'sengoku');
    try {
      localStorage.setItem('flowx-theme', s.theme);
    } catch {
      /* 保存できなくても動作は続ける */
    }
  }, [s.theme]);
  useEffect(() => {
    if (!s.toast) return;
    const t = setTimeout(() => d({ type: 'toast', message: null }), 2600);
    return () => clearTimeout(t);
  }, [s.toast]);
  return <Ctx.Provider value={{ s, d }}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('StateProvider がありません');
  return v;
}
