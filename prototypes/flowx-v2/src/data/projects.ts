import type {
  DelayCause, EvmPoint, MeasureCombo, MeasureOption, OverCause, Project, ProjectMeasure,
  ProjectSnapshot, Report, SesContract,
} from '../types';

// 進行中の案件。顧客名・案件名・製品の割り当ては仮値（すべて架空）
export const PROJECTS: Project[] = [
  { id: 'haisha', name: '配車管理', client: '物流A社', color: '#4FD1C5', productId: 'A', kind: '請負',
    progressPct: 64, effortPlanH: 1200, effortActualH: 1380, bac: 1283, planGrossProfit: 520,
    characteristics: [], skillNeeds: [], start: '2026-09-01', plannedEnd: '2027-02-13' },
  { id: 'kikan', name: '基幹保守', client: '製造D社', color: '#F6AD55', productId: 'A', kind: '請負',
    progressPct: 70, effortPlanH: 800, effortActualH: 1010, bac: 600, planGrossProfit: 330,
    characteristics: [], skillNeeds: [], start: '2026-09-01', plannedEnd: '2026-12-31' },
  { id: 'yoyaku', name: '予約SaaS', client: 'C社', color: '#B794F6', productId: 'C', kind: '請負',
    progressPct: 40, effortPlanH: 600, effortActualH: 640, bac: 480, planGrossProfit: 250,
    characteristics: [], skillNeeds: [], start: '2026-09-15', plannedEnd: '2027-01-23' },
  { id: 'kaiin', name: '会員アプリ', client: '小売B社', color: '#9AE66E', productId: 'B', kind: '請負',
    progressPct: 80, effortPlanH: 500, effortActualH: 480, bac: 400, planGrossProfit: 160,
    characteristics: [], skillNeeds: [], start: '2026-10-01', plannedEnd: '2027-01-30' },
];

export const SES: SesContract[] = [
  { id: 'ses-e', name: '人員提供', client: 'SIer E社', productId: 'B', people: 1, monthlySales: 80,
    endDate: '2026-12-31', status: '要判断', note: '12月末で1名の契約が終了。1月からの配置先が未定' },
];

// 月ごとの状態。11月は会議の数値、それ以外は仮値
export const SNAPSHOTS: ProjectSnapshot[] = [
  { projectId: 'haisha', month: '2026-09', status: '要判断', delayDays: 11, delayCost: 280, overBudgetCost: 0 },
  { projectId: 'kikan', month: '2026-09', status: '注意', delayDays: 0, delayCost: 0, overBudgetCost: 120 },
  { projectId: 'yoyaku', month: '2026-09', status: '注意', delayDays: 1, delayCost: 24, overBudgetCost: 16 },
  { projectId: 'kaiin', month: '2026-09', status: '順調', delayDays: 0, delayCost: 0, overBudgetCost: 0 },

  { projectId: 'haisha', month: '2026-10', status: '要判断', delayDays: 12, delayCost: 300, overBudgetCost: 0 },
  { projectId: 'kikan', month: '2026-10', status: '要判断', delayDays: 0, delayCost: 0, overBudgetCost: 150 },
  { projectId: 'yoyaku', month: '2026-10', status: '注意', delayDays: 1, delayCost: 24, overBudgetCost: 21 },
  { projectId: 'kaiin', month: '2026-10', status: '順調', delayDays: 0, delayCost: 0, overBudgetCost: 0 },

  { projectId: 'haisha', month: '2026-11', status: '要判断', delayDays: 14, delayCost: 360, overBudgetCost: 0 },
  { projectId: 'kikan', month: '2026-11', status: '要判断', delayDays: 0, delayCost: 0, overBudgetCost: 180 },
  { projectId: 'yoyaku', month: '2026-11', status: '注意', delayDays: 4, delayCost: 96, overBudgetCost: 17 },
  { projectId: 'kaiin', month: '2026-11', status: '順調', delayDays: 0, delayCost: 0, overBudgetCost: 0 },

  { projectId: 'haisha', month: '2026-12', status: '注意', delayDays: 12, delayCost: 300, overBudgetCost: 0 },
  { projectId: 'kikan', month: '2026-12', status: '要判断', delayDays: 0, delayCost: 0, overBudgetCost: 170 },
  { projectId: 'yoyaku', month: '2026-12', status: '注意', delayDays: 4, delayCost: 96, overBudgetCost: 14 },
  { projectId: 'kaiin', month: '2026-12', status: '順調', delayDays: 0, delayCost: 0, overBudgetCost: 0 },
];

