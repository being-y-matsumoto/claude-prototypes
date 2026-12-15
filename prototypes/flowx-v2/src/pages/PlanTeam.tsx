import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Badge, Btn, Card, H2, Note, Page } from '../components/ui';
import { CANDIDATES, GOOD_PAIRS, PLAN_PROJECTS } from '../data/plan';
import { coverage, needsOf } from '../lib/plan';
import { useApp } from '../state';

const PARTS: { key: 'skill' | 'fit' | 'tech' | 'availability'; label: string }[] = [
  { key: 'skill', label: 'スキル' }, { key: 'fit', label: '適性' }, { key: 'tech', label: '技術' }, { key: 'availability', label: '稼働可能率' },
];

export default function PlanTeam() {
  const { id = 'butsuryu' } = useParams();
  const { s, d } = useApp();
  const nav = useNavigate();
  const [showType, setShowType] = useState(false);
  const p = PLAN_PROJECTS.find((x) => x.id === id);
  if (!p) return <div>案件が見つかりません</div>;
  const cands = CANDIDATES.filter((c) => c.projectId === id).sort((a, b) => b.matchScore - a.matchScore);
  const sel = s.teamSelection[id] ?? [];
  const confirmed = s.planStatus[id] === '確定';
  const baseNeeds = needsOf({ ...s, planAssigned: {} }, id).filter((n) => n.required > 0);
  const ordered = cands.map((c) => c.talentId).filter((t) => sel.includes(t));
  const cov = coverage(ordered, baseNeeds.map((n) => ({ category: n.category, required: n.required - n.assigned })), s.talents);
  const talent = (tid: string) => s.talents.find((t) => t.id === tid)!;
  const pairsInSel = GOOD_PAIRS.filter((g) => sel.includes(g.a) && sel.includes(g.b));

  const confirm = () => {
    const assigned = Object.fromEntries(baseNeeds.map((n) => [n.category, n.assigned + (cov.filled[n.category] ?? 0)]));
    d({ type: 'confirmTeam', projectId: id, assigned });
  };

  return (
    <Page title={`チーム編成：${p.name}`} sub="必要なスキルに合わせて、マッチ度の高い候補者から選ぶ"
      actions={
        <label className="inline-flex items-center gap-2 text-[13px] text-muted cursor-pointer">
          <input type="checkbox" checked={showType} onChange={(e) => setShowType(e.target.checked)} className="w-4 h-4 accent-[var(--accent)]" />
          タイプと相性を表示（検討中）
        </label>}>
      {confirmed && (
        <div className="rounded-xl border border-gline bg-surface px-4 py-3 text-sm flex flex-wrap items-center justify-between gap-2">
          <span>編成は確定済みです：{(s.teamMembers[id] ?? []).map((t) => talent(t).name).join('、') || '（既存の体制）'}</span>
          <Btn onClick={() => nav(`/plan/projects/${id}`)}>案件詳細に戻る</Btn>
        </div>
      )}
      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-[minmax(0,1fr)_320px] wide:items-start">
        <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(300px,1fr))] wide:grid-cols-2 xwide:grid-cols-3">
          {cands.length === 0 && <Card><div className="text-sm text-muted">候補者のデータは、モックでは「物流ダッシュボード」だけに用意しています。</div></Card>}
          {cands.map((c, i) => {
            const t = talent(c.talentId);
            const on = sel.includes(c.talentId);
            return (
              <label key={c.talentId} className={`rounded-xl border p-4 flex flex-col gap-3 ${confirmed ? 'opacity-80' : 'cursor-pointer'} ${on ? 'border-accent bg-sel' : 'border-line2 bg-surface hover:bg-surface2'}`}>
                <div className="flex items-start justify-between gap-2">
                  <span className="flex items-center gap-2.5">
                    <input type="checkbox" checked={on} disabled={confirmed} onChange={() => d({ type: 'toggleCandidate', projectId: id, talentId: c.talentId })} className="w-[18px] h-[18px] accent-[var(--accent)]" />
                    <span className="flex flex-col">
                      <span className="text-[15px] font-bold">{t.name}</span>
                      <span className="text-xs text-muted">{t.dept}・{t.role}{showType && t.type ? `・タイプ：${t.type}` : ''}</span>
                    </span>
                  </span>
                  <span className="flex flex-col items-end">
                    <span className="text-[26px] font-bold leading-none">{c.matchScore}</span>
                    <span className="text-[11px] text-muted">マッチ度 {i + 1}位</span>
                  </span>
                </div>
                <div className="grid grid-cols-[72px_minmax(0,1fr)_32px] gap-x-2 gap-y-1.5 items-center text-xs">
                  {PARTS.map((pt) => (
                    <div key={pt.key} className="contents">
                      <span className="text-muted">{pt.label}</span>
                      <div className="h-1.5 rounded bg-track overflow-hidden"><div className="h-full bg-accent" style={{ width: c.breakdown[pt.key] + '%' }} /></div>
                      <span className="text-right">{c.breakdown[pt.key]}</span>
                    </div>
                  ))}
                </div>
                <div className="text-[13px] flex flex-col gap-1">
                  {c.strengths.map((x) => <div key={x} className="text-good">＋ {x}</div>)}
                  {c.concerns.map((x) => <div key={x} className="text-warn">！ {x}</div>)}
                </div>
                {on && cov.who[c.talentId] && <div className="text-xs text-accent">→ {cov.who[c.talentId]} の枠に入る</div>}
              </label>
            );
          })}
        </div>

        <Card className="flex flex-col gap-3 wide:sticky wide:top-4">
          <H2>必要スキルの充足</H2>
          <div className="text-[13px] text-muted">選択中 {sel.length}名</div>
          <ul className="list-none m-0 p-0 flex flex-col gap-2">
            {baseNeeds.map((n) => {
              const got = n.assigned + (cov.filled[n.category] ?? 0);
              const ok = got >= n.required;
              return (
                <li key={n.category} className="grid grid-cols-[minmax(0,1fr)_64px] gap-2 items-center text-sm">
                  <span className="flex flex-col gap-1">
                    <span>{n.category}</span>
                    <span className="h-1.5 rounded bg-track overflow-hidden"><span className={`block h-full ${ok ? 'bg-good' : 'bg-warn'}`} style={{ width: Math.min(100, (got / n.required) * 100) + '%' }} /></span>
                  </span>
                  <span className={`text-right font-bold ${ok ? 'text-good' : 'text-danger'}`}>{got}/{n.required}</span>
                </li>
              );
            })}
          </ul>
          {showType && (
            <div className="rounded-lg border border-wline p-3 flex flex-col gap-1.5 text-[13px]">
              <Badge tone="warn">検討中</Badge>
              {pairsInSel.length > 0 ? pairsInSel.map((g) => (
                <div key={g.a + g.b}>★ {talent(g.a).name} × {talent(g.b).name}：{g.note}</div>
              )) : <div className="text-muted">選択中のメンバーに、過去に成果の高かった組み合わせはありません</div>}
            </div>
          )}
          <Btn primary disabled={sel.length === 0 || confirmed} onClick={confirm}>選んだ人をメンバーに決める</Btn>
          <Note>1人は1つのスキル枠に数えます。決めると、選んだ人の稼働可能率が30pt下がります（このセッションの中だけ）。</Note>
        </Card>
      </div>
    </Page>
  );
}
