import type { MeasureOption, Release, ReleaseSnapshot } from '../types';

// 進行中のリリース（架空・仮値）。製品A v3.0 の開発費の推移は会議の数値
export const RELEASES: Release[] = [
  {
    id: 'a30', productId: 'A', name: 'v3.0 クラウド版の請求機能', bac: 1283,
    start: '2026-09-01', planned: '2027-02-12',
    revenuePerMonth: 300, revenueNote: 'クラウド版の新規契約（月の見込み）',
    costPerDay: 25.7, costPerDayNote: '担当6名 × 1日あたり4.3万円（社内単価）',
    otherExtra: [], people: 6,
    causes: [
      { label: '仕様の社内確認待ち', days: 8, note: '企画・営業への仕様確認23件。回答まで平均3.8日（他の製品は1.2日）',
        evidence: ['Slack #dev-productA', '10/28 請求書レイアウトの確定：6日', '11/05 締め日の例外ルール：9日', '11/12 権限の範囲：5日経過・未回答'] },
      { label: '手戻り', days: 4, note: '仕様確定前に着手した画面の作り直し3件。PRの差し戻しは平均2.6回（他の製品は1.2回）',
        evidence: ['GitHub', '請求画面：例外ルールの追加で2回作り直し', '帳票出力：レイアウト確定後に再実装'] },
      { label: '担当の集中', days: 2, note: '未完了41件のうち18件がリーダー1名に集中。レビュー待ち平均2.1日',
        evidence: ['Redmine', 'レビュー担当が1名のみ', '他の5名に待ちが発生'] },
    ],
    past: [
      { name: 'v2.8', when: '2026年6月', delay: 9, causes: [{ label: '仕様の社内確認待ち', days: 5 }, { label: '手戻り', days: 3 }, { label: '担当の集中', days: 1 }] },
      { name: 'v2.9', when: '2026年8月', delay: 7, causes: [{ label: '仕様の社内確認待ち', days: 4 }, { label: '担当の集中', days: 2 }, { label: '手戻り', days: 1 }] },
    ],
    evm: [
      { month: '9月', pv: 300, ev: 290, ac: 300 },
      { month: '10月', pv: 650, ev: 560, ac: 640 },
      { month: '11月', pv: 1000, ev: 820, ac: 1050, forecast: 1050 },
      { month: '12月', pv: 1130, forecast: 1400 },
      { month: '1月', pv: 1220, forecast: 1560 },
      { month: '2月', pv: 1283, forecast: 1620 },
      { month: '3月', forecast: 1643 },
    ],
  },
  {
    id: 'c21', productId: 'C', name: 'v2.1 オンライン決済', bac: 480,
    start: '2026-09-15', planned: '2027-01-22',
    revenuePerMonth: 120, revenueNote: '決済機能つきプランの新規契約（月の見込み）',
    costPerDay: 24, costPerDayNote: '担当5名 × 1日あたり4.8万円（社内単価）',
    otherExtra: [{ label: '引き継ぎ', amount: 17 }], people: 5,
    causes: [
      { label: 'レビュー待ち', days: 3, note: 'PRのレビュー待ちが平均4.1日。製品C全体でレビューの担当が足りていない',
        evidence: ['GitHub', 'レビュー待ちのPR 14件', '最長 7日'] },
      { label: '手戻り', days: 1, note: '決済APIの仕様変更に合わせた修正が1件', evidence: ['GitHub', '決済連携：API v2対応で再実装'] },
    ],
    past: [
      { name: 'v2.0', when: '2026年7月', delay: 5, causes: [{ label: 'レビュー待ち', days: 3 }, { label: '手戻り', days: 2 }] },
    ],
    evm: [
      { month: '9月', pv: 30, ev: 30, ac: 35 },
      { month: '10月', pv: 110, ev: 100, ac: 125 },
      { month: '11月', pv: 202, ev: 192, ac: 237, forecast: 237 },
      { month: '12月', pv: 320, forecast: 380 },
      { month: '1月', pv: 480, forecast: 560 },
      { month: '2月', forecast: 593 },
    ],
  },
  {
    id: 'b27', productId: 'B', name: '2027年度 法改正対応', bac: 400,
    start: '2026-10-01', planned: '2027-03-31',
    revenuePerMonth: 0, revenueNote: '既存のお客様の継続（遅れると解約のおそれ。3/31 必達）',
    costPerDay: 20, costPerDayNote: '担当4名 × 1日あたり5万円（社内単価）',
    otherExtra: [], people: 4,
    causes: [], past: [],
    evm: [
      { month: '10月', pv: 130, ev: 130, ac: 128 },
      { month: '11月', pv: 200, ev: 200, ac: 196, forecast: 196 },
      { month: '12月', pv: 270, forecast: 270 },
      { month: '1月', pv: 330, forecast: 330 },
      { month: '2月', pv: 380, forecast: 380 },
      { month: '3月', pv: 400, forecast: 400 },
    ],
  },
];