export const SES_STATUS: Record<string, '順調' | '要判断'> = {
  '2026-09': '順調', '2026-10': '順調', '2026-11': '要判断', '2026-12': '要判断',
};

export const DELAY_CAUSES: DelayCause[] = [
  { projectId: 'haisha', label: '回答待ち', days: 8, note: '顧客への仕様質問23件。回答まで平均3.8日（他案件は1.2日）',
    evidence: ['Slack #pj-haisha', '10/28 帳票レイアウトの確定：6日', '11/05 配車ルールの例外条件：9日', '11/12 権限の範囲：5日経過・未回答'] },
  { projectId: 'haisha', label: '手戻り', days: 4, note: '仕様確定前に着手した画面の作り直し3件。PRの差し戻しは平均2.6回（他案件は1.2回）',
    evidence: ['GitHub', '配車画面：例外条件の追加で2回作り直し', '帳票出力：レイアウト確定後に再実装'] },
  { projectId: 'haisha', label: '担当の集中', days: 2, note: '未完了41件のうち18件がリーダー1名に集中。レビュー待ち平均2.1日',
    evidence: ['Redmine', 'レビュー担当が1名のみ', '他の5名に待ちが発生'] },
  { projectId: 'yoyaku', label: 'レビュー待ち', days: 3, note: 'PRのレビュー待ちが平均4.1日。製品C全体でレビューの担当が足りていない',
    evidence: ['GitHub', 'レビュー待ちのPR 14件', '最長 7日'] },
  { projectId: 'yoyaku', label: '手戻り', days: 1, note: '決済APIの仕様変更に合わせた修正が1件',
    evidence: ['GitHub', '決済連携：API v2対応で再実装'] },
];

export const OVER_CAUSES: OverCause[] = [
  { projectId: 'kikan', label: '想定外の改修', amount: 120, note: '契約範囲外の小さな改修依頼12件を、追加費用なしで対応している',
    evidence: ['Redmine・Slack #pj-kikan', '帳票の項目追加：3件', '画面の並び替え・文言変更：9件'] },
  { projectId: 'kikan', label: '障害対応', amount: 60, note: '旧バージョン由来の不具合19件。うち7件は同じ機能で再発',
    evidence: ['GitHub', '在庫引当の計算：3回修正', '月次締め処理：2回修正'] },
  { projectId: 'yoyaku', label: '引き継ぎ', amount: 17, note: '決済まわりの担当が1名に偏っていたため、2人目への引き継ぎを実施',
    evidence: ['Redmine', '引き継ぎチケット 6件'] },
];

export const CAUSE_COLORS: Record<string, string> = {
  回答待ち: '#F2A541', 手戻り: '#E5677A', 担当の集中: '#6E7FA3', レビュー待ち: '#B794F6',
  想定外の改修: '#F2A541', 障害対応: '#E5677A', 引き継ぎ: '#6E7FA3',
};

