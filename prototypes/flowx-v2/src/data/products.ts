import type { EffortMix, Improvement, IntentGap, Month, PastMeasure, Product, Ripple, StageWait } from '../types';

export const MONTHS: { id: Month; label: string }[] = [
  { id: '2026-09', label: '2026年9月' },
  { id: '2026-10', label: '2026年10月' },
  { id: '2026-11', label: '2026年11月' },
  { id: '2026-12', label: '2026年12月' },
];

// 製品（架空）。力の使われ方・待ち日数・改善施策は発表資料、それ以外は仮値
export const PRODUCTS: Product[] = [
  { id: 'A', name: '製品A', desc: '販売管理パッケージ（クラウド版を開発中）', color: '#F2A541', strategy: '伸ばす', monthlyCost: 640, people: 8, customers: 320, newRevenue: 300 },
  { id: 'B', name: '製品B', desc: '給与計算パッケージ（保守中心）', color: '#9AE66E', strategy: '守る', monthlyCost: 400, people: 5, customers: 210, newRevenue: 20 },
  { id: 'C', name: '製品C', desc: '予約管理SaaS（新しい製品）', color: '#B794F6', strategy: '伸ばす', monthlyCost: 480, people: 6, customers: 40, newRevenue: 120 },
];

export const EFFORT_MIX: EffortMix[] = [
  { productId: 'A', month: '2026-09', earn: 24, chased: 52, fix: 24 },
  { productId: 'B', month: '2026-09', earn: 40, chased: 42, fix: 18 },
  { productId: 'C', month: '2026-09', earn: 48, chased: 32, fix: 20 },
  { productId: 'A', month: '2026-10', earn: 22, chased: 54, fix: 24 },
  { productId: 'B', month: '2026-10', earn: 41, chased: 41, fix: 18 },
  { productId: 'C', month: '2026-10', earn: 49, chased: 31, fix: 20 },
  { productId: 'A', month: '2026-11', earn: 20, chased: 55, fix: 25 },
  { productId: 'B', month: '2026-11', earn: 40, chased: 42, fix: 18 },
  { productId: 'C', month: '2026-11', earn: 50, chased: 30, fix: 20 },
  { productId: 'A', month: '2026-12', earn: 45, chased: 35, fix: 20 },
  { productId: 'B', month: '2026-12', earn: 40, chased: 42, fix: 18 },
  { productId: 'C', month: '2026-12', earn: 52, chased: 30, fix: 18 },
];

export const STAGE_WAITS: StageWait[] = [
  { productId: 'C', stage: '要件定義', avgWaitDays: 0.8 }, { productId: 'C', stage: '設計', avgWaitDays: 1.2 },
  { productId: 'C', stage: '開発', avgWaitDays: 1.5 }, { productId: 'C', stage: 'レビュー', avgWaitDays: 4.5 },
  { productId: 'C', stage: 'テスト', avgWaitDays: 2.0 },
  { productId: 'A', stage: '要件定義', avgWaitDays: 1.9 }, { productId: 'A', stage: '設計', avgWaitDays: 0.8 },
  { productId: 'A', stage: '開発', avgWaitDays: 1.2 }, { productId: 'A', stage: 'レビュー', avgWaitDays: 1.5 },
  { productId: 'A', stage: 'テスト', avgWaitDays: 1.8 },
  { productId: 'B', stage: '要件定義', avgWaitDays: 0.5 }, { productId: 'B', stage: '設計', avgWaitDays: 0.7 },
  { productId: 'B', stage: '開発', avgWaitDays: 1.0 }, { productId: 'B', stage: 'レビュー', avgWaitDays: 1.2 },
  { productId: 'B', stage: 'テスト', avgWaitDays: 1.4 },
];

