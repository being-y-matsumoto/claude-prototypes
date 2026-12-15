import { createContext, useContext, useEffect, useReducer, type ReactNode } from 'react';
import type { Month, ProjectMeasure, SkillCategory, Strategy, Talent } from './types';
import { PRODUCTS, DEFAULT_THRESHOLD, NEXT_PLAN_NOTES } from './data/products';
import { PLAN_PROJECTS, RETROS, TALENTS } from './data/plan';

type Theme = 'dark' | 'light';

export interface State {
  month: Month;
  theme: Theme;
  decided: ProjectMeasure[]; // 12月の打ち手（7-5 で登録）
  talents: Talent[]; // 稼働可能率・ヒアリング状況がセッション内で変わる
  planStatus: Record<string, '未着手' | '編成中' | '確定'>;
  planAssigned: Record<string, Partial<Record<SkillCategory, number>>>; // 編成を確定したときの充足数
  teamSelection: Record<string, string[]>; // 案件ごとの選択中の候補
  teamMembers: Record<string, string[]>; // 確定したメンバー
  strategies: Record<string, Strategy>;
  appliedStrategies: Record<string, Strategy> | null; // 「次の計画に反映する」を押したときの値
  nextNotes: Record<string, string>;
  learnings: string[];
  threshold: number;
  toast: string | null;
}

type Action =
  | { type: 'month'; month: Month }
  | { type: 'theme' }
  | { type: 'decide'; measure: ProjectMeasure }
  | { type: 'undecide'; id: string }
  | { type: 'distribute' }
  | { type: 'toggleCandidate'; projectId: string; talentId: string }
  | { type: 'confirmTeam'; projectId: string; assigned: Partial<Record<SkillCategory, number>> }
  | { type: 'strategy'; productId: string; value: Strategy }
  | { type: 'nextNote'; productId: string; value: string }
  | { type: 'applyStrategies' }
  | { type: 'learning'; text: string }
  | { type: 'threshold'; value: number }
  | { type: 'toast'; message: string | null };

function loadTheme(): Theme {
  try {
    return localStorage.getItem('flowx-theme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

const initial: State = {
  month: '2026-11',
  theme: 'dark',
  decided: [],
  talents: TALENTS,
  planStatus: Object.fromEntries(PLAN_PROJECTS.map((p) => [p.id, p.initialStatus])),
  planAssigned: {},
  teamSelection: {},
  teamMembers: {},
  strategies: Object.fromEntries(PRODUCTS.map((p) => [p.id, p.strategy])),
  appliedStrategies: null,
  nextNotes: { ...NEXT_PLAN_NOTES },
  learnings: RETROS[0].initialLearnings,
  threshold: DEFAULT_THRESHOLD,
  toast: null,
};

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'month':
      return { ...s, month: a.month };
    case 'theme':
      return { ...s, theme: s.theme === 'dark' ? 'light' : 'dark' };
    case 'decide': {
      const key = (m: ProjectMeasure) => m.projectId + ':' + [...m.optionIds].sort().join('+');
      if (s.decided.some((m) => key(m) === key(a.measure))) {
        return { ...s, toast: 'この打ち手はすでに登録されています' };
      }
      const others = s.decided.filter((m) => m.projectId !== a.measure.projectId);
      return { ...s, decided: [...others, a.measure], toast: '12月の打ち手に登録しました' };
    }
    case 'undecide':
      return { ...s, decided: s.decided.filter((m) => m.id !== a.id), toast: '登録を取り消しました' };
    case 'distribute':
      return {
        ...s,
        talents: s.talents.map((t) => (t.hearingStatus === '配布前' ? { ...t, hearingStatus: '未回答' } : t)),
        toast: 'ヒアリングシートを配布しました',
      };
    case 'toggleCandidate': {
      const cur = s.teamSelection[a.projectId] ?? [];
      const next = cur.includes(a.talentId) ? cur.filter((x) => x !== a.talentId) : [...cur, a.talentId];
      return { ...s, teamSelection: { ...s.teamSelection, [a.projectId]: next } };
    }
    case 'confirmTeam': {
      const sel = s.teamSelection[a.projectId] ?? [];
      return {
        ...s,
        planStatus: { ...s.planStatus, [a.projectId]: '確定' },
        planAssigned: { ...s.planAssigned, [a.projectId]: a.assigned },
        teamMembers: { ...s.teamMembers, [a.projectId]: sel },
        talents: s.talents.map((t) =>
          sel.includes(t.id) ? { ...t, availabilityPct: Math.max(0, t.availabilityPct - 30) } : t),
        toast: sel.length + '名をメンバーに決めました',
      };
    }
    case 'strategy':
      return { ...s, strategies: { ...s.strategies, [a.productId]: a.value } };
    case 'nextNote':
      return { ...s, nextNotes: { ...s.nextNotes, [a.productId]: a.value } };
    case 'applyStrategies':
      return { ...s, appliedStrategies: { ...s.strategies }, toast: '来月の方針と次の案件に反映しました' };
    case 'learning':
      return { ...s, learnings: [...s.learnings, a.text], toast: '学びを保存しました' };
    case 'threshold':
      return { ...s, threshold: a.value };
    case 'toast':
      return { ...s, toast: a.message };
  }
}

const Ctx = createContext<{ s: State; d: React.Dispatch<Action> } | null>(null);

export function StateProvider({ children }: { children: ReactNode }) {
  const [s, d] = useReducer(reducer, { ...initial, theme: loadTheme() });
  useEffect(() => {
    document.documentElement.classList.toggle('light', s.theme === 'light');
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