// 月別の推移（累計・万円・仮値）。配車管理の9〜11月は仕様の値
export const EVM_MONTHS = ['9月', '10月', '11月', '12月', '1月', '2月', '3月'];
export const EVM: Record<string, EvmPoint[]> = {
  haisha: [
    { projectId: 'haisha', month: '9月', pv: 300, ev: 290, ac: 300 },
    { projectId: 'haisha', month: '10月', pv: 650, ev: 560, ac: 640 },
    { projectId: 'haisha', month: '11月', pv: 1000, ev: 820, ac: 1050, forecast: 1050 },
    { projectId: 'haisha', month: '12月', pv: 1130, forecast: 1400 },
    { projectId: 'haisha', month: '1月', pv: 1220, forecast: 1560 },
    { projectId: 'haisha', month: '2月', pv: 1283, forecast: 1620 },
    { projectId: 'haisha', month: '3月', pv: 1283, forecast: 1643 },
  ],
  kikan: [
    { projectId: 'kikan', month: '9月', pv: 140, ev: 140, ac: 160 },
    { projectId: 'kikan', month: '10月', pv: 280, ev: 280, ac: 360 },
    { projectId: 'kikan', month: '11月', pv: 420, ev: 420, ac: 546, forecast: 546 },
    { projectId: 'kikan', month: '12月', pv: 600, forecast: 780 },
  ],
  yoyaku: [
    { projectId: 'yoyaku', month: '9月', pv: 30, ev: 30, ac: 35 },
    { projectId: 'yoyaku', month: '10月', pv: 110, ev: 100, ac: 125 },
    { projectId: 'yoyaku', month: '11月', pv: 202, ev: 192, ac: 237, forecast: 237 },
    { projectId: 'yoyaku', month: '12月', pv: 320, forecast: 380 },
    { projectId: 'yoyaku', month: '1月', pv: 480, forecast: 560 },
    { projectId: 'yoyaku', month: '2月', forecast: 593 },
  ],
  kaiin: [
    { projectId: 'kaiin', month: '10月', pv: 130, ev: 130, ac: 128 },
    { projectId: 'kaiin', month: '11月', pv: 320, ev: 320, ac: 320, forecast: 320 },
    { projectId: 'kaiin', month: '12月', pv: 380, forecast: 380 },
    { projectId: 'kaiin', month: '1月', pv: 400, forecast: 400 },
  ],
};

// 案件の打ち手。配車管理の①＋②と現状は会議の数値、それ以外は仮値
export const MEASURE_OPTIONS: MeasureOption[] = [
  { id: 'deadline', projectId: 'haisha', label: '顧客の回答期限を設定する（2営業日）',
    detail: '最大の原因（回答待ち8日）に効く。「顧客への報告」でそのまま依頼できる' },
  { id: 'andon', projectId: 'haisha', label: 'ベテランを応援に入れる（山本 拓也）',
    detail: 'アンドンのように、詰まったところへベテランが助けに入る。レビューの集中と手戻りに効く' },
  { id: 'bill', projectId: 'kikan', label: '範囲外の改修12件を追加で見積もる',
    detail: '約90万円を回収できる見込み。顧客との交渉が必要' },
  { id: 'duty', projectId: 'kikan', label: '障害対応を当番1名に寄せる',
    detail: '製品Aの当番制と同じ考え方。障害対応のコストを半分にする' },
  { id: 'halfreview', projectId: 'yoyaku', label: 'レビュー専任を半日置く',
    detail: '製品Cの改善施策の見直し案。費用は月40万円' },
  { id: 'pair', projectId: 'yoyaku', label: 'ペアレビューにする',
    detail: '書いた人と一緒にその場で見る。待ちを1日減らす' },
];

