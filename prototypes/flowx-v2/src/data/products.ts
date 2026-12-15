import type { EffortMix, Improvement, IntentGap, Month, Product, StageWait } from '../types';

export const MONTHS: { id: Month; label: string }[] = [
  { id: '2026-09', label: '2026年9月' },
  { id: '2026-10', label: '2026年10月' },
  { id: '2026-11', label: '2026年11月' },
  { id: '2026-12', label: '2026年12月' },
];

// 発表資料の数字。月の人件費は製品Aのみ資料から逆算（512万円 ÷ 0.8）、B・Cは仮値
export const PRODUCTS: Product[] = [
  { id: 'A', name: '製品A', strategy: '伸ばす', monthlyCost: 640, people: 8 },
  { id: 'B', name: '製品B', strategy: '守る', monthlyCost: 400, people: 5 },
  { id: 'C', name: '製品C', strategy: '伸ばす', monthlyCost: 480, people: 6 },
];

// 稼ぐ/追われる/直す(%)。11月は発表資料、それ以外は仮値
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

// 工程別の平均待ち日数。製品Cは発表資料、A・Bは仮値
export const STAGE_WAITS: StageWait[] = [
  { productId: 'C', stage: '要件定義', avgWaitDays: 0.8 },
  { productId: 'C', stage: '設計', avgWaitDays: 1.2 },
  { productId: 'C', stage: '開発', avgWaitDays: 1.5 },
  { productId: 'C', stage: 'レビュー', avgWaitDays: 4.5 },
  { productId: 'C', stage: 'テスト', avgWaitDays: 2.0 },
  { productId: 'A', stage: '要件定義', avgWaitDays: 0.6 },
  { productId: 'A', stage: '設計', avgWaitDays: 0.8 },
  { productId: 'A', stage: '開発', avgWaitDays: 1.2 },
  { productId: 'A', stage: 'レビュー', avgWaitDays: 1.5 },
  { productId: 'A', stage: 'テスト', avgWaitDays: 1.8 },
  { productId: 'B', stage: '要件定義', avgWaitDays: 0.5 },
  { productId: 'B', stage: '設計', avgWaitDays: 0.7 },
  { productId: 'B', stage: '開発', avgWaitDays: 1.0 },
  { productId: 'B', stage: 'レビュー', avgWaitDays: 1.2 },
  { productId: 'B', stage: 'テスト', avgWaitDays: 1.4 },
];

// 製品の改善施策と答え合わせ（発表資料）
export const IMPROVEMENTS: Improvement[] = [
  { id: 'imp-a1', productId: 'A', label: '不具合対応を当番2名に', aim: '残りの人を新機能（稼ぐ）に戻す',
    result: '効いた', outcome: 'リリース 月2本→3本。始めた最終週は稼ぐ 20%→45%', money: '月160万円分の力が新機能へ' },
  { id: 'imp-a2', productId: 'A', label: '不具合の多い3機能を作り直す', aim: '追われる時間そのものを減らす',
    result: '継続', outcome: '作り直し中。不具合の件数で来月判定', money: '投資 160万円' },
  { id: 'imp-c1', productId: 'C', label: 'レビュー専任を置く', aim: '待ち 4.5日 → 2日以下をめざす',
    result: '一部効いた', outcome: 'リリースまで 18日→14日（待ち 4.5日→2.4日）', money: '効果 月56万円、専任の費用 月80万円' },
];

// つもりと実際（発表資料）。製品Cの金額は仮値
export const INTENT_GAPS: IntentGap[] = [
  { productId: 'A', verdict: 'ズレ', summary: '力の8割が火消し', amountPerMonth: 512 },
  { productId: 'B', verdict: '一致', summary: '守りが中心で、つもりどおり', amountPerMonth: 0 },
  { productId: 'C', verdict: '詰まり', summary: '稼ぐ5割でも、レビュー待ち4.5日で出荷が遅れる', amountPerMonth: 96 },
];

// 来月の方針（発表資料）
export const NEXT_PLAN_NOTES: Record<string, string> = {
  A: '当番制を続け、作り直しを進める',
  B: '新機能は作らない（選ばない）',
  C: '先にレビューの詰まりを解く。専任は半日＋ペアレビューに',
};

export const DEFAULT_THRESHOLD = 200; // 上げ先の閾値（月・万円、仮値）
