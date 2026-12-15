import { Link, useNavigate, useParams } from 'react-router-dom';
import ProjectFrame from '../components/ProjectFrame';
import { Btn, Card, H2 } from '../components/ui';
import { CAUSE_COLORS, DELAY_CAUSES, OVER_CAUSES } from '../data/projects';
import { projectById, snapshot, yen } from '../lib/calc';

function Breakdown({ items, unit, total }: { items: { label: string; v: number; note: string; evidence: string[] }[]; unit: string; total: number }) {
  return (
    <>
      <div className="flex h-9 rounded-lg overflow-hidden gap-[2px]" role="img" aria-label={items.map((i) => `${i.label} ${i.v}${unit}`).join('、')}>
        {items.map((i) => (
          <div key={i.label} className="flex items-center pl-2.5 text-[13px] font-bold whitespace-nowrap overflow-hidden"
            style={{ width: (i.v / total) * 100 + '%', background: CAUSE_COLORS[i.label], color: '#14110C' }}>
            {i.label} {i.v}{unit}
          </div>
        ))}
      </div>
      <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(260px,1fr))]">
        {items.map((i) => (
          <Card key={i.label} pad="p-[18px]" className="flex flex-col gap-2.5 border border-line2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-bold"><span className="w-2.5 h-2.5 rounded-[3px] inline-block" style={{ background: CAUSE_COLORS[i.label] }} />{i.label}</span>
              <span className="text-lg font-bold">{i.v}{unit}</span>
            </div>
            <div className="text-[13px] text-text2 leading-relaxed">{i.note}</div>
            <div className="rounded-lg bg-surface2 px-3 py-2.5 text-xs text-muted leading-relaxed">
              <div className="font-bold text-text2 mb-0.5">根拠：{i.evidence[0]}</div>
              {i.evidence.slice(1).map((e) => <div key={e}>{e}</div>)}
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}

export default function Causes() {
  const { id = 'haisha' } = useParams();
  const nav = useNavigate();
  const p = projectById(id);
  if (!p) return <div>案件が見つかりません</div>;
  const snap = snapshot(id, '2026-11');
  const delays = DELAY_CAUSES.filter((c) => c.projectId === id).map((c) => ({ label: c.label, v: c.days, note: c.note, evidence: c.evidence }));
  const overs = OVER_CAUSES.filter((c) => c.projectId === id).map((c) => ({ label: c.label, v: c.amount, note: c.note, evidence: c.evidence }));
  const dTotal = delays.reduce((n, c) => n + c.v, 0);
  const oTotal = overs.reduce((n, c) => n + c.v, 0);

  return (
    <ProjectFrame id={id} tab="causes" title="遅れ・超過の原因">
      <div className="text-sm text-muted">「想定より時間がかかった」の中身を、Redmine・GitHub・Slack の記録から分解します（11月時点）</div>
      {dTotal > 0 && (
        <Card className="flex flex-col gap-4">
          <H2 right={<span className="text-2xl font-bold text-danger">+{dTotal}日</span>}>{p.name}｜{p.client}　遅れの内訳</H2>
          <Breakdown items={delays} unit="日" total={dTotal} />
          {id === 'yoyaku' && (
            <div className="text-[13px] text-text2">
              レビュー待ちは、製品Cの全体で起きている詰まり（平均4.5日）と同じ原因です。
              <Link to="/run/products" className="text-accent ml-1">製品別の力の使われ方を見る</Link>
            </div>
          )}
        </Card>
      )}
      {oTotal > 0 && (
        <Card className="flex flex-col gap-4">
          <H2 right={<span className="text-2xl font-bold text-danger">+{yen(oTotal)}</span>}>{p.name}｜{p.client}　予算超過の内訳</H2>
          <Breakdown items={overs} unit="万円" total={oTotal} />
        </Card>
      )}
      {dTotal === 0 && oTotal === 0 && (
        <Card><div className="text-sm text-muted">この案件は計画どおりに進んでいて、遅れ・予算超過はありません（遅れ {snap.delayDays}日）。</div></Card>
      )}
      {(dTotal > 0 || oTotal > 0) && (
        <div className="flex justify-end">
          <Btn primary onClick={() => nav(`/run/projects/${id}/measures`)}>打ち手を試算する</Btn>
        </div>
      )}
    </ProjectFrame>
  );
}
