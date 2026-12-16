import { OUTSOURCE, PAIR_RECORDS, PEOPLE, type Person, type Skill } from '../data/plan';
import type { Strategy } from '../types';
import { availability, estimate, singleHolders, teamFill, type NewProject } from './estimate';

/**
 * チームの総合力（0〜100）と、相乗効果（＋）・リスク（−）、6軸のレーダー。数字はすべて仮のルール。
 * 個人の点数は出さず、チームの条件と組み合わせだけで上げ下げする。
 */
export interface Effect { label: string; reason: string; value: number; axis: Axis }
export type Axis = '技術' | '進める力' | '品質' | '余力' | '連携' | '管理のしやすさ';
export const AXES: Axis[] = ['技術', '進める力', '品質', '余力', '連携', '管理のしやすさ'];

const TECH: Skill[] = ['フロントエンド', 'バックエンド', 'データ/DB', 'インフラ/クラウド'];
const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));

export function teamPower(selected: string[], outsource: number, proj: NewProject, need: { category: Skill; required: number }[], strategies: Record<string, Strategy>) {
  const people = PEOPLE.filter((p) => selected.includes(p.id));
  const { filled, outSlots } = teamFill(selected, outsource, need);
  // そのスキルで一番できる人のレベル（外注は2として数える）
  const best = (k: Skill) => Math.max(0, ...people.map((p) => p.levels[k]), outSlots.includes(k) ? 2 : 0);
  const avgLv = (ks: Skill[]) => (ks.length ? ks.reduce((n, k) => n + best(k), 0) / ks.length : 0);
  const techNeeded = TECH.filter((k) => need.some((n) => n.category === k));
  const qualityNeeded: Skill[] = ['テスト/QA', ...(need.some((n) => n.category === 'セキュリティ') ? ['セキュリティ' as Skill] : [])];
  const headcount = people.length + outsource;
  const avail = headcount ? (people.reduce((n, p) => n + availability(p, strategies), 0) + outsource * 100) / headcount : 0;

  const base: Record<Axis, number> = {
    技術: clamp((avgLv(techNeeded) / 3) * 100),
    進める力: clamp((avgLv(['PM', '要件定義']) / 3) * 100),
    品質: clamp((avgLv(qualityNeeded) / 3) * 100),
    余力: clamp(avail),
    連携: headcount > 1 ? 60 : 0,
    管理のしやすさ: headcount ? 100 : 0,
  };

  // 相乗効果（＋）とリスク（−）
  const effects: Effect[] = [];
  for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) {
    const a = people[i], b = people[j];
    const r = PAIR_RECORDS.find((x) => (x.a === a.id && x.b === b.id) || (x.a === b.id && x.b === a.id));
    if (r) effects.push({ label: `${a.name}×${b.name}`, reason: `${r.project}で、${r.evidence}`, value: r.verdict === '良い' ? (r.days <= -2 ? 5 : 3) : -(r.days >= 3 ? 6 : 4), axis: '連携' });
  }
  const capacity = people.length * OUTSOURCE.perInternal;
  const over = Math.max(0, outsource - capacity);
  if (over > 0) effects.push({ label: '外注が管理できる人数を超えた', reason: `外注${outsource}名に対して、社内で見られるのは${capacity}名まで`, value: -5 * over, axis: '管理のしやすさ' });
  const pct = headcount ? (outsource / headcount) * 100 : 0;
  if (pct > 40) effects.push({ label: '外注の割合が40%を超えた', reason: `外注の割合 ${Math.round(pct)}%。過去は41%以上で平均9日の遅れ`, value: -4, axis: '管理のしやすさ' });
  const thin = people.filter((p) => availability(p, strategies) < 50);
  thin.forEach((p: Person) => effects.push({ label: '兼務で手が少ない', reason: `${p.name}の稼働可能は${availability(p, strategies)}%`, value: -2, axis: '余力' }));
  const singles = singleHolders().filter((x) => need.some((n) => n.category === x.s) && x.holders.some((h) => selected.includes(h.id)));
  singles.forEach((x) => effects.push({ label: `${x.s}ができる人が1人だけ`, reason: `${x.holders[0].name}が抜けると止まる`, value: -3, axis: '品質' }));

  const after: Record<Axis, number> = { ...base };
  for (const e of effects) after[e.axis] = clamp(after[e.axis] + e.value * 2);

  // 素の力：枠の埋まり具合 ×（技術・進める力・品質・余力の平均）
  const totalNeed = need.reduce((n, x) => n + x.required, 0);
  const totalFilled = need.reduce((n, x) => n + Math.min(x.required, filled[x.category] ?? 0), 0);
  const coverage = totalNeed ? totalFilled / totalNeed : 0;
  const baseScore = headcount ? clamp(coverage * ((base.技術 + base.進める力 + base.品質 + base.余力) / 4)) : 0;
  const buff = effects.filter((e) => e.value > 0).reduce((n, e) => n + e.value, 0);
  const debuff = effects.filter((e) => e.value < 0).reduce((n, e) => n + e.value, 0);
  const score = headcount ? clamp(baseScore + buff + debuff) : 0;

  // 今回のプロジェクトに求められる水準（特性から）
  const e = estimate(proj);
  const required: Record<Axis, number> = {
    技術: clamp(40 + proj.novelty * 10),
    進める力: clamp(30 + (proj.ambiguity + proj.coordination) * 6),
    品質: proj.type === '法改正' ? 85 : 65,
    余力: clamp(40 + e.tightness * 8),
    連携: 60,
    管理のしやすさ: 70,
  };
  const radar = AXES.map((axis) => ({ axis, before: base[axis], after: after[axis], required: required[axis] }));
  const short = AXES.filter((a) => after[a] < required[a]);
  return { score, baseScore, buff, debuff, effects, radar, short, coverage, headcount };
}
