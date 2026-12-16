import { Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, H2, Note } from './ui';
import type { teamPower } from '../lib/teamPower';
import { useApp } from '../state';

/** チームの総合力：数字・相乗効果とリスク・6軸のレーダー。ゲーム風テーマではバフ・デバフと呼ぶ */
export default function TeamPower({ p }: { p: ReturnType<typeof teamPower> }) {
  const { s } = useApp();
  const game = s.theme === 'war' || s.theme === 'rail' || s.theme === 'sengoku';
  const PLUS = game ? 'バフ' : '相乗効果';
  const MINUS = game ? 'デバフ' : 'リスク';
  const tone = p.score >= 70 ? 'text-good' : p.score >= 50 ? 'text-warn' : 'text-danger';
  return (
    <Card className="flex flex-col gap-3">
      <H2 right={<span className="text-xs text-muted">{p.headcount ? `${p.headcount}名のチーム` : 'まだ誰も選んでいません'}</span>}>チームの総合力</H2>
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-end gap-x-4 gap-y-1">
        <span className={`text-[44px] font-bold leading-none ${p.headcount ? tone : 'text-muted'}`}>{p.headcount ? p.score : '—'}</span>
        <span className="text-[13px] text-muted pb-1">素の力 {p.baseScore}</span>
        <span className="text-[13px] font-bold text-good pb-1">{PLUS} +{p.buff}</span>
        <span className="text-[13px] font-bold text-danger pb-1">{MINUS} {p.debuff}</span>
      </div>
      {p.headcount === 0 && <div className="text-[13px] text-muted">下の候補者を選ぶか外注を足すと、総合力が出て、レーダーが「求められる水準」に向かって広がります。</div>}
      <div className="h-[290px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={p.radar} outerRadius="76%">
            <PolarGrid stroke="var(--line3)" />
            <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11 }} />
            <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
            <Radar isAnimationActive={false} name="求められる水準" dataKey="required" stroke="var(--muted)" fill="transparent" strokeDasharray="4 3" />
            <Radar isAnimationActive={false} name="素の力" dataKey="before" stroke="var(--text2)" fill="var(--text2)" fillOpacity={0.08} strokeDasharray="2 2" />
            <Radar isAnimationActive={false} name={`${PLUS}・${MINUS}込み`} dataKey="after" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.3} strokeWidth={2} />
            <Legend wrapperStyle={{ fontSize: 11 }} /><Tooltip />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      </div>
      <div className="flex flex-col gap-2">
      {p.headcount > 0 && p.short.length > 0 && <div className="rounded-lg border border-wline px-3 py-2 text-xs text-warn">求められる水準に届いていない：{p.short.join('、')}</div>}
      <ul className="list-none m-0 p-0 flex flex-col gap-1.5">
        {[...p.effects].sort((a, b) => b.value - a.value).map((e, i) => (
          <li key={i} className="flex items-start justify-between gap-2 text-[13px]">
            <span className="flex flex-col">
              <span><b className={e.value > 0 ? 'text-good' : 'text-danger'}>{e.value > 0 ? '▲' : '▼'}</b> <b>{e.label}</b><span className="text-xs text-muted">（{e.axis}）</span></span>
              <span className="text-xs text-muted">{e.reason}</span>
            </span>
            <b className={`whitespace-nowrap ${e.value > 0 ? 'text-good' : 'text-danger'}`}>{e.value > 0 ? '+' : ''}{e.value}</b>
          </li>
        ))}
        {p.effects.length === 0 && <li className="text-xs text-muted">{PLUS}・{MINUS}はまだありません。</li>}
      </ul>
      </div>
      </div>
      <Note>素の力＝枠の埋まり具合 ×（技術・進める力・品質・余力の平均）。{PLUS}は良い組み合わせの実績から、{MINUS}は注意の組み合わせと体制の条件（外注の人数と割合、兼務、1人しかできないスキル）から（個人の点数は出さない）。求められる水準は、新しいプロジェクトの計画の特性から。数字のルールは仮。</Note>
    </Card>
  );
}
