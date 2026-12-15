import { Link, useParams } from 'react-router-dom';
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ProjectFrame from '../components/ProjectFrame';
import { Card, Note } from '../components/ui';
import { EVM } from '../data/projects';
import { PROJECTS } from '../data/projects';
import { companyEvm, evmIndex, projectById, yen } from '../lib/calc';

function indexFor(id: string) {
  if (id !== 'all') return evmIndex(id);
  // 会社全体：CPI は合計の EV÷AC、EAC は案件ごとの EAC の合計
  const nov = companyEvm().find((r) => r.month === '11月')!;
  const bac = PROJECTS.reduce((n, p) => n + p.bac, 0);
  const eac = PROJECTS.reduce((n, p) => n + evmIndex(p.id).eac, 0);
  return { spi: nov.ev! / nov.pv!, cpi: nov.ev! / nov.ac!, eac, bac };
}

export default function Trend() {
  const { id = 'haisha' } = useParams();
  const isAll = id === 'all';
  const p = isAll ? null : projectById(id);
  const data = isAll ? companyEvm() : EVM[id];
  const ix = indexFor(id);
  const tone = (v: number) => (v < 0.95 ? 'text-danger' : v < 1 ? 'text-warn' : 'text-good');

  const ixAll = indexFor('all');
  const all = (
    <Link to="/run/projects/all/trend" aria-current={isAll ? 'page' : undefined}
      className={`no-underline text-text rounded-xl border px-3.5 py-3 flex flex-col gap-1 ${isAll ? 'border-accent bg-sel' : 'border-line2 bg-surface hover:bg-surface2'}`}>
      <span className="font-bold text-sm">会社全体</span>
      <span className="text-[13px] font-bold text-danger">完成時 +{yen(ixAll.eac - ixAll.bac)}</span>
    </Link>
  );

  return (
    <ProjectFrame id={id} tab="trend" title="月別の推移" extraList={all}>
      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-[minmax(0,1fr)_280px] wide:items-start">
        <Card className="flex flex-col gap-3">
          <div className="text-sm font-bold">{isAll ? '会社全体（全案件の合計）' : `${p!.name}｜${p!.client}`}　累計・万円</div>
          <div className="h-[320px] wide:h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="var(--line2)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--line3)" tickLine={false} />
                <YAxis stroke="var(--line3)" tickLine={false} width={56} tickFormatter={(v) => v.toLocaleString()} />
                <Tooltip formatter={(v: number) => yen(v)} />
                <Legend />
                <ReferenceLine x="11月" stroke="var(--muted)" strokeDasharray="2 3" label={{ value: '今日', fill: 'var(--muted)', fontSize: 12, position: 'top' }} />
                <Line isAnimationActive={false} name="計画（PV）" dataKey="pv" stroke="#9AA3B2" strokeWidth={2} dot={false} connectNulls />
                <Line isAnimationActive={false} name="出来高（EV）" dataKey="ev" stroke="var(--accent)" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line isAnimationActive={false} name="実コスト（AC）" dataKey="ac" stroke="#F2A541" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line isAnimationActive={false} name="見込み" dataKey="forecast" stroke="#F2A541" strokeWidth={2} strokeDasharray="6 5" dot={false} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(220px,1fr))] wide:grid-cols-1">
          <Card pad="p-[18px]" className="flex flex-col gap-1.5">
            <div className="text-[13px] text-muted">予定に対する進み具合（SPI）</div>
            <div className={`text-[28px] font-bold ${tone(ix.spi)}`}>{ix.spi.toFixed(2)}</div>
            <div className="text-[13px] text-text2">予定の{Math.round(ix.spi * 100)}%しか進んでいない</div>
          </Card>
          <Card pad="p-[18px]" className="flex flex-col gap-1.5">
            <div className="text-[13px] text-muted">お金の効率（CPI）</div>
            <div className={`text-[28px] font-bold ${tone(ix.cpi)}`}>{ix.cpi.toFixed(2)}</div>
            <div className="text-[13px] text-text2">100万円で{Math.round(ix.cpi * 100)}万円分しか進んでいない</div>
          </Card>
          <Card pad="p-[18px]" className="flex flex-col gap-1.5">
            <div className="text-[13px] text-muted">完成時の見込みコスト（EAC）</div>
            <div className="text-[28px] font-bold">{yen(ix.eac)}</div>
            <div className="text-[13px] text-text2">総予算 {yen(ix.bac)} より +{yen(ix.eac - ix.bac)}</div>
          </Card>
        </div>
      </div>
      <Note>
        SPI＝EV÷PV、CPI＝EV÷AC、EAC＝総予算（BAC）÷CPI（会社全体は案件ごとの EAC の合計）。いずれも11月末の値。計画（PV）：その時点までに終わっている予定の仕事の金額。出来高（EV）：実際に終わった仕事の金額（Redmine のチケット完了から算出）。実コスト（AC）：実際にかかった人件費（工数×単価）。見込みは今のお金の効率が続いた場合。
      </Note>
    </ProjectFrame>
  );
}
