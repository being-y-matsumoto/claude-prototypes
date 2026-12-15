import type { Month, Project, ProjectSnapshot } from '../types';
import { PROJECTS, SES, SES_STATUS, SNAPSHOTS, EVM } from '../data/projects';
import { EFFORT_MIX, MONTHS, PRODUCTS } from '../data/products';

export const yen = (v: number) => v.toLocaleString('ja-JP') + '万円';
export const signedYen = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v).toLocaleString('ja-JP') + '万円';
export const signedDays = (v: number) => (v > 0 ? '+' + v + '日' : v < 0 ? '−' + Math.abs(v) + '日' : '±0日');
export const pct = (v: number) => Math.round(v) + '%';

export function prevMonth(m: Month): Month | null {
  const i = MONTHS.findIndex((x) => x.id === m);
  return i > 0 ? MONTHS[i - 1].id : null;
}
export const monthLabel = (m: Month) => Number(m.slice(5)) + '月';

export function snapshot(projectId: string, month: Month): ProjectSnapshot {
  const s = SNAPSHOTS.find((x) => x.projectId === projectId && x.month === month);
  if (!s) throw new Error('snapshot not found: ' + projectId + month);
  return s;
}

export interface ProjectView extends Project, ProjectSnapshot {
  forecastGrossProfit: number;
}

export function projectsFor(month: Month): ProjectView[] {
  return PROJECTS.map((p) => {
    const s = snapshot(p.id, month);
    return { ...p, ...s, forecastGrossProfit: p.planGrossProfit - s.delayCost - s.overBudgetCost };
  });
}

export function projectById(id: string) {
  return PROJECTS.find((p) => p.id === id);
}

export function mixFor(month: Month) {
  return PRODUCTS.map((p) => {
    const m = EFFORT_MIX.find((x) => x.productId === p.id && x.month === month)!;
    return { ...p, earn: m.earn, chased: m.chased, fix: m.fix, fireCost: Math.round(p.monthlyCost * (m.chased + m.fix) / 100) };
  });
}

/** 全社の稼ぐ仕事比率＝製品の稼ぐ比率の単純平均 */
export function earnRatio(month: Month) {
  const m = mixFor(month);
  return m.reduce((n, x) => n + x.earn, 0) / m.length;
}

export function kpis(month: Month) {
  const ps = projectsFor(month);
  const plan = ps.reduce((n, p) => n + p.planGrossProfit, 0);
  const forecast = ps.reduce((n, p) => n + p.forecastGrossProfit, 0);
  const delay = ps.reduce((n, p) => n + p.delayCost, 0);
  const over = ps.reduce((n, p) => n + p.overBudgetCost, 0);
  const decisions = ps.filter((p) => p.status === '要判断').length + (SES_STATUS[month] === '要判断' ? SES.length : 0);
  return { plan, forecast, delay, over, excess: delay + over, earn: earnRatio(month), decisions };
}

export function evmIndex(projectId: string) {
  const pts = EVM[projectId];
  const nov = pts.find((p) => p.month === '11月')!;
  const p = projectById(projectId)!;
  const spi = nov.ev! / nov.pv!;
  const cpi = nov.ev! / nov.ac!;
  const eac = Math.round(p.bac / cpi);
  return { spi, cpi, eac, bac: p.bac };
}

/** 会社全体の EVM（各案件の値を月ごとに合計） */
export function companyEvm() {
  const months = ['9月', '10月', '11月', '12月', '1月', '2月', '3月'];
  return months.map((m) => {
    const row: { month: string; pv?: number; ev?: number; ac?: number; forecast?: number } = { month: m };
    for (const key of ['pv', 'ev', 'ac', 'forecast'] as const) {
      let sum = 0, any = false;
      for (const id of Object.keys(EVM)) {
        const pts = EVM[id];
        // その月の値がなければ、直前の値を使う（完了済みの案件の累計を保つ）
        const idx = months.indexOf(m);
        let v: number | undefined;
        for (let i = idx; i >= 0 && v === undefined; i--) {
          const pt = pts.find((x) => x.month === months[i]);
          if (pt && pt[key] !== undefined) v = pt[key];
          if (key === 'ev' || key === 'ac') break;
        }
        if (v !== undefined) { sum += v; any = true; }
      }
      if (any) row[key] = sum;
    }
    if (months.indexOf(m) > 2) { delete row.ev; delete row.ac; }
    if (months.indexOf(m) < 2) delete row.forecast;
    return row;
  });
}
