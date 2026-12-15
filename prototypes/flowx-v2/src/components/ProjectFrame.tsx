import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { PROJECTS } from '../data/projects';
import { useApp } from '../state';
import { projectsFor } from '../lib/calc';
import { ProjectChip } from './ui';

type Tab = 'causes' | 'trend' | 'measures' | 'report';
const TABS: { id: Tab; label: string }[] = [
  { id: 'causes', label: '遅れ・超過の原因' },
  { id: 'trend', label: '月別の推移' },
  { id: 'measures', label: '打ち手の試算' },
  { id: 'report', label: '顧客への報告' },
];

/** 案件ごとの画面の共通枠：上にタブ、左に案件の切り替え */
export default function ProjectFrame({ id, tab, title, children, extraList }: { id: string; tab: Tab; title: string; children: ReactNode; extraList?: ReactNode }) {
  const { s } = useApp();
  const views = projectsFor(s.month);
  const sub = (pid: string) => {
    const v = views.find((x) => x.id === pid)!;
    if (tab === 'causes' || tab === 'measures') {
      if (v.delayDays > 0) return { text: `遅れ +${v.delayDays}日`, danger: v.status === '要判断' };
      if (v.overBudgetCost > 0) return { text: `超過 +${v.overBudgetCost}万円`, danger: v.status === '要判断' };
      return { text: '計画どおり', danger: false };
    }
    if (tab === 'trend') return { text: `見込み粗利 ${v.forecastGrossProfit}万円`, danger: v.forecastGrossProfit < v.planGrossProfit };
    return { text: v.status === '順調' ? '計画どおり' : `${v.status}`, danger: v.status === '要判断' };
  };

  return (
    <div className="flex flex-col gap-[18px]">
      <div className="flex flex-col gap-3">
        <h1 className="m-0 text-2xl font-bold">{title}</h1>
        <nav aria-label="案件の画面" className="flex flex-wrap gap-1 border-b border-line2">
          {TABS.map((t) => (
            <NavLink key={t.id} to={`/run/projects/${id === 'all' && t.id !== 'trend' ? 'haisha' : id}/${t.id}`}
              className={`px-3.5 py-2.5 text-sm no-underline -mb-px border-b-2 ${t.id === tab ? 'border-accent text-strong font-bold' : 'border-transparent text-muted hover:text-text'}`}>
              {t.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="flex flex-wrap gap-4 items-start">
        <div className="flex-[1_1_200px] max-w-full wide:max-w-[220px] flex flex-col gap-2" role="list" aria-label="案件">
          {extraList}
          {PROJECTS.map((p) => {
            const on = p.id === id;
            const x = sub(p.id);
            return (
              <Link role="listitem" key={p.id} to={`/run/projects/${p.id}/${tab}`} aria-current={on ? 'page' : undefined}
                className={`no-underline text-text rounded-xl border px-3.5 py-3 flex flex-col gap-1.5 ${on ? 'border-accent bg-sel' : 'border-line2 bg-surface hover:bg-surface2'}`}>
                <ProjectChip name={p.name} color={p.color} />
                <span className={`text-[13px] font-bold ${x.danger ? 'text-danger' : 'text-muted'}`}>{x.text}</span>
              </Link>
            );
          })}
        </div>
        <div className="flex-[999_1_520px] min-w-0 flex flex-col gap-4">{children}</div>
      </div>
    </div>
  );
}