// 品質の波及コスト（仮値）。サポートのコスト＝問い合わせ件数×1件あたりの対応コスト
export const COST_PER_INQUIRY = 1.2; // 万円（1件 平均1.5時間×社内単価）
export const RIPPLES: Ripple[] = [
  { productId: 'A', month: '2026-09', inquiries: 55, salesCost: 30 },
  { productId: 'A', month: '2026-10', inquiries: 62, salesCost: 35 },
  { productId: 'A', month: '2026-11', inquiries: 70, salesCost: 40, churn: '1社（年180万円）' },
  { productId: 'A', month: '2026-12', inquiries: 60, salesCost: 36 },
  { productId: 'B', month: '2026-09', inquiries: 15, salesCost: 0 },
  { productId: 'B', month: '2026-10', inquiries: 15, salesCost: 0 },
  { productId: 'B', month: '2026-11', inquiries: 15, salesCost: 0 },
  { productId: 'B', month: '2026-12', inquiries: 15, salesCost: 0 },
  { productId: 'C', month: '2026-09', inquiries: 18, salesCost: 0 },
  { productId: 'C', month: '2026-10', inquiries: 19, salesCost: 0 },
  { productId: 'C', month: '2026-11', inquiries: 20, salesCost: 0 },
  { productId: 'C', month: '2026-12', inquiries: 20, salesCost: 0 },
];

// 改善施策と答え合わせ（発表資料）
export const IMPROVEMENTS: Improvement[] = [
  { id: 'imp-a1', productId: 'A', label: '不具合対応を当番2名に', aim: '残りの人を新機能（稼ぐ）に戻す',
    result: '効いた', outcome: 'リリース 月2本→3本。始めた最終週は稼ぐ 20%→45%', money: '月160万円分の力が新機能へ' },
  { id: 'imp-a2', productId: 'A', label: '不具合の多い3機能を作り直す', aim: '追われる時間そのものを減らす',
    result: '継続', outcome: '作り直し中。不具合の件数で来月判定', money: '投資 160万円' },
  { id: 'imp-c1', productId: 'C', label: 'レビュー専任を置く', aim: '待ち 4.5日 → 2日以下をめざす',
    result: '一部効いた', outcome: 'リリースまで 18日→14日（待ち 4.5日→2.4日）', money: '効果 月56万円、専任の費用 月80万円' },
];

// つもりと実際（発表資料。製品Cの金額は仮値）
export const INTENT_GAPS: IntentGap[] = [
  { productId: 'A', verdict: 'ズレ', summary: '力の8割が火消し', amountPerMonth: 512, amountNote: '月の人件費640万円 ×（追われる55%＋直す25%）' },
  { productId: 'B', verdict: '一致', summary: '守りが中心で、つもりどおり', amountPerMonth: 0, amountNote: '' },
  { productId: 'C', verdict: '詰まり', summary: '稼ぐ5割でも、レビュー待ち4.5日で出荷が遅れる', amountPerMonth: 96, amountNote: '待ち4.5日のうち基準(2日)を超える2.5日 × 6名分の工数（仮値）' },
];

// 前月（10月）の打ち手の結果（仮値）
export const PAST_MEASURES: PastMeasure[] = [
  { id: 'pm-1', target: '製品A 保守', productId: 'A', label: 'テスト自動化', result: '一部効いた', saved: 40, nextStep: '不具合の多い機能に対象を広げる' },
  { id: 'pm-2', target: '製品C v2.1', productId: 'C', label: '仕様凍結', result: '効いた', saved: 60, nextStep: '次のリリースでも続ける' },
  { id: 'pm-3', target: '製品A v3.0', productId: 'A', label: '定例の追加', result: '効かず', saved: 0, nextStep: '社内確認の回答期限に切り替える' },
];

export const DEFAULT_THRESHOLD = 200; // 社長に相談する目安（月・万円、仮値）

export const NEXT_NOTES: Record<string, string> = {
  A: '当番制を続け、作り直しを進める',
  B: '新機能は作らない。法改正対応を確実に',
  C: '先にレビューの詰まりを解く。専任は半日＋ペアレビューに',
};

/** 戦略の選択肢と添え書き */
export const STRATEGY_HINT: Record<string, string> = {
  伸ばす: '新機能に人を増やす',
  守る: '今のお客様を保守で支える',
  終わらせる: '新規販売をやめ、人をほかの製品へ',
};
