export type ProductId = 'A' | 'B' | 'C';
export type Month = '2026-09' | '2026-10' | '2026-11' | '2026-12';
export type Strategy = '伸ばす' | '守る' | '終わらせる';
export type Status = '順調' | '注意' | '要判断';
export type Judgement = '効いた' | '一部効いた' | '効かず' | '継続';

export interface Product {
  id: ProductId;
  name: string;
  desc: string;
  color: string;
  strategy: Strategy;
  monthlyCost: number; // 月の人件費（万円）
  people: number;
  customers: number; // 契約中のお客様
  newRevenue: number; // 新規の売上（月・万円）
}

export interface EffortMix { productId: ProductId; month: Month; earn: number; chased: number; fix: number }
export interface StageWait { productId: ProductId; stage: string; avgWaitDays: number }

/** 品質の波及コスト（不具合がサポート・営業に広げるコスト） */
export interface Ripple { productId: ProductId; month: Month; inquiries: number; salesCost: number; churn?: string }

export type CauseLabel = '仕様の社内確認待ち' | '手戻り' | '担当の集中' | 'レビュー待ち';
export interface Cause { label: CauseLabel; days: number; note: string; evidence: string[] }
export interface PastRelease { name: string; when: string; delay: number; causes: { label: string; days: number }[] }

export interface Release {
  id: string;
  productId: ProductId;
  name: string;
  bac: number; // 開発費の計画（万円）
  start: string; // YYYY-MM-DD
  planned: string; // 計画のリリース日
  revenuePerMonth: number; // 期待売上（月・万円）。0 は新規売上なし
  revenueNote: string;
  costPerDay: number; // 遅れ1日あたりの開発費（万円）
  costPerDayNote: string;
  otherExtra: { label: string; amount: number }[]; // 遅れ以外の超過
  people: number;
  causes: Cause[];
  past: PastRelease[];
  evm: { month: string; pv?: number; ev?: number; ac?: number; forecast?: number }[];
}

export interface ReleaseSnapshot { releaseId: string; month: Month; delayDays: number; status: Status }

export interface MeasureOption {
  id: string; releaseId: string; label: string; detail: string;
  reduceDays: number; addedCost: number;
  sideEffect: string;
}

export interface Improvement {
  id: string; productId: ProductId; label: string; aim: string;
  result: Judgement; outcome: string; money: string;
}

export interface IntentGap { productId: ProductId; verdict: 'ズレ' | '一致' | '詰まり'; summary: string; amountPerMonth: number; amountNote: string }

export interface PastMeasure { id: string; target: string; productId: ProductId; label: string; result: Judgement; saved: number; nextStep: string }

export interface DecidedMeasure { id: string; releaseId: string; optionIds: string[]; label: string; delayDays: number; extraDev: number; revenueShift: number; releaseDate: string }

export interface Talent {
  id: string; name: string; dept: string; role: string;
  topSkills: string[]; availabilityPct: number; type: string;
}
export interface Candidate {
  talentId: string; matchScore: number;
  breakdown: { skill: number; fit: number; tech: number; availability: number };
  strengths: string[]; concerns: string[];
}
