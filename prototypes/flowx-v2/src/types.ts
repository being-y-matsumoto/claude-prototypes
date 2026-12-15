export type Stage = 'plan' | 'run' | 'review';
export type ProductId = 'A' | 'B' | 'C';
export type Month = '2026-09' | '2026-10' | '2026-11' | '2026-12';
export type Strategy = '伸ばす' | '守る' | '畳む';
export type Status = '順調' | '注意' | '要判断' | '完了';

export interface Product {
  id: ProductId;
  name: string;
  strategy: Strategy;
  monthlyCost: number; // 製品にかかる月の人件費(万円)
  people: number;
}

export type SkillCategory =
  | 'フロントエンド' | 'バックエンド' | 'データ/DB' | 'インフラ/クラウド' | 'PM'
  | '要件定義' | 'テスト/QA' | 'セキュリティ' | 'UI/UX' | 'モバイル';

export interface RadarPoint { axis: string; value: number; note: string } // 0-5
export interface SkillNeed { category: SkillCategory; requiredPeople: number; assignedPeople: number; demandScore: number }

export interface Project {
  id: string;
  name: string;
  client: string;
  color: string;
  productId: ProductId;
  kind: '請負' | 'SES';
  progressPct: number;
  effortPlanH: number;
  effortActualH: number;
  bac: number; // 総予算=完成までの計画コスト(万円)
  planGrossProfit: number;
  // 期間(月)で変わる値は ProjectSnapshot に持つ
  characteristics: RadarPoint[];
  skillNeeds: SkillNeed[];
  start: string; // YYYY-MM-DD
  plannedEnd: string;
}

export interface ProjectSnapshot {
  projectId: string;
  month: Month;
  status: Status;
  delayDays: number;
  delayCost: number;
  overBudgetCost: number;
}

export interface SesContract {
  id: string; name: string; client: string; productId: ProductId;
  people: number; monthlySales: number; endDate: string; status: Status; note: string;
}

export interface Talent {
  id: string; name: string; dept: string; role: string;
  topSkills: SkillCategory[]; techStack: string[];
  availabilityPct: number;
  hearingStatus: '回答済み' | '未回答' | '配布前';
  type?: string;
}

export interface Candidate {
  talentId: string; projectId: string;
  matchScore: number;
  breakdown: { skill: number; fit: number; tech: number; availability: number };
  strengths: string[]; concerns: string[];
}

export type CauseLabel = '回答待ち' | '手戻り' | '担当の集中' | 'レビュー待ち';
export interface DelayCause { projectId: string; label: CauseLabel; days: number; note: string; evidence: string[] }
export interface OverCause { projectId: string; label: string; amount: number; note: string; evidence: string[] }

export interface EffortMix { productId: ProductId; month: Month; earn: number; chased: number; fix: number }
export interface StageWait { productId: ProductId; stage: string; avgWaitDays: number }

export interface EvmPoint { projectId: string; month: string; pv?: number; ev?: number; ac?: number; forecast?: number }

export interface MeasureOption { id: string; projectId: string; label: string; detail: string }
export interface MeasureCombo { projectId: string; optionIds: string[]; delayDays: number; addedCost: number; grossProfit: number }

export type Judgement = '効いた' | '一部効いた' | '効かず' | '継続';

export interface ProjectMeasure {
  id: string; month: Month; projectId: string; label: string; optionIds: string[];
  delayDays: number; addedCost: number; grossProfit: number;
  result?: Judgement; protectedGrossProfit?: number; nextStep?: string;
}

export interface Improvement {
  id: string; productId: ProductId; label: string; aim: string;
  result?: Judgement; outcome?: string; money?: string;
}

export interface IntentGap {
  productId: ProductId;
  verdict: 'ズレ' | '一致' | '詰まり';
  summary: string;
  amountPerMonth: number;
}

export interface PlanProject {
  id: string; name: string; productId: ProductId;
  sizeManMonths: number; difficulty: number;
  similarProjectId: string | null;
  initialStatus: '未着手' | '編成中' | '確定';
  characteristics: RadarPoint[];
  similarCharacteristics: RadarPoint[];
  skillNeeds: SkillNeed[];
}

export interface Report {
  projectId: string;
  title: string; summary: string;
  progressLabel: string; progress: string;
  releaseLabel: string; release: string;
  timeline: { start: number; plannedEnd: number; forecastEnd: number }; // 9/1 からの日数
  done: string[]; next: string[];
  delaySegs: { label: string; days: number; kind: 'ours' | 'client'; color: string }[];
  explanation: string;
  asks: { what: string; asked: string; due: string }[];
  memoNotes: string[];
}

export interface Retro {
  projectId: string; name: string; client: string; productId: ProductId; completed: string;
  rows: { item: string; plan: string; actual: string; diff: string; bad: boolean }[];
  before: RadarPoint[]; after: RadarPoint[];
  initialLearnings: string[];
}
