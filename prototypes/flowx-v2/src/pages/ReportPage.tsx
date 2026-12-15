import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ProjectFrame from '../components/ProjectFrame';
import { Badge, Btn, ProjectChip, StatusBadge } from '../components/ui';
import { REPORTS, TIMELINE_DAYS, TIMELINE_MONTHS, TODAY } from '../data/projects';
import { projectById, projectsFor, yen } from '../lib/calc';
import { useApp } from '../state';

export default function ReportPage() {
  const { id = 'haisha' } = useParams();
  const { s, d } = useApp();
  const nav = useNavigate();
  const [memo, setMemo] = useState(true);
  const p = projectById(id);
  const r = REPORTS.find((x) => x.projectId === id);
  if (!p || !r) return <div>案件が見つかりません</div>;
  const v = projectsFor('2026-11').find((x) => x.id === id)!;
  const total = r.delaySegs.reduce((n, g) => n + g.days, 0);
  const ours = r.delaySegs.filter((g) => g.kind === 'ours').reduce((n, g) => n + g.days, 0);
  const L = (day: number) => (day / TIMELINE_DAYS) * 100 + '%';
  const t = r.timeline;

  return (
    <ProjectFrame id={id} tab="report" title="顧客への報告">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={memo} onChange={(e) => setMemo(e.target.checked)} className="w-[18px] h-[18px] accent-[var(--accent)]" />
          社内メモを表示
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted">PDF・リンクには社内メモと社内の数字（粗利・コスト）は含まれません</span>
          <Btn onClick={() => d({ type: 'toast', message: 'PDFを出力しました（モック）' })}>PDFで出力</Btn>
          <Btn primary onClick={() => d({ type: 'toast', message: '共有リンクをコピーしました（モック）' })}>リンクで共有</Btn>
        </div>
      </div>

      <div className={`flex flex-col gap-4 ${memo ? 'wide:grid wide:grid-cols-[minmax(0,960px)_minmax(260px,340px)] wide:items-start' : ''}`}>
        <article className="paper rounded-[14px] px-7 py-6 flex flex-col gap-5 max-w-[960px] shadow-sm" aria-label="顧客向けの報告書">
          <div className="flex flex-col gap-1.5">
            <div className="text-xs text-muted">2026年11月　進捗のご報告｜株式会社サンプルシステムズ</div>
            <h2 className="m-0 text-xl font-bold">{r.title}</h2>
            <div className="text-sm">{r.summary}</div>
          </div>
          <div className="grid gap-2.5 grid-cols-[repeat(auto-fit,minmax(160px,1fr))]">
            {[[r.progressLabel, r.progress], [r.releaseLabel, r.release], ['ご確認をお願いしたいこと', r.asks.length + '件']].map(([l, val]) => (
              <div key={l} className="rounded-lg bg-[#F3F5F8] px-4 py-3 flex flex-col gap-1">
                <div className="text-xs text-[#5F6878]">{l}</div>
                <div className="text-xl font-bold">{val}</div>
              </div>
            ))}
          </div>
          <section className="flex flex-col gap-2">
            <h3 className="m-0 text-[15px] font-bold">スケジュール</h3>
            <div className="relative h-3.5 rounded bg-[#EEF1F5]">
              <div className="absolute inset-y-0 rounded border border-[#9AA3B2]" style={{ left: L(t.start), width: L(t.plannedEnd - t.start) }} />
              <div className="absolute inset-y-0 rounded-l bg-[#3D5BD9]" style={{ left: L(t.start), width: L(Math.min(TODAY, t.plannedEnd) - t.start) }} />
              {t.forecastEnd > t.plannedEnd && (
                <div className="absolute inset-y-0 rounded-r" style={{ left: L(t.plannedEnd), width: L(t.forecastEnd - t.plannedEnd), background: 'repeating-linear-gradient(45deg,#E9A23B 0 4px,#F7D9A8 4px 8px)' }} />
              )}
              <div className="absolute -inset-y-1 w-0.5 bg-[#3D5BD9]" style={{ left: L(TODAY) }} />
            </div>
            <div className="relative h-4 text-[11px] text-[#5F6878]">
              {TIMELINE_MONTHS.map((m) => <span key={m.label} className="absolute" style={{ left: L(m.day) }}>{m.label}</span>)}
            </div>
            <div className="text-xs text-[#5F6878]">濃い部分は経過、縦線は今日（11/30）。斜線の部分は計画からの延長分です。</div>
          </section>
          <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
            {[['今月できたこと', r.done], ['来月の予定', r.next]].map(([h, list]) => (
              <section key={h as string} className="flex flex-col gap-1.5">
                <h3 className="m-0 text-[15px] font-bold">{h as string}</h3>
                <ul className="m-0 pl-5 text-sm leading-7">{(list as string[]).map((x) => <li key={x}>{x}</li>)}</ul>
              </section>
            ))}
          </div>
          <section className="flex flex-col gap-2">
            <h3 className="m-0 text-[15px] font-bold">{total > 0 ? `遅れの理由（計${total}日）` : '遅れの状況'}</h3>
            {total > 0 ? (
              <>
                <div className="flex h-7 rounded overflow-hidden gap-[2px]">
                  {r.delaySegs.map((g) => (
                    <div key={g.label} className="flex items-center pl-2 text-xs font-bold whitespace-nowrap overflow-hidden" style={{ width: (g.days / total) * 100 + '%', background: g.color, color: '#14110C' }}>
                      {g.label} {g.days}日
                    </div>
                  ))}
                </div>
                <p className="m-0 text-sm leading-7">{r.explanation}</p>
              </>
            ) : <p className="m-0 text-sm">現在、計画からの遅れはありません。</p>}
          </section>
          {r.asks.length > 0 && (
            <section className="flex flex-col gap-2">
              <h3 className="m-0 text-[15px] font-bold">ご確認をお願いしたいこと</h3>
              <div className="overflow-x-auto">
                <table className="tbl">
                  <thead><tr><th>内容</th><th>ご質問した日</th><th>ご回答の希望日</th></tr></thead>
                  <tbody>{r.asks.map((a) => (
                    <tr key={a.what}><td className="whitespace-normal">{a.what}</td><td>{a.asked}</td><td className="font-bold text-[#C0352B]">{a.due}</td></tr>
                  ))}</tbody>
                </table>
              </div>
            </section>
          )}
        </article>

        {memo && (
          <aside aria-label="社内メモ" className="rounded-[14px] border border-dashed border-line4 bg-surface2 p-[18px] flex flex-col gap-3.5">
            <div className="flex flex-col gap-1">
              <div className="text-[15px] font-bold">社内メモ</div>
              <div className="text-xs text-muted">顧客には共有されません（PDF・リンクにも含まれません）</div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <ProjectChip name={p.name} color={p.color} />
              <StatusBadge s={v.status} />
            </div>
            <div className="grid grid-cols-2 gap-px rounded-lg overflow-hidden bg-line2">
              <div className="bg-surface px-3.5 py-3 flex flex-col gap-0.5">
                <div className="text-xs text-muted">見込み粗利</div>
                <div className={`text-xl font-bold ${v.forecastGrossProfit < v.planGrossProfit ? 'text-danger' : 'text-good'}`}>{yen(v.forecastGrossProfit)}</div>
                <div className="text-xs text-muted">計画 {yen(v.planGrossProfit)}</div>
              </div>
              <div className="bg-surface px-3.5 py-3 flex flex-col gap-0.5">
                <div className="text-xs text-muted">{v.overBudgetCost > 0 && v.delayDays === 0 ? '予算超過' : '遅れの内訳'}</div>
                <div className="text-xl font-bold">{v.overBudgetCost > 0 && v.delayDays === 0 ? '+' + yen(v.overBudgetCost) : v.delayDays > 0 ? `+${v.delayDays}日` : '±0日'}</div>
                <div className="text-xs text-muted">{total > 0 ? `当社 ${ours}日・お客様 ${total - ours}日` : '遅れなし'}</div>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="text-xs text-muted">報告を送る前に</div>
              <ul className="m-0 pl-[18px] text-[13px] leading-relaxed text-text2">{r.memoNotes.map((n) => <li key={n}>{n}</li>)}</ul>
            </div>
            {s.decided.some((m) => m.projectId === id) && <Badge tone="good">12月の打ち手は決定済み</Badge>}
            {id !== 'kaiin' && <Btn onClick={() => nav(`/run/projects/${id}/measures`)} className="self-start text-accent">打ち手を試算する</Btn>}
          </aside>
        )}
      </div>
    </ProjectFrame>
  );
}
