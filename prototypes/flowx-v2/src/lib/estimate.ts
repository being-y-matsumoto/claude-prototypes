import { PAST_PROJECTS, PEOPLE, SKILLS, type PastProject, type Person, type ProjectType, type Skill } from '../data/plan';
import type { ProductId, Strategy } from '../types';
import { addBusinessDays, calendarDays } from './calc';

export interface NewProject {
  name: string; productId: ProductId; type: ProjectType; start: string; desired: string; revenue: number;
  screens: number; integrations: number; ambiguity: number; novelty: number; coordination: number;
}

/** 規模の単位＝画面数＋連携先×2 */
export const unitsOf = (x: { screens: number; integrations: number }) => x.screens + x.integrations * 2;

/** 似ている過去のプロジェクト（同じ製品・同じ種類・近い規模ほど上） */
export function similar(np: NewProject) {
  const u = unitsOf(np);
  return PAST_PROJECTS.map((p) => ({
    p, score: (p.productId === np.productId ? 3 : 0) + (p.type === np.type ? 3 : 0) - Math.abs(unitsOf(p) - u) / 4,
  })).sort((a, b) => b.score - a.score).slice(0, 3).map((x) => x.p);
}

const median = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

const addMonths = (start: string, months: number) => {
  const d = new Date(start + 'T00:00:00');
  d.setDate(d.getDate() + Math.round(months * 30.4));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function estimate(np: NewProject) {
  const sims = similar(np);
  const u = unitsOf(np);
  const costPer = sims.map((p) => p.cost / unitsOf(p));
  const monthPer = sims.map((p) => p.months / unitsOf(p));
  // 曖昧さ・新しさ・社内調整が3を超えるごとに、工数を5%ずつ上乗せ
  const factor = 1 + 0.05 * (Math.max(0, np.ambiguity - 3) + Math.max(0, np.novelty - 3) + Math.max(0, np.coordination - 3));
  const cost = Math.round(u * median(costPer) * factor);
  const costLo = Math.round(u * Math.min(...costPer) * factor);
  const costHi = Math.round(u * Math.max(...costPer) * factor);
  const months = Math.round(u * median(monthPer) * factor * 10) / 10;
  const monthsLo = Math.round(u * Math.min(...monthPer) * factor * 10) / 10;
  const monthsHi = Math.round(u * Math.max(...monthPer) * factor * 10) / 10;
  const release = addMonths(np.start, months);
  const avgDelay = Math.round(sims.reduce((n, p) => n + p.delay, 0) / sims.length);
  const releaseIfDelay = addBusinessDays(release, avgDelay);
  const people = needs(np).reduce((n, x) => n + x.required, 0);
  const costPerDay = Math.round((cost / (months * 21)) * 10) / 10; // 1営業日あたりの開発費
  const delayCost = Math.round(avgDelay * costPerDay);
  const delayShift = Math.round((np.revenue * calendarDays(release, releaseIfDelay)) / 30);
  const payback = np.revenue > 0 ? Math.round((cost / np.revenue) * 10) / 10 : null;
  const deadlineGap = calendarDays(release, np.desired); // ＋なら余裕
  const deadlineGapIfDelay = calendarDays(releaseIfDelay, np.desired);
  const tightness = deadlineGapIfDelay >= 30 ? 2 : deadlineGapIfDelay >= 0 ? 3 : deadlineGap >= 0 ? 4 : 5;
  return { sims, u, factor, cost, costLo, costHi, months, monthsLo, monthsHi, release, avgDelay, releaseIfDelay, people, costPerDay, delayCost, delayShift, payback, deadlineGap, deadlineGapIfDelay, tightness };
}

export function characteristics(np: NewProject, tightness: number) {
  const size = Math.min(5, Math.max(1, Math.round(unitsOf(np) / 4)));
  return [
    { axis: '要件の曖昧さ', value: np.ambiguity },
    { axis: '技術の新しさ', value: np.novelty },
    { axis: '規模', value: size },
    { axis: '社内調整の多さ', value: np.coordination },
    { axis: '期限の厳しさ', value: tightness },
  ];
}
export function pastCharacteristics(p: PastProject) {
  const base: Record<string, number[]> = {
    c15: [3, 2, 3, 3, 3], c20: [3, 2, 3, 2, 3], a28: [4, 2, 4, 5, 4], a29: [3, 2, 2, 4, 3], 'b-kintai': [4, 2, 3, 5, 4], b26: [2, 1, 2, 2, 5],
  };
  const v = base[p.id];
  return ['要件の曖昧さ', '技術の新しさ', '規模', '社内調整の多さ', '期限の厳しさ'].map((axis, i) => ({ axis, value: v[i] }));
}

/** 必要なスキルと人数（入力から決める簡単なルール） */
export function needs(np: NewProject): { category: Skill; required: number; why: string }[] {
  const out: { category: Skill; required: number; why: string }[] = [
    { category: 'PM', required: 1, why: '1プロジェクトに1名' },
    { category: 'フロントエンド', required: Math.max(1, Math.ceil(np.screens / 10)), why: `画面${np.screens}つ（10画面に1名）` },
    { category: 'バックエンド', required: 1, why: '基本1名' },
    { category: 'データ/DB', required: np.integrations >= 2 ? 2 : 1, why: `連携先${np.integrations}つ（2つ以上で2名）` },
    { category: 'テスト/QA', required: 1, why: '基本1名' },
  ];
  if (np.novelty >= 3) out.push({ category: 'インフラ/クラウド', required: 1, why: '技術の新しさ3以上' });
  if (np.ambiguity >= 4) out.push({ category: '要件定義', required: 1, why: '要件の曖昧さ4以上' });
  if (np.type === '法改正') out.push({ category: 'セキュリティ', required: 1, why: '法改正は個人情報の扱いを確認' });
  return out;
}

/** 戦略によって空く人を反映した稼働可能率 */
export function availability(p: Person, strategies: Record<string, Strategy>) {
  return strategies[p.productId] === '終わらせる' ? Math.min(100, p.availabilityPct + 50) : p.availabilityPct;
}

/** スキルごとの「出せる人数」（レベル2以上・稼働可能30%以上） */
export function supply(strategies: Record<string, Strategy>) {
  return Object.fromEntries(SKILLS.map((s) => [s, PEOPLE.filter((p) => p.levels[s] >= 2 && availability(p, strategies) >= 30).length])) as Record<Skill, number>;
}

/** レベル2以上が1人しかいないスキル */
export function singleHolders() {
  return SKILLS.map((s) => ({ s, holders: PEOPLE.filter((p) => p.levels[s] >= 2) })).filter((x) => x.holders.length === 1);
}

/** 選んだ人を必要スキルに割り当てる（レベルの高い枠から。1人は1つの枠） */
export function assign(selected: string[], need: { category: Skill; required: number }[]) {
  const filled: Partial<Record<Skill, number>> = {};
  const slot: Record<string, Skill | null> = {};
  const people = PEOPLE.filter((p) => selected.includes(p.id));
  for (const p of people) {
    const cands = need.filter((n) => p.levels[n.category] >= 2 && (filled[n.category] ?? 0) < n.required)
      .sort((a, b) => p.levels[b.category] - p.levels[a.category]);
    const c = cands[0]?.category ?? null;
    if (c) filled[c] = (filled[c] ?? 0) + 1;
    slot[p.id] = c;
  }
  return { filled, slot };
}

/** 外注も含めた枠の埋まり方。外注は、社内で埋まらなかった枠に先頭から入る */
export function teamFill(selected: string[], outsource: number, need: { category: Skill; required: number }[]) {
  const { filled, slot } = assign(selected, need);
  const all: Partial<Record<Skill, number>> = { ...filled };
  const outSlots: Skill[] = [];
  let left = outsource;
  for (const n of need) {
    while (left > 0 && (all[n.category] ?? 0) < n.required) { all[n.category] = (all[n.category] ?? 0) + 1; outSlots.push(n.category); left--; }
  }
  return { filled: all, slot, outSlots, unused: left };
}

/** 過去のプロジェクトの、外注の割合ごとの平均の遅れ */
export function outsourceBands() {
  const bands = [
    { label: '0〜20%', min: 0, max: 20 },
    { label: '21〜40%', min: 21, max: 40 },
    { label: '41%以上', min: 41, max: 100 },
  ];
  return bands.map((b) => {
    const ps = PAST_PROJECTS.filter((p) => p.outsourcePct >= b.min && p.outsourcePct <= b.max);
    const avg = ps.length ? Math.round((ps.reduce((n, p) => n + p.delay, 0) / ps.length) * 10) / 10 : 0;
    return { ...b, projects: ps, avg };
  });
}
