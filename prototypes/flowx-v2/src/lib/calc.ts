import type { Month, Release } from '../types';
import { COST_PER_INQUIRY, EFFORT_MIX, MONTHS, PRODUCTS, RIPPLES, INTENT_GAPS } from '../data/products';
import { RELEASES, SNAPSHOTS, MEASURE_OPTIONS, AXIS_START } from '../data/releases';

export const yen = (v: number) => Math.round(v).toLocaleString('ja-JP') + '万円';
export const diffYen = (v: number) => (v >= 0 ? '+' : '−') + Math.abs(Math.round(v)).toLocaleString('ja-JP') + '万円';
export const monthLabel = (m: Month) => Number(m.slice(5)) + '月';
export function prevMonth(m: Month): Month | null {
  const i = MONTHS.findIndex((x) => x.id === m);
  return i > 0 ? MONTHS[i - 1].id : null;
}

// ---- 日付 ----
const D = (s: string) => new Date(s + 'T00:00:00');
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const md = (s: string) => `${Number(s.slice(5, 7))}/${Number(s.slice(8, 10))}`;
/** 営業日を足す（土日を飛ばす） */
export function addBusinessDays(start: string, n: number) {
  const d = D(start);
  let left = n;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) left--;
  }
  return iso(d);
}
export const calendarDays = (a: string, b: string) => Math.round((D(b).getTime() - D(a).getTime()) / 86400000);
export const dayIndex = (s: string) => calendarDays(AXIS_START, s);

// ---- 製品 ----
export const productById = (id: string) => PRODUCTS.find((p) => p.id === id)!;

export function mixFor(month: Month) {
  return PRODUCTS.map((p) => {
    const m = EFFORT_MIX.find((x) => x.productId === p.id && x.month === month)!;
    return {
      ...p, earn: m.earn, chased: m.chased, fix: m.fix,
      earnCost: Math.round((p.monthlyCost * m.earn) / 100),
      chasedCost: Math.round((p.monthlyCost * m.chased) / 100),
      fixCost: Math.round((p.monthlyCost * m.fix) / 100),
      fireCost: Math.round((p.monthlyCost * (m.chased + m.fix)) / 100),
    };
  });
}

export function rippleFor(productId: string, month: Month) {
  const r = RIPPLES.find((x) => x.productId === productId && x.month === month)!;
  const support = Math.round(r.inquiries * COST_PER_INQUIRY);
  return { ...r, support, total: support + r.salesCost };
}

// ---- リリース ----
export const releaseById = (id: string) => RELEASES.find((r) => r.id === id)!;
export const snapshot = (releaseId: string, month: Month) => SNAPSHOTS.find((s) => s.releaseId === releaseId && s.month === month)!;

export interface Impact { delayDays: number; extraDev: number; revenueShift: number; total: number; releaseDate: string; calDays: number; addedCost: number }

/** 遅れ日数と前提から、追加の開発費・売上の後ろ倒し・リリース日を計算する */
export function impactOf(r: Release, delayDays: number, addedCost = 0, assume?: { revenuePerMonth?: number; costPerDay?: number }) {
  const cpd = assume?.costPerDay ?? r.costPerDay;
  const rev = assume?.revenuePerMonth ?? r.revenuePerMonth;
  const releaseDate = addBusinessDays(r.planned, delayDays);
  const calDays = calendarDays(r.planned, releaseDate);
  const other = r.otherExtra.reduce((n, x) => n + x.amount, 0);
  const extraDev = Math.round(delayDays * cpd) + addedCost + other;
  const revenueShift = Math.round((rev * calDays) / 30);
  return { delayDays, extraDev, revenueShift, total: extraDev + revenueShift, releaseDate, calDays, addedCost } as Impact;
}

export function evmIndex(r: Release) {
  const nov = r.evm.find((p) => p.month === '11月')!;
  const spi = nov.ev! / nov.pv!;
  const cpi = nov.ev! / nov.ac!;
  return { spi, cpi, eac: Math.round(r.bac / cpi) };
}

/** 打ち手の組み合わせごとの影響 */
export function combos(r: Release, assume?: { revenuePerMonth?: number; costPerDay?: number }) {
  const base = snapshot(r.id, '2026-11').delayDays;
  const opts = MEASURE_OPTIONS.filter((o) => o.releaseId === r.id);
  const sets: string[][] = [[]];
  for (const o of opts) for (const s of [...sets]) sets.push([...s, o.id]);
  return sets.map((ids) => {
    const chosen = opts.filter((o) => ids.includes(o.id));
    const days = Math.max(0, base - chosen.reduce((n, o) => n + o.reduceDays, 0));
    const added = chosen.reduce((n, o) => n + o.addedCost, 0);
    return { ids: [...ids].sort(), label: chosen.map((o) => o.label.replace(/（.*）$/, '')).join('＋') || '何もしない', ...impactOf(r, days, added, assume) };
  });
}

// ---- 全社の KPI ----
export function kpis(month: Month) {
  const mix = mixFor(month);
  const invest = mix.reduce((n, p) => n + p.monthlyCost, 0);
  const fire = mix.reduce((n, p) => n + p.fireCost, 0);
  const earn = mix.reduce((n, p) => n + p.earn, 0) / mix.length;
  let extraDev = 0, revenueShift = 0;
  for (const r of RELEASES) {
    const imp = impactOf(r, snapshot(r.id, month).delayDays);
    if (snapshot(r.id, month).delayDays > 0) { extraDev += imp.extraDev; revenueShift += imp.revenueShift; }
  }
  const ripple = PRODUCTS.reduce((n, p) => n + rippleFor(p.id, month).total, 0);
  const releaseDecisions = RELEASES.filter((r) => snapshot(r.id, month).status === '要判断').length;
  const productDecisions = mix.filter((p) => p.chased + p.fix >= 75).length;
  return { invest, fire, earn, extraDev, revenueShift, delayImpact: extraDev + revenueShift, ripple, decisions: releaseDecisions + productDecisions };
}

export const gapOf = (pid: string) => INTENT_GAPS.find((g) => g.productId === pid)!;
