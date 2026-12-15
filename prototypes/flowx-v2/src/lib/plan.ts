import { PLAN_PROJECTS, SKILLS, TALENTS } from '../data/plan';
import { PRODUCTS } from '../data/products';
import type { SkillCategory, Talent } from '../types';
import type { State } from '../state';

export function assignedOf(s: State, projectId: string, cat: SkillCategory) {
  const pp = PLAN_PROJECTS.find((p) => p.id === projectId)!;
  const over = s.planAssigned[projectId];
  if (over) return Math.min(over[cat] ?? 0, pp.skillNeeds.find((n) => n.category === cat)?.requiredPeople ?? 0);
  return pp.skillNeeds.find((n) => n.category === cat)?.assignedPeople ?? 0;
}

export function needsOf(s: State, projectId: string) {
  const pp = PLAN_PROJECTS.find((p) => p.id === projectId)!;
  return SKILLS.map((c) => {
    const n = pp.skillNeeds.find((x) => x.category === c);
    return { category: c, required: n?.requiredPeople ?? 0, assigned: assignedOf(s, projectId, c), demand: n?.demandScore ?? 0 };
  });
}

export function unfilledCount(s: State, projectId: string) {
  return needsOf(s, projectId).filter((n) => n.required > n.assigned).length;
}

export function strategyOf(s: State, productId: string) {
  return (s.appliedStrategies ?? Object.fromEntries(PRODUCTS.map((p) => [p.id, p.strategy])))[productId];
}

/** 選んだ人を、必要スキルに順に割り当てる（1人は1カテゴリだけに数える） */
export function coverage(talentIds: string[], needs: { category: SkillCategory; required: number }[], talents: Talent[] = TALENTS) {
  const filled: Partial<Record<SkillCategory, number>> = {};
  const who: Record<string, SkillCategory | null> = {};
  for (const id of talentIds) {
    const t = talents.find((x) => x.id === id)!;
    const cat = t.topSkills.find((c) => (filled[c] ?? 0) < (needs.find((n) => n.category === c)?.required ?? 0)) ?? null;
    if (cat) filled[cat] = (filled[cat] ?? 0) + 1;
    who[id] = cat;
  }
  return { filled, who };
}