export const B_SLACK_DAYS = 5; // 製品B 法改正対応の余裕（営業日）

export const SNAPSHOTS: ReleaseSnapshot[] = [
  { releaseId: 'a30', month: '2026-09', delayDays: 8, status: '注意' },
  { releaseId: 'a30', month: '2026-10', delayDays: 11, status: '要判断' },
  { releaseId: 'a30', month: '2026-11', delayDays: 14, status: '要判断' },
  { releaseId: 'a30', month: '2026-12', delayDays: 12, status: '要判断' },
  { releaseId: 'c21', month: '2026-09', delayDays: 1, status: '注意' },
  { releaseId: 'c21', month: '2026-10', delayDays: 2, status: '注意' },
  { releaseId: 'c21', month: '2026-11', delayDays: 4, status: '注意' },
  { releaseId: 'c21', month: '2026-12', delayDays: 4, status: '注意' },
  { releaseId: 'b27', month: '2026-09', delayDays: 0, status: '順調' },
  { releaseId: 'b27', month: '2026-10', delayDays: 0, status: '順調' },
  { releaseId: 'b27', month: '2026-11', delayDays: 0, status: '順調' },
  { releaseId: 'b27', month: '2026-12', delayDays: 0, status: '順調' },
];

export const MEASURE_OPTIONS: MeasureOption[] = [
  { id: 'deadline', releaseId: 'a30', label: '仕様確認の回答期限を社内で決める（2営業日）', reduceDays: 6, addedCost: 0,
    detail: '最大の原因（社内確認待ち8日）に効く。3回続けて1位の原因なので、仕組みで止める',
    sideEffect: '企画・営業の負担が増える。営業部長との合意が必要' },
  { id: 'andon', releaseId: 'a30', label: 'ベテランを応援に入れる（山本 拓也）', reduceDays: 4, addedCost: 96,
    detail: 'アンドンのように、詰まったところへベテランが助けに入る。レビューの集中と手戻りに効く',
    sideEffect: '山本さんは製品Bの法改正対応の担当。抜けると製品Bの余裕が5日→1日になる（3/31 必達）' },
  { id: 'halfreview', releaseId: 'c21', label: 'レビュー専任を半日置く', reduceDays: 2, addedCost: 40,
    detail: '製品Cの改善施策「レビュー専任」の見直し案。費用を月80万円→40万円に抑える',
    sideEffect: '専任になる人の開発が半分になる' },
  { id: 'pair', releaseId: 'c21', label: 'ペアレビューにする', reduceDays: 1, addedCost: 0,
    detail: '書いた人と一緒にその場で見る。待ちを1日減らす',
    sideEffect: '書いた人の時間も使うため、開発が1割ほど遅くなる可能性' },
];

export const CAUSE_COLORS: Record<string, string> = {
  仕様の社内確認待ち: '#F2A541', 手戻り: '#E5677A', 担当の集中: '#6E7FA3', レビュー待ち: '#B794F6',
};

// 案件の流れ（9/1 からの日数）
export const TODAY = '2026-11-30';
export const AXIS_START = '2026-09-01';
export const AXIS_END = '2027-03-31';