export const MEASURE_COMBOS: MeasureCombo[] = [
  { projectId: 'haisha', optionIds: [], delayDays: 14, addedCost: 0, grossProfit: 160 },
  { projectId: 'haisha', optionIds: ['deadline'], delayDays: 8, addedCost: 0, grossProfit: 300 },
  { projectId: 'haisha', optionIds: ['andon'], delayDays: 10, addedCost: 96, grossProfit: 220 },
  { projectId: 'haisha', optionIds: ['andon', 'deadline'], delayDays: 4, addedCost: 96, grossProfit: 384 },
  { projectId: 'kikan', optionIds: [], delayDays: 0, addedCost: 0, grossProfit: 150 },
  { projectId: 'kikan', optionIds: ['bill'], delayDays: 0, addedCost: 0, grossProfit: 240 },
  { projectId: 'kikan', optionIds: ['duty'], delayDays: 0, addedCost: 0, grossProfit: 180 },
  { projectId: 'kikan', optionIds: ['bill', 'duty'], delayDays: 0, addedCost: 0, grossProfit: 270 },
  { projectId: 'yoyaku', optionIds: [], delayDays: 4, addedCost: 0, grossProfit: 137 },
  { projectId: 'yoyaku', optionIds: ['halfreview'], delayDays: 2, addedCost: 40, grossProfit: 145 },
  { projectId: 'yoyaku', optionIds: ['pair'], delayDays: 3, addedCost: 0, grossProfit: 161 },
  { projectId: 'yoyaku', optionIds: ['halfreview', 'pair'], delayDays: 1, addedCost: 40, grossProfit: 169 },
];

export const MEASURE_PREMISE: Record<string, string> = {
  haisha: '前提：遅れ1日 ≒ 25万円（6名分の工数）。粗利は組み合わせごとの見込み。',
  kikan: '前提：12月末の契約期間終了までの見込み。範囲外の改修12件は約90万円分。',
  yoyaku: '前提：遅れ1日 ≒ 24万円。専任の費用は月40万円（半日）。',
  kaiin: '',
};

// 前月（10月）の案件の打ち手の結果（仮値）
export const PAST_MEASURES: ProjectMeasure[] = [
  { id: 'pm-1', month: '2026-10', projectId: 'kikan', label: 'テスト自動化', optionIds: [], delayDays: 0, addedCost: 0, grossProfit: 0,
    result: '一部効いた', protectedGrossProfit: 40, nextStep: '障害の多い機能に対象を広げる' },
  { id: 'pm-2', month: '2026-10', projectId: 'yoyaku', label: '仕様凍結', optionIds: [], delayDays: 0, addedCost: 0, grossProfit: 0,
    result: '効いた', protectedGrossProfit: 60, nextStep: '次のリリースでも続ける' },
  { id: 'pm-3', month: '2026-10', projectId: 'haisha', label: '定例の追加', optionIds: [], delayDays: 0, addedCost: 0, grossProfit: 0,
    result: '効かず', protectedGrossProfit: 0, nextStep: '回答期限の合意に切り替える' },
];

