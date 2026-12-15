import type { Candidate, PlanProject, Retro, SkillCategory, Talent } from '../types';

export const SKILLS: SkillCategory[] = [
  'フロントエンド', 'バックエンド', 'データ/DB', 'インフラ/クラウド', 'PM',
  '要件定義', 'テスト/QA', 'セキュリティ', 'UI/UX', 'モバイル',
];

// タレント（仮値8名、すべて架空の人物）
export const TALENTS: Talent[] = [
  { id: 't-sato', name: '佐藤 健', dept: '開発1部', role: 'リード', topSkills: ['バックエンド', 'データ/DB'], techStack: ['Java', 'PostgreSQL'], availabilityPct: 40, hearingStatus: '回答済み', type: '狼' },
  { id: 't-suzuki', name: '鈴木 彩', dept: '開発1部', role: 'PM', topSkills: ['PM', '要件定義'], techStack: ['Jira', 'Figma'], availabilityPct: 60, hearingStatus: '回答済み', type: 'ペガサス' },
  { id: 't-takahashi', name: '高橋 翔', dept: '開発2部', role: 'エンジニア', topSkills: ['フロントエンド', 'UI/UX'], techStack: ['React', 'TypeScript'], availabilityPct: 80, hearingStatus: '回答済み', type: '猿' },
  { id: 't-tanaka', name: '田中 美咲', dept: '開発2部', role: 'エンジニア', topSkills: ['データ/DB', 'インフラ/クラウド'], techStack: ['AWS', 'Python'], availabilityPct: 50, hearingStatus: '未回答', type: '黒ひょう' },
  { id: 't-ito', name: '伊藤 大輔', dept: '開発1部', role: 'エンジニア', topSkills: ['テスト/QA', 'バックエンド'], techStack: ['Go', 'Selenium'], availabilityPct: 100, hearingStatus: '回答済み', type: '子守熊' },
  { id: 't-watanabe', name: '渡辺 結衣', dept: '開発2部', role: 'エンジニア', topSkills: ['モバイル', 'フロントエンド'], techStack: ['Swift', 'Kotlin'], availabilityPct: 30, hearingStatus: '配布前', type: 'チータ' },
  { id: 't-yamamoto', name: '山本 拓也', dept: '開発1部', role: 'ベテラン', topSkills: ['要件定義', 'PM', 'セキュリティ'], techStack: ['COBOL', 'Java'], availabilityPct: 20, hearingStatus: '回答済み', type: '象' },
  { id: 't-nakamura', name: '中村 葵', dept: '開発2部', role: 'エンジニア', topSkills: ['インフラ/クラウド', 'セキュリティ'], techStack: ['Terraform', 'GCP'], availabilityPct: 70, hearingStatus: '未回答', type: 'たぬき' },
];

// 過去に成果の高かった組み合わせ（検討中の機能、仮値）
export const GOOD_PAIRS: { a: string; b: string; note: string }[] = [
  { a: 't-tanaka', b: 't-suzuki', note: '在庫連携で成果が高かった組み合わせ' },
  { a: 't-sato', b: 't-ito', note: '会員アプリで手戻りが少なかった組み合わせ' },
];

const AXES = ['要件の曖昧さ', '技術の新しさ', '規模', '顧客関与度', '納期の厳しさ', '外部連携'];
const r = (vals: number[], notes: string[]) => AXES.map((axis, i) => ({ axis, value: vals[i], note: notes[i] }));

