import type { ProductId } from '../types';

export const SKILLS = ['フロントエンド', 'バックエンド', 'データ/DB', 'インフラ/クラウド', 'PM', '要件定義', 'テスト/QA', 'セキュリティ', 'UI/UX', 'モバイル'] as const;
export type Skill = (typeof SKILLS)[number];

export type ProjectType = '新機能' | '作り直し' | '法改正';

// 終わった過去のプロジェクト（見積もりの元。仮値）
export interface PastProject {
  id: string; name: string; productId: ProductId; type: ProjectType;
  screens: number; integrations: number; months: number; cost: number; delay: number; people: number;
  topCause: string;
  outsourcePct: number; // 体制のうち外注の割合（%）
}
export const PAST_PROJECTS: PastProject[] = [
  { id: 'c15', name: '製品C v1.5 店舗管理画面', productId: 'C', type: '新機能', screens: 10, integrations: 1, months: 5, cost: 700, delay: 4, people: 5, topCause: 'レビュー待ち' , outsourcePct: 20 },
  { id: 'c20', name: '製品C v2.0 予約の一括登録', productId: 'C', type: '新機能', screens: 8, integrations: 1, months: 4.5, cost: 620, delay: 5, people: 4, topCause: 'レビュー待ち' , outsourcePct: 0 },
  { id: 'a28', name: '製品A v2.8 請求書の電子化', productId: 'A', type: '新機能', screens: 12, integrations: 2, months: 6, cost: 1050, delay: 9, people: 6, topCause: '仕様の社内確認待ち' , outsourcePct: 50 },
  { id: 'a29', name: '製品A v2.9 締め処理の改善', productId: 'A', type: '作り直し', screens: 6, integrations: 1, months: 3.5, cost: 540, delay: 7, people: 4, topCause: '仕様の社内確認待ち' , outsourcePct: 25 },
  { id: 'b-kintai', name: '製品B 勤怠データ連携', productId: 'B', type: '新機能', screens: 7, integrations: 3, months: 6.5, cost: 860, delay: 10, people: 5, topCause: '仕様の社内確認待ち' , outsourcePct: 40 },
  { id: 'b26', name: '製品B 2026年度 法改正対応', productId: 'B', type: '法改正', screens: 5, integrations: 0, months: 4, cost: 380, delay: 0, people: 4, topCause: '—' , outsourcePct: 0 },
];

// 新しいプロジェクトの初期値（仮値）
export const NEW_PROJECT_DEFAULT = {
  name: '製品C v2.2 店舗向けダッシュボード',
  productId: 'C' as ProductId,
  type: '新機能' as ProjectType,
  start: '2027-01-06',
  desired: '2027-07-31',
  revenue: 150,
  screens: 10,
  integrations: 2,
  ambiguity: 3,
  novelty: 3,
  coordination: 3,
};

// 人とスキル（代表8名、すべて架空の人物）。レベル 0〜3
export interface Person {
  id: string; name: string; role: string; productId: ProductId; availabilityPct: number; type: string;
  levels: Record<Skill, number>;
}
const L = (a: number[]) => Object.fromEntries(SKILLS.map((s, i) => [s, a[i]])) as Record<Skill, number>;
export const PEOPLE: Person[] = [
  { id: 't-sato', name: '佐藤 健', role: 'リード', productId: 'A', availabilityPct: 40, type: '狼', levels: L([1, 3, 3, 1, 1, 1, 1, 1, 0, 0]) },
  { id: 't-tanaka', name: '田中 美咲', role: 'エンジニア', productId: 'A', availabilityPct: 50, type: '黒ひょう', levels: L([0, 1, 3, 3, 0, 0, 0, 1, 0, 0]) },
  { id: 't-nakamura', name: '中村 葵', role: 'エンジニア', productId: 'A', availabilityPct: 70, type: 'たぬき', levels: L([0, 1, 1, 3, 0, 0, 0, 1, 0, 0]) },
  { id: 't-ito', name: '伊藤 大輔', role: 'エンジニア', productId: 'B', availabilityPct: 100, type: '子守熊', levels: L([1, 2, 1, 0, 0, 0, 3, 1, 0, 0]) },
  { id: 't-yamamoto', name: '山本 拓也', role: 'ベテラン', productId: 'B', availabilityPct: 20, type: '象', levels: L([0, 2, 1, 0, 2, 3, 1, 3, 0, 0]) },
  { id: 't-suzuki', name: '鈴木 彩', role: 'PM', productId: 'C', availabilityPct: 60, type: 'ペガサス', levels: L([0, 0, 1, 0, 3, 3, 1, 0, 1, 0]) },
  { id: 't-takahashi', name: '高橋 翔', role: 'エンジニア', productId: 'C', availabilityPct: 80, type: '猿', levels: L([3, 1, 0, 0, 0, 0, 1, 0, 2, 1]) },
  { id: 't-watanabe', name: '渡辺 結衣', role: 'エンジニア', productId: 'C', availabilityPct: 30, type: 'チータ', levels: L([2, 0, 0, 0, 0, 0, 1, 0, 1, 3]) },
];

