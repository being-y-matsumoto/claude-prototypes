import { useState } from 'react';
import { Badge, Card, Note, Page, TableWrap } from '../components/ui';
import { SKILLS } from '../data/plan';
import { useApp } from '../state';

export default function Talents() {
  const { s } = useApp();
  const [skill, setSkill] = useState('');
  const [dept, setDept] = useState('');
  const depts = [...new Set(s.talents.map((t) => t.dept))];
  const rows = s.talents.filter((t) => (!skill || t.topSkills.includes(skill as never)) && (!dept || t.dept === dept));
  const sel = 'bg-surface text-text border border-line3 rounded-lg px-3 min-h-10 text-sm';

  return (
    <Page title="タレント" sub="チーム編成の元データ。スキルはヒアリングシートの自己申告と、これまでの案件の実績から">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 text-sm text-muted">スキル
          <select value={skill} onChange={(e) => setSkill(e.target.value)} className={sel}>
            <option value="">すべて</option>{SKILLS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-muted">部署
          <select value={dept} onChange={(e) => setDept(e.target.value)} className={sel}>
            <option value="">すべて</option>{depts.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <span className="text-sm text-muted" aria-live="polite">{rows.length}名</span>
      </div>
      <Card pad="p-0" className="overflow-hidden">
        <TableWrap>
          <table className="tbl">
            <thead><tr><th>氏名</th><th>部署・役割</th><th>上位スキル</th><th>技術</th><th>稼働可能率</th><th>ヒアリング</th></tr></thead>
            <tbody>{rows.map((t) => (
              <tr key={t.id}>
                <td className="font-bold">{t.name}</td>
                <td>{t.dept}・{t.role}</td>
                <td><span className="flex flex-wrap gap-1">{t.topSkills.map((c) => <span key={c} className="rounded-md bg-surface2 border border-line3 px-2 py-0.5 text-xs">{c}</span>)}</span></td>
                <td className="text-[13px] text-text2">{t.techStack.join(', ')}</td>
                <td>
                  <div className="flex items-center gap-2 min-w-[140px]">
                    <div className="flex-1 h-2 rounded bg-track overflow-hidden"><div className={`h-full ${t.availabilityPct < 30 ? 'bg-danger' : t.availabilityPct < 60 ? 'bg-warn' : 'bg-good'}`} style={{ width: t.availabilityPct + '%' }} /></div>
                    <span className="text-[13px] w-10 text-right">{t.availabilityPct}%</span>
                  </div>
                </td>
                <td><Badge tone={t.hearingStatus === '回答済み' ? 'good' : t.hearingStatus === '未回答' ? 'warn' : 'muted'}>{t.hearingStatus}</Badge></td>
              </tr>
            ))}</tbody>
          </table>
        </TableWrap>
      </Card>
      <Note>タレントはすべて架空の人物（仮値）。稼働可能率は、チーム編成でメンバーに決めると下がります。</Note>
    </Page>
  );
}
