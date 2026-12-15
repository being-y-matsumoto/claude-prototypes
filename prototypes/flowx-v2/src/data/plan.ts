import type { Candidate, Talent } from '../types';

// 次のリリース（計画・仮値）
export const NEXT_RELEASE = {
  productId: 'C' as const,
  name: '製品C v2.2 店舗向けダッシュボード',
  size: 18,
  needs: [
    { category: 'データ/DB', required: 2 },
    { category: 'PM', required: 1 },
    { category: 'バックエンド', required: 1 },
    { category: 'インフラ/クラウド', required: 1 },
    { category: 'フロントエンド', required: 1 },
    { category: 'テスト/QA', required: 1 },
  ],
  learnings: [
    '仕様の社内確認に、回答期限を最初から決めておく（製品A v2.8〜v3.0 で3回続けて遅れの1位）',
    'レビューの担当を最初から2名にする（製品C v2.0・v2.1 でレビュー待ちが遅れの1位）',
  ],
};

// タレント（仮値、すべて架空の人物）
export const TALENTS: Talent[] = [
  { id: 't-tanaka', name: '田中 美咲', dept: '開発2部', role: 'エンジニア', topSkills: ['データ/DB', 'インフラ/クラウド'], availabilityPct: 50, type: '黒ひょう' },
  { id: 't-suzuki', name: '鈴木 彩', dept: '開発1部', role: 'PM', topSkills: ['PM', '要件定義'], availabilityPct: 60, type: 'ペガサス' },
  { id: 't-sato', name: '佐藤 健', dept: '開発1部', role: 'リード', topSkills: ['バックエンド', 'データ/DB'], availabilityPct: 40, type: '狼' },
  { id: 't-ito', name: '伊藤 大輔', dept: '開発1部', role: 'エンジニア', topSkills: ['テスト/QA', 'バックエンド'], availabilityPct: 100, type: '子守熊' },
  { id: 't-nakamura', name: '中村 葵', dept: '開発2部', role: 'エンジニア', topSkills: ['インフラ/クラウド', 'セキュリティ'], availabilityPct: 70, type: 'たぬき' },
  { id: 't-takahashi', name: '高橋 翔', dept: '開発2部', role: 'エンジニア', topSkills: ['フロントエンド', 'UI/UX'], availabilityPct: 80, type: '猿' },
];

export const CANDIDATES: Candidate[] = [
  { talentId: 't-tanaka', matchScore: 88, breakdown: { skill: 95, fit: 80, tech: 90, availability: 50 },
    strengths: ['データ/DB とインフラの両方を持つ', '製品Aの請求データの設計を担当した'], concerns: ['製品A v3.0 と兼務（稼働可能 50%）'] },
  { talentId: 't-suzuki', matchScore: 84, breakdown: { skill: 90, fit: 85, tech: 70, availability: 60 },
    strengths: ['企画・営業との調整が多いリリースの PM 経験', '仕様の確認に期限を付ける運用を回した'], concerns: ['ダッシュボードの経験はない'] },
  { talentId: 't-sato', matchScore: 79, breakdown: { skill: 85, fit: 75, tech: 85, availability: 40 },
    strengths: ['バックエンドとデータ/DB のリード経験'], concerns: ['稼働可能 40%', '製品A v3.0 のレビューが集中している'] },
  { talentId: 't-ito', matchScore: 72, breakdown: { skill: 70, fit: 75, tech: 65, availability: 100 },
    strengths: ['すぐに参加できる（稼働可能 100%）', 'テストの自動化が得意'], concerns: ['データ/DB の経験が浅い'] },
  { talentId: 't-nakamura', matchScore: 70, breakdown: { skill: 65, fit: 70, tech: 80, availability: 70 },
    strengths: ['クラウドの構築を一人で進められる'], concerns: ['企画・営業と話す経験が少ない'] },
  { talentId: 't-takahashi', matchScore: 65, breakdown: { skill: 60, fit: 70, tech: 75, availability: 80 },
    strengths: ['画面づくりが速い（React）'], concerns: ['データの可視化の経験が少ない'] },
];

export const GOOD_PAIRS = [
  { a: 't-tanaka', b: 't-suzuki', note: '製品B 在庫連携で、仕様の確認が早く回った組み合わせ' },
];