// これから始める案件（仮値）
export const PLAN_PROJECTS: PlanProject[] = [
  { id: 'butsuryu', name: '物流ダッシュボード', productId: 'C', sizeManMonths: 18, difficulty: 4,
    similarProjectId: 'haisha', initialStatus: '編成中',
    characteristics: r([4, 3, 3, 4, 5, 2], [
      '画面の要件が「現場の声を聞いて決める」段階で、確定していない',
      'リアルタイム表示に新しい仕組み（WebSocket）を使う',
      '18人月。配車管理と同じくらい',
      '顧客の現場担当が週1回の確認に参加する想定',
      '4月の繁忙期前にリリースが必要',
      '外部連携は既存の配車管理のみ',
    ]),
    similarCharacteristics: r([4, 2, 4, 5, 4, 3], ['', '', '', '', '', '']),
    skillNeeds: [
      { category: 'データ/DB', requiredPeople: 2, assignedPeople: 0, demandScore: 5 },
      { category: 'PM', requiredPeople: 1, assignedPeople: 0, demandScore: 5 },
      { category: 'バックエンド', requiredPeople: 1, assignedPeople: 0, demandScore: 4 },
      { category: 'インフラ/クラウド', requiredPeople: 1, assignedPeople: 0, demandScore: 4 },
      { category: '要件定義', requiredPeople: 1, assignedPeople: 0, demandScore: 4 },
      { category: 'フロントエンド', requiredPeople: 1, assignedPeople: 0, demandScore: 3 },
      { category: 'テスト/QA', requiredPeople: 1, assignedPeople: 0, demandScore: 3 },
      { category: 'UI/UX', requiredPeople: 1, assignedPeople: 0, demandScore: 3 },
      { category: 'セキュリティ', requiredPeople: 0, assignedPeople: 0, demandScore: 2 },
      { category: 'モバイル', requiredPeople: 0, assignedPeople: 0, demandScore: 1 },
    ] },
  { id: 'juchu', name: '受注管理リプレース', productId: 'A', sizeManMonths: 24, difficulty: 3,
    similarProjectId: 'kikan', initialStatus: '未着手',
    characteristics: r([3, 2, 4, 3, 3, 4], ['', '', '', '', '', '']),
    similarCharacteristics: r([2, 2, 3, 3, 3, 4], ['', '', '', '', '', '']),
    skillNeeds: [
      { category: 'バックエンド', requiredPeople: 2, assignedPeople: 0, demandScore: 4 },
      { category: '要件定義', requiredPeople: 1, assignedPeople: 0, demandScore: 4 },
      { category: 'PM', requiredPeople: 1, assignedPeople: 0, demandScore: 5 },
      { category: 'データ/DB', requiredPeople: 1, assignedPeople: 0, demandScore: 5 },
      { category: 'テスト/QA', requiredPeople: 1, assignedPeople: 0, demandScore: 3 },
      { category: 'セキュリティ', requiredPeople: 1, assignedPeople: 0, demandScore: 2 },
    ] },
  { id: 'kaiin2', name: '会員アプリ v2', productId: 'B', sizeManMonths: 10, difficulty: 2,
    similarProjectId: 'kaiin', initialStatus: '確定',
    characteristics: r([2, 2, 2, 3, 3, 2], ['', '', '', '', '', '']),
    similarCharacteristics: r([2, 2, 2, 3, 3, 2], ['', '', '', '', '', '']),
    skillNeeds: [
      { category: 'モバイル', requiredPeople: 1, assignedPeople: 1, demandScore: 1 },
      { category: 'フロントエンド', requiredPeople: 1, assignedPeople: 1, demandScore: 3 },
      { category: 'UI/UX', requiredPeople: 1, assignedPeople: 1, demandScore: 3 },
      { category: 'バックエンド', requiredPeople: 1, assignedPeople: 1, demandScore: 4 },
    ] },
];

// 物流ダッシュボードの候補者（仮値）
export const CANDIDATES: Candidate[] = [
  { talentId: 't-tanaka', projectId: 'butsuryu', matchScore: 88, breakdown: { skill: 95, fit: 80, tech: 90, availability: 50 },
    strengths: ['データ/DB とインフラの両方を持つ', '配車管理のデータ設計を担当した'], concerns: ['他案件と兼務（稼働可能 50%）', 'ヒアリングシートが未回答'] },
  { talentId: 't-suzuki', projectId: 'butsuryu', matchScore: 84, breakdown: { skill: 90, fit: 85, tech: 70, availability: 60 },
    strengths: ['顧客との調整が多い案件の PM 経験', '要件の曖昧な案件で手戻りが少ない'], concerns: ['リアルタイム表示の経験はない'] },
  { talentId: 't-sato', projectId: 'butsuryu', matchScore: 79, breakdown: { skill: 85, fit: 75, tech: 85, availability: 40 },
    strengths: ['バックエンドとデータ/DB のリード経験'], concerns: ['稼働可能 40%', '配車管理のレビューが集中している'] },
  { talentId: 't-ito', projectId: 'butsuryu', matchScore: 72, breakdown: { skill: 70, fit: 75, tech: 65, availability: 100 },
    strengths: ['すぐに参加できる（稼働可能 100%）', 'テストの自動化が得意'], concerns: ['データ/DB の経験が浅い'] },
  { talentId: 't-nakamura', projectId: 'butsuryu', matchScore: 70, breakdown: { skill: 65, fit: 70, tech: 80, availability: 70 },
    strengths: ['クラウドの構築を一人で進められる'], concerns: ['ヒアリングシートが未回答', '顧客と話す経験が少ない'] },
  { talentId: 't-takahashi', projectId: 'butsuryu', matchScore: 65, breakdown: { skill: 60, fit: 70, tech: 75, availability: 80 },
    strengths: ['画面づくりが速い（React）'], concerns: ['データの可視化の経験が少ない'] },
];

// 完了案件の振り返り（仮値）
export const RETROS: Retro[] = [
  { projectId: 'zaiko', name: '在庫連携', client: '卸売F社', productId: 'B', completed: '2026年10月',
    rows: [
      { item: '粗利', plan: '200万円', actual: '150万円', diff: '−50万円', bad: true },
      { item: '工数', plan: '900時間', actual: '1,080時間', diff: '+180時間', bad: true },
      { item: '期間', plan: '6か月', actual: '6.5か月', diff: '+0.5か月', bad: true },
      { item: '体制', plan: '4名', actual: '5名（途中で1名追加）', diff: '+1名', bad: true },
      { item: '不具合（リリース後1か月）', plan: '10件以内', actual: '6件', diff: '−4件', bad: false },
    ],
    before: AXES.map((axis, i) => ({ axis, value: [3, 2, 3, 3, 4, 3][i], note: '' })),
    after: AXES.map((axis, i) => ({ axis, value: [4, 2, 3, 5, 4, 4][i], note: '' })),
    initialLearnings: ['顧客関与度を低く見積もった。確認会が月2回では回答が遅れる。回答期限を契約時に決めておく'] },
];
