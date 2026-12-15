import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Badge, Btn, Card, H2, Note, Page, ProductChip, TableWrap } from '../components/ui';
import { PLAN_PROJECTS, RETROS } from '../data/plan';
import { PRODUCTS } from '../data/products';
import { projectById } from '../lib/calc';
import { needsOf, strategyOf } from '../lib/plan';
import { useApp } from '../state';

export default function PlanProjectDetail() {
  const { id = 'butsuryu' } = useParams();
  const { s } = useApp();
  const nav = useNavigate();
  const [overlay, setOverlay] = useState(true);
  const p = PLAN_PROJECTS.find((x) => x.id === id);
  if (!p) return <div>案件が見つかりません</div>;
  const sim = p.similarProjectId ? projectById(p.similarProjectId) : null;
  const needs = needsOf(s, id);
  const charData = p.characteristics.map((c, i) => ({ axis: c.axis, value: c.value, similar: p.similarCharacteristics[i]?.value }));
  const skillData = needs.map((n) => ({ axis: n.category, need: Math.min(5, n.required * 2.5), demand: n.demand }));
  const retro = RETROS[0];

  return (
    <Page title={p.name} sub="プロジェクトの特性を把握し、必要なスキルを人数で整理する"
      actions={<Btn primary onClick={() => nav(`/plan/projects/${id}/team`)}>チームを編成する</Btn>}>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <ProductChip id={p.productId} name={PRODUCTS.find((x) => x.id === p.productId)!.name} />
        <Badge>{strategyOf(s, p.productId)}</Badge>
        <span className="text-muted">規模 {p.sizeManMonths}人月・難易度 {p.difficulty}・編成状況</span>
        <Badge tone={s.planStatus[id] === '確定' ? 'good' : s.planStatus[id] === '編成中' ? 'warn' : 'muted'}>{s.planStatus[id]}</Badge>
      </div>

      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-2 wide:items-start">
        <Card className="flex flex-col gap-3">
          <H2 right={sim && (
            <label className="inline-flex items-center gap-2 text-[13px] text-muted cursor-pointer">
              <input type="checkbox" checked={overlay} onChange={(e) => setOverlay(e.target.checked)} className="w-4 h-4 accent-[var(--accent)]" />
              似ている過去案件（{sim.name}）を重ねる
            </label>)}>① 案件の特性</H2>
          <div className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={charData} outerRadius="70%">
                <PolarGrid stroke="var(--line3)" />
                <PolarAngleAxis dataKey="axis" />
                <PolarRadiusAxis domain={[0, 5]} tickCount={6} tick={false} axisLine={false} />
                {overlay && sim && <Radar isAnimationActive={false} name={`${sim.name}（過去案件）`} dataKey="similar" stroke="#9AA3B2" fill="#9AA3B2" fillOpacity={0.12} strokeDasharray="4 3" />}
                <Radar isAnimationActive={false} name={p.name} dataKey="value" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.3} />
                <Legend /><Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <TableWrap>
            <table className="tbl">
              <thead><tr><th>軸</th><th>値</th>{overlay && sim && <th>{sim.name}</th>}<th>根拠</th></tr></thead>
              <tbody>{p.characteristics.map((c, i) => (
                <tr key={c.axis}>
                  <td>{c.axis}</td><td className="font-bold">{c.value}</td>
                  {overlay && sim && <td className="text-muted">{p.similarCharacteristics[i].value}</td>}
                  <td className="whitespace-normal min-w-[220px] text-[13px] text-text2">{c.note || '—'}</td>
                </tr>
              ))}</tbody>
            </table>
          </TableWrap>
        </Card>

        <Card className="flex flex-col gap-3">
          <H2>② 必要スキルと社内の高需要スキル</H2>
          <div className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={skillData} outerRadius="66%">
                <PolarGrid stroke="var(--line3)" />
                <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 5]} tickCount={6} tick={false} axisLine={false} />
                <Radar isAnimationActive={false} name="社内の需要（高いほど取り合い）" dataKey="demand" stroke="#F2A541" fill="#F2A541" fillOpacity={0.12} />
                <Radar isAnimationActive={false} name="この案件で必要" dataKey="need" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.3} />
                <Legend /><Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <TableWrap>
            <table className="tbl">
              <thead><tr><th>スキル</th><th>必要人数</th><th>充足人数</th><th>過不足</th><th>社内の需要</th></tr></thead>
              <tbody>{needs.filter((n) => n.required > 0).map((n) => {
                const diff = n.assigned - n.required;
                return (
                  <tr key={n.category}>
                    <td>{n.category}</td><td>{n.required}人</td><td>{n.assigned}人</td>
                    <td className={diff < 0 ? 'text-danger font-bold' : 'text-good font-bold'}>{diff < 0 ? `${diff}人` : '充足'}</td>
                    <td>{'●'.repeat(n.demand)}<span className="text-line4">{'●'.repeat(5 - n.demand)}</span></td>
                  </tr>
                );
              })}</tbody>
            </table>
          </TableWrap>
          <Note>データ/DB と PM は社内で取り合いになっているスキル。早めに押さえる。</Note>
        </Card>
      </div>

      <Card className="flex flex-col gap-2.5">
        <H2>似ている過去案件の学び</H2>
        <div className="text-[13px] text-muted">{sim ? `${sim.name}（${sim.client}、進行中）` : ''}・{retro.name}（{retro.client}、{retro.completed}完了）の振り返りから</div>
        <ul className="m-0 pl-5 text-sm leading-7">{s.learnings.map((l) => <li key={l}>{l}</li>)}</ul>
      </Card>
    </Page>
  );
}