// 候補者のマッチ度（新しいプロジェクトの初期値に対する値。重みは仮）
export const MATCH: Record<string, { score: number; breakdown: { skill: number; fit: number; tech: number; availability: number }; strength: string; concern: string }> = {
  't-tanaka': { score: 88, breakdown: { skill: 95, fit: 80, tech: 90, availability: 50 }, strength: 'データ/DB とインフラの両方を持つ', concern: '製品A v3.0 と兼務（稼働可能 50%）' },
  't-suzuki': { score: 84, breakdown: { skill: 90, fit: 85, tech: 70, availability: 60 }, strength: '企画・営業との調整が多いプロジェクトの PM 経験', concern: 'ダッシュボードの経験はない' },
  't-sato': { score: 79, breakdown: { skill: 85, fit: 75, tech: 85, availability: 40 }, strength: 'バックエンドとデータ/DB のリード経験', concern: '製品A v3.0 のレビューが集中している' },
  't-ito': { score: 72, breakdown: { skill: 70, fit: 75, tech: 65, availability: 100 }, strength: 'すぐに参加できる。テストの自動化が得意', concern: 'データ/DB の経験が浅い' },
  't-nakamura': { score: 70, breakdown: { skill: 65, fit: 70, tech: 80, availability: 70 }, strength: 'クラウドの構築を一人で進められる', concern: '企画・営業と話す経験が少ない' },
  't-takahashi': { score: 65, breakdown: { skill: 60, fit: 70, tech: 75, availability: 80 }, strength: '画面づくりが速い（React）', concern: 'データの可視化の経験が少ない' },
  't-yamamoto': { score: 58, breakdown: { skill: 60, fit: 85, tech: 40, availability: 20 }, strength: '要件定義とセキュリティの第一人者', concern: '製品Bの法改正対応（3/31 必達）の担当' },
  't-watanabe': { score: 52, breakdown: { skill: 45, fit: 70, tech: 60, availability: 30 }, strength: 'モバイル向けの画面を作れる', concern: '稼働可能 30%' },
};

export const GOOD_PAIRS = [{ a: 't-tanaka', b: 't-suzuki', note: '製品B 勤怠データ連携で、仕様の確認が早く回った組み合わせ' }];

/** 一緒にやった実績から見た組み合わせ（仮値）。days は見込みの遅れへの影響（−は早まる） */
export interface PairRecord { a: string; b: string; verdict: '良い' | '注意'; project: string; evidence: string; days: number }
export const PAIR_RECORDS: PairRecord[] = [
  { a: 't-tanaka', b: 't-suzuki', verdict: '良い', project: '製品B 勤怠データ連携', evidence: '仕様の確認の回答まで平均0.6日（ほかの組み合わせは1.2日）', days: -2 },
  { a: 't-suzuki', b: 't-takahashi', verdict: '良い', project: '製品C v2.0 予約の一括登録', evidence: '画面の作り直しが0件', days: -1 },
  { a: 't-ito', b: 't-takahashi', verdict: '良い', project: '製品C v1.5 店舗管理画面', evidence: 'テストの差し戻しから修正までが平均0.5日', days: -1 },
  { a: 't-sato', b: 't-takahashi', verdict: '注意', project: '製品A v2.8 請求書の電子化', evidence: 'レビューの差し戻しが平均2.6回（ほかの組み合わせは1.2回）', days: 3 },
  { a: 't-sato', b: 't-tanaka', verdict: '注意', project: '製品A v3.0（進行中）', evidence: 'レビューが佐藤さんに集中し、田中さんの待ちが平均2.1日', days: 2 },
];

/** タイプ診断の組み合わせ（参考。判断の材料には実績を優先する） */
export const TYPE_HINTS: Record<string, string> = {
  '狼|猿': '進め方の速さが違い、最初に進め方のすり合わせが要る',
  '黒ひょう|ペガサス': '思いつきを形にするのが速い組み合わせ',
  'ペガサス|猿': 'アイデアを出し合える。決めごとは文書に残すとよい',
  '子守熊|猿': '慎重さと速さで補い合う',
  '狼|黒ひょう': 'どちらも一人で進めがち。途中の共有の場を決めておく',
};
export const typeHint = (x: string, y: string) => TYPE_HINTS[`${x}|${y}`] ?? TYPE_HINTS[`${y}|${x}`] ?? null;

/** 外注（仮値） */
export const OUTSOURCE = {
  monthlyCost: 90, // 1名あたりの月額（万円）
  perInternal: 2, // 社内の1人が管理できる外注の人数
};

// 終わったプロジェクトの振り返り（仮値）
export const RETRO = {
  pastId: 'b-kintai',
  name: '製品B 勤怠データ連携', completed: '2026年10月',
  rows: [
    { item: '開発費', plan: '720万円', actual: '860万円', diff: '+140万円', bad: true },
    { item: '期間', plan: '6か月', actual: '6.5か月', diff: '+0.5か月', bad: true },
    { item: 'リリース日', plan: '9/30', actual: '10/14', diff: '+10営業日', bad: true },
    { item: '体制', plan: '4名', actual: '5名（途中で1名追加）', diff: '+1名', bad: true },
    { item: '不具合（リリース後1か月）', plan: '10件以内', actual: '6件', diff: '−4件', bad: false },
    { item: '新規契約（3か月）', plan: '12社', actual: '9社', diff: '−3社', bad: true },
  ],
  causes: [{ label: '仕様の社内確認待ち', days: 6 }, { label: '手戻り', days: 3 }, { label: '担当の集中', days: 1 }],
  axes: ['要件の曖昧さ', '技術の新しさ', '規模', '社内調整の多さ', '期限の厳しさ'],
  before: [3, 2, 3, 3, 4],
  after: [4, 2, 3, 5, 4],
  initialLearnings: [
    '社内調整の多さを低く見積もった。仕様の社内確認に、回答期限（2営業日）を最初から決めておく',
    '外部連携が3つ以上のときは、連携先ごとに担当を分ける',
  ],
};
