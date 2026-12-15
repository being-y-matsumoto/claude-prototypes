import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../state';
import { monthLabel, projectsFor, yen, type ProjectView } from '../lib/calc';
import { SES, SES_STATUS } from '../data/projects';
import { PRODUCTS } from '../data/products';
import { Card, H2, Note, Page, ProductChip, ProjectChip, StatusBadge, TableWrap } from '../components/ui';

type Key = 'name' | 'productId' | 'progressPct' | 'effortActualH' | 'delayDays' | 'forecastGrossProfit' | 'status';
const COLS: { key: Key; label: string }[] = [
  { key: 'name', label: '案件' },
  { key: 'productId', label: '製品' },
  { key: 'progressPct', label: '進捗' },
  { key: 'effortActualH', label: '工数 計画 / 実績' },
  { key: 'delayDays', label: '遅れ' },
  { key: 'forecastGrossProfit', label: '見込み粗利' },
  { key: 'status', label: '状態' },
];
const STATUS_ORDER = { 要判断: 0, 注意: 1, 順調: 2, 完了: 3 };

export default function RunProjects() {
  const { s } = useApp();
  const nav = useNavigate();
  const [sort, setSort] = useState<{ key: Key; asc: boolean }>({ key: 'status', asc: true });
  const rows = projectsFor(s.month);
  const val = (p: ProjectView, k: Key): string | number => (k === 'status' ? STATUS_ORDER[p.status] : (p[k] as string | number));
  const sorted = [...rows].sort((a, b) => {
    const x = val(a, sort.key), y = val(b, sort.key);
    const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'ja');
    return sort.asc ? c : -c;
  });
  const total = rows.reduce((n, p) => n + p.forecastGrossProfit, 0);
  const plan = rows.reduce((n, p) => n + p.planGrossProfit, 0);

  return (
    <Page title="案件一覧" sub={`${monthLabel(s.month)}時点。行を押すと、案件の原因・推移・打ち手・報告を見られます`}>
      <Card pad="p-0" className="overflow-hidden">
        <TableWrap>
          <table className="tbl">
            <thead>
              <tr>
                {COLS.map((c) => (
                  <th key={c.key} aria-sort={sort.key === c.key ? (sort.asc ? 'ascending' : 'descending') : 'none'}>
                    <button type="button" onClick={() => setSort((p) => ({ key: c.key, asc: p.key === c.key ? !p.asc : true }))}
                      className="bg-transparent border-0 p-0 text-xs text-muted font-medium inline-flex items-center gap-1">
                      {c.label}<span aria-hidden="true">{sort.key === c.key ? (sort.asc ? '▲' : '▼') : '↕'}</span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((p) => (
                <tr key={p.id} className="clickable" onClick={() => nav(`/run/projects/${p.id}/causes`)}>
                  <td><ProjectChip name={p.name} color={p.color} sub={p.client} /></td>
                  <td><ProductChip id={p.productId} name={PRODUCTS.find((x) => x.id === p.productId)!.name} /></td>
                  <td>
                    <div className="flex items-center gap-2 min-w-[140px]">
                      <div className="flex-1 h-2 rounded bg-track overflow-hidden"><div className="h-full" style={{ width: p.progressPct + '%', background: p.color }} /></div>
                      <span className="text-[13px] w-9 text-right">{p.progressPct}%</span>
                    </div>
                  </td>
                  <td className={p.effortActualH > p.effortPlanH ? 'text-danger' : ''}>{p.effortPlanH.toLocaleString()} / {p.effortActualH.toLocaleString()}時間</td>
                  <td className={p.delayDays > 0 ? 'text-danger font-bold' : 'text-muted'}>{p.delayDays > 0 ? `+${p.delayDays}日` : '±0日'}</td>
                  <td>
                    <span className={p.forecastGrossProfit < p.planGrossProfit ? 'text-danger font-bold' : 'font-bold'}>{yen(p.forecastGrossProfit)}</span>
                    <span className="text-xs text-muted">（計画 {yen(p.planGrossProfit)}）</span>
                  </td>
                  <td><StatusBadge s={p.status} /></td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="font-bold">合計</td><td /><td /><td /><td />
                <td><span className="font-bold">{yen(total)}</span><span className="text-xs text-muted">（計画 {yen(plan)}）</span></td>
                <td />
              </tr>
            </tfoot>
          </table>
        </TableWrap>
      </Card>

      <H2>人員提供（SES）</H2>
      <Card pad="p-0" className="overflow-hidden" >
        <TableWrap>
          <table className="tbl" id="ses">
            <thead><tr><th>契約</th><th>人数</th><th>月の売上</th><th>契約終了日</th><th>状態</th><th>メモ</th></tr></thead>
            <tbody>
              {SES.map((c) => (
                <tr key={c.id}>
                  <td><ProjectChip name={c.name} color="#6E7FA3" sub={c.client} /></td>
                  <td>{c.people}名</td>
                  <td>{yen(c.monthlySales)}</td>
                  <td className={SES_STATUS[s.month] === '要判断' ? 'text-danger font-bold' : ''}>2026/12/31</td>
                  <td><StatusBadge s={SES_STATUS[s.month]} /></td>
                  <td className="text-[13px] text-text2 whitespace-normal min-w-[280px]">{c.note}。遅れている配車管理への配置も候補</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      </Card>
      <Note>SES は粗利の集計に含めない（別枠）。工数は時間。見込み粗利＝計画粗利 − 遅れによるコスト − 予算超過。</Note>
    </Page>
  );
}
