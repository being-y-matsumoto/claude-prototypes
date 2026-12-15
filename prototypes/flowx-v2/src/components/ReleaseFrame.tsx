import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { RELEASES } from '../data/releases';
import { useApp } from '../state';
import { productById, snapshot } from '../lib/calc';
import { ProductChip } from './ui';

/** リリースの画面の共通枠：上にタブ、左にリリースの切り替え */
export default function ReleaseFrame({ id, tab, title, children }: { id: string; tab: 'detail' | 'measures'; title: string; children: ReactNode }) {
  const { s } = useApp();
  const path = (rid: string, t: string) => (t === 'detail' ? `/releases/${rid}` : `/releases/${rid}/measures`);
  return (
    <div className="flex flex-col gap-[18px]">
      <div className="flex flex-col gap-3">
        <h1 className="fx-h1 m-0 text-2xl font-bold">{title}</h1>
        <nav aria-label="リリースの画面" className="flex flex-wrap gap-1 border-b border-line2">
          {[{ t: 'detail', l: '遅れと原因' }, { t: 'measures', l: '打ち手の試算' }].map((x) => (
            <NavLink key={x.t} to={path(id, x.t)} end
              className={`px-3.5 py-2.5 text-sm no-underline -mb-px border-b-2 ${x.t === tab ? 'border-accent text-strong font-bold' : 'border-transparent text-muted hover:text-text'}`}>{x.l}</NavLink>
          ))}
        </nav>
      </div>
      <div className="flex flex-wrap gap-4 items-start">
        <div className="flex-[1_1_220px] max-w-full wide:max-w-[240px] flex flex-col gap-2" role="list" aria-label="リリース">
          {RELEASES.map((r) => {
            const on = r.id === id;
            const sn = snapshot(r.id, s.month);
            const p = productById(r.productId);
            return (
              <Link role="listitem" key={r.id} to={path(r.id, tab)} aria-current={on ? 'page' : undefined}
                className={`no-underline text-text rounded-xl border px-3.5 py-3 flex flex-col gap-1.5 ${on ? 'border-accent bg-sel' : 'border-line2 bg-surface hover:bg-surface2'}`}>
                <ProductChip id={p.id} name={p.name} />
                <span className="text-[13px] font-bold">{r.name}</span>
                <span className={`text-xs font-bold ${sn.status === '要判断' ? 'text-danger' : sn.status === '注意' ? 'text-warn' : 'text-good'}`}>{sn.delayDays > 0 ? `遅れ +${sn.delayDays}営業日` : '計画どおり'}</span>
              </Link>
            );
          })}
        </div>
        <div className="flex-[999_1_560px] min-w-0 flex flex-col gap-4">{children}</div>
      </div>
    </div>
  );
}