// 顧客への報告。timeline は 9/1 からの日数（今日 11/30 = 90）
export const REPORTS: Report[] = [
  { projectId: 'haisha', title: '物流A社様　配車管理システム刷新',
    summary: '進捗は64%です。リリースは2月13日から3月3日に変更となる見込みです。',
    progressLabel: '進捗', progress: '64%', releaseLabel: 'リリース予定', release: '2/13 → 3/3',
    timeline: { start: 0, plannedEnd: 165, forecastEnd: 183 },
    done: ['配車ルールの基本設定画面', '車両・ドライバーのマスタ管理', '日報データの取り込み（CSV）'],
    next: ['配車画面の例外条件への対応', '帳票の出力', '受け入れテストの準備'],
    delaySegs: [
      { label: '当社の手戻り', days: 4, kind: 'ours', color: '#E5677A' },
      { label: '当社の体制', days: 2, kind: 'ours', color: '#6E7FA3' },
      { label: 'お客様のご確認待ち', days: 8, kind: 'client', color: '#F2A541' },
    ],
    explanation: '当社側の6日分について：手戻りを防ぐため、仕様の確定を待ってから着手する進め方に改めました。また、レビューを2名体制にして待ち時間を減らします。残る8日分は仕様のご確認に時間を要したものです。下記の4件を希望日までにご回答いただければ、遅れを縮められる見込みです。',
    asks: [
      { what: '権限の範囲（管理者と配車担当でできる操作の違い）', asked: '11/12', due: '12/9' },
      { what: '配車ルールの例外条件（祝日・繁忙期の扱い）', asked: '11/20', due: '12/18' },
      { what: '帳票レイアウト（PDFかExcelか）', asked: '11/25', due: '12/20' },
      { what: '既存データを移行する期間', asked: '11/27', due: '12/20' },
    ],
    memoNotes: ['お客様側の8日（回答待ち）は、確認4件の回答期限を合意すれば縮められる', '回答期限の合意だけで、粗利は160万円→300万円の見込み（打ち手の試算）'] },
  { projectId: 'kikan', title: '製造D社様　基幹システム保守',
    summary: '今月は不具合の修正と、お問い合わせへの対応を中心に行いました。',
    progressLabel: '契約期間の経過', progress: '75%', releaseLabel: '契約期間', release: '〜12/31',
    timeline: { start: 0, plannedEnd: 121, forecastEnd: 121 },
    done: ['不具合の修正 19件', 'お問い合わせへの対応 46件', '画面・帳票の小さな改修 12件'],
    next: ['在庫引当の計算の再発防止', '月次締め処理の改善', '次年度の保守内容のご相談'],
    delaySegs: [], explanation: '',
    asks: [{ what: '契約範囲外の改修（12件）の扱いについてのご相談', asked: '—', due: '12/12' }],
    memoNotes: ['範囲外の改修12件（約120万円分）を追加費用なしで対応している', '報告の「ご相談」で、追加の見積もりと次年度の保守範囲の話を切り出す'] },
  { projectId: 'yoyaku', title: 'C社様　予約SaaS立ち上げ支援',
    summary: '進捗は40%です。リリースは1月23日から1月29日に変更となる見込みです。',
    progressLabel: '進捗', progress: '40%', releaseLabel: 'リリース予定', release: '1/23 → 1/29',
    timeline: { start: 14, plannedEnd: 144, forecastEnd: 150 },
    done: ['予約カレンダー', '会員登録・ログイン', 'クレジットカード決済の基本処理'],
    next: ['決済APIの新バージョンへの対応', 'キャンセル機能', '管理画面'],
    delaySegs: [
      { label: '当社のレビュー待ち', days: 3, kind: 'ours', color: '#B794F6' },
      { label: '当社の手戻り', days: 1, kind: 'ours', color: '#E5677A' },
    ],
    explanation: '遅れの4日はすべて当社側の要因です。レビューの待ち時間を減らすため、12月からレビューの担当を増やし、ペアでのレビューを始めます。',
    asks: [{ what: 'キャンセル規定（返金の条件）', asked: '11/18', due: '12/11' }],
    memoNotes: ['遅れの4日はすべて当社側（レビュー待ち3日・手戻り1日）', '製品C全体のレビュー待ち（平均4.5日）と同じ原因。製品の改善施策で対応中'] },
  { projectId: 'kaiin', title: '小売B社様　会員アプリ機能追加',
    summary: '進捗は80%で、計画どおりに進んでいます。',
    progressLabel: '進捗', progress: '80%', releaseLabel: 'リリース予定', release: '1/30',
    timeline: { start: 30, plannedEnd: 151, forecastEnd: 151 },
    done: ['ポイント履歴画面', 'プッシュ通知の配信設定', 'クーポンの表示'],
    next: ['会員ランク機能', '店舗検索の改善', '結合テスト'],
    delaySegs: [], explanation: '', asks: [],
    memoNotes: ['計画どおり。余裕は5日で、配車管理への応援の候補'] },
];

// ホームの案件の流れ（9/1 からの日数）
export const TODAY = 90; // 11/30
export const TIMELINE_DAYS = 212; // 9/1〜3/31
export const TIMELINE_MONTHS = [
  { label: '9月', day: 0 }, { label: '10月', day: 30 }, { label: '11月', day: 61 }, { label: '12月', day: 91 },
  { label: '1月', day: 122 }, { label: '2月', day: 153 }, { label: '3月', day: 181 },
];
