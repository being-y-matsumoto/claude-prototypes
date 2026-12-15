import { useNavigate } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge, Card, H2, Note, Page, ProductChip, TableWrap } from '../components/ui';
import { PLAN_PROJECTS, SKILLS } from '../data/plan';
import { PRODUCTS } from '../data/products';
import { projectById } from '../lib/calc';
import { needsOf, strategyOf, unfilledCount } from '../lib/plan';
import { useApp } from '../state';

export default function PlanProjects() {
  const { s } = useApp();
  const nav = useNavigate();
  const data = SKILLS.map((c) => {
    let required = 0, assigned = 0;
    for (const p of PLAN_PROJECTS) {
      const n = needsOf(s, p.id).find((x) => x.category === c)!;
      required += n.required; assigned += n.assigned;
    }
    return { name: c, 必要: required, 充足: assigned, short: required - assigned };
  });
  const shortCats = data.filter((x) => x.short > 0);

  return (
    <Page title="案件分析" sub="これから始める案件の特性と必要スキルを、人数単位で整理する。人員とスキルの過不足がない計画を立てる">
      {s.appliedStrategies && (
        <div className="rounded-xl border border-gline bg-surface px-4 py-3 text-sm">
          選び直しの結果を反映しました：{PRODUCTS.map((p) => `${p.name} ${s.appliedStrategies![p.id]}`).join('、')}。これから始める案件に、製品の戦略が付きます（来月の方針はホームに表示）。
        </div>
      )}
      <Card className="flex flex-col gap-3">
        <H2 right={<span className="text-[13px] text-danger font-bold">足りないスキル {shortCats.length}カテゴリ・{shortCats.reduce((n, x) => n + x.short, 0)}人分</span>}>スキルの需要と供給（着手前の案件の合計）</H2>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barGap={2}>
              <CartesianGrid stroke="var(--line2)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--line3)" tickLine={false} interval={0} tick={{ fontSize: 11 }} />
              <YAxis stroke="var(--line3)" tickLine={false} allowDecimals={false} unit="人" width={40} />
              <Tooltip cursor={{ fill: 'var(--surface2)' }} formatter={(v: number) => v + '人'} />
              <Legend />
              <Bar isAnimationActive={false} dataKey="必要" fill="var(--line4)" maxBarSize={22} radius={[3, 3, 0, 0]}>
                {data.map((x) => <Cell key={x.name} fill={x.short > 0 ? 'var(--danger)' : 'var(--line4)'} />)}
              </Bar>
              <Bar isAnimationActive={false} dataKey="充足" fill="var(--accent)" maxBarSize={22} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <Note>必要が充足を上回るカテゴリを赤で示します。足りないのは {shortCats.map((x) => `${x.name}（${x.short}人）`).join('、') || 'なし'}。</Note>
      </Card>

      <Card pad="p-0" className="overflow-hidden">
        <TableWrap>
          <table className="tbl">
            <thead><tr><th>案件</th><th>製品</th><th>製品の戦略</th><th>規模</th><th>難易度</th><th>似ている過去案件</th><th>未充足スキル</th><th>編成状況</th></tr></thead>
            <tbody>
              {PLAN_PROJECTS.map((p) => {
                const sim = p.similarProjectId ? projectById(p.similarProjectId) : null;
                const st = s.planStatus[p.id];
                const u = unfilledCount(s, p.id);
                return (
                  <tr key={p.id} className="clickable" onClick={() => nav(`/plan/projects/${p.id}`)}>
                    <td className="font-bold">{p.name}</td>
                    <td><ProductChip id={p.productId} name={PRODUCTS.find((x) => x.id === p.productId)!.name} /></td>
                    <td><span className="inline-flex items-center gap-1.5"><Badge>{strategyOf(s, p.productId)}</Badge>{strategyOf(s, p.productId) === '畳む' && <Badge tone="danger">受けない候補</Badge>}</span></td>
                    <td>{p.sizeManMonths}人月</td>
                    <td><span aria-label={`難易度 ${p.difficulty}`}>{'●'.repeat(p.difficulty)}<span className="text-line4">{'●'.repeat(5 - p.difficulty)}</span></span></td>
                    <td>{sim ? `${sim.name}（${sim.client}）` : '—'}</td>
                    <td className={u > 0 ? 'text-danger font-bold' : 'text-muted'}>{u > 0 ? `${u}カテゴリ` : 'なし'}</td>
                    <td><Badge tone={st === '確定' ? 'good' : st === '編成中' ? 'warn' : 'muted'}>{st}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableWrap>
      </Card>
      <Note>案件・規模・難易度は仮値。行を押すと、案件の特性と必要スキルを表示します。</Note>
    </Page>
  );
}
