import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from 'recharts';
import { Badge, Btn, Card, H2, Note, Page, ProductChip, TableWrap } from '../components/ui';
import { RETROS, TALENTS } from '../data/plan';
import { PRODUCTS } from '../data/products';
import { useApp } from '../state';

export default function RetroPage() {
  const { id = 'zaiko' } = useParams();
  const { s, d } = useApp();
  const [text, setText] = useState('');
  const [pair, setPair] = useState(false);
  const r = RETROS.find((x) => x.projectId === id) ?? RETROS[0];
  const data = r.before.map((b, i) => ({ axis: b.axis, before: b.value, after: r.after[i].value }));

  return (
    <Page title="プロジェクト終了後の振り返り" sub={`${r.name}｜${r.client}　${r.completed}完了`}>
      <div className="flex items-center gap-2"><ProductChip id={r.productId} name={PRODUCTS.find((p) => p.id === r.productId)!.name} /><Badge tone="muted">完了</Badge></div>
      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-2 wide:items-start">
        <Card className="flex flex-col gap-3">
          <H2>計画と実績</H2>
          <TableWrap>
            <table className="tbl">
              <thead><tr><th>項目</th><th>計画</th><th>実績</th><th>差</th></tr></thead>
              <tbody>{r.rows.map((x) => (
                <tr key={x.item}><td className="font-bold">{x.item}</td><td>{x.plan}</td><td>{x.actual}</td><td className={x.bad ? 'text-danger font-bold' : 'text-good font-bold'}>{x.diff}</td></tr>
              ))}</tbody>
            </table>
          </TableWrap>
        </Card>
        <Card className="flex flex-col gap-3">
          <H2>着手前の見立てとの照合</H2>
          <div className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={data} outerRadius="72%">
                <PolarGrid stroke="var(--line3)" />
                <PolarAngleAxis dataKey="axis" />
                <PolarRadiusAxis domain={[0, 5]} tickCount={6} tick={false} axisLine={false} />
                <Radar isAnimationActive={false} name="着手前の見立て" dataKey="before" stroke="#9AA3B2" fill="#9AA3B2" fillOpacity={0.15} />
                <Radar isAnimationActive={false} name="終了時の実際" dataKey="after" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.3} />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-[13px] text-text2">顧客関与度（3→5）と要件の曖昧さ（3→4）を低く見積もっていた</div>
        </Card>
      </div>

      <Card className="flex flex-col gap-3">
        <H2>学び（次の計画に活かすこと）</H2>
        <ul className="m-0 pl-5 text-sm leading-7">{s.learnings.map((l) => <li key={l}>{l}</li>)}</ul>
        <div className="flex flex-wrap gap-2 items-start">
          <label className="flex-[1_1_360px] flex flex-col gap-1.5 text-xs text-muted">
            学びを追加する
            <textarea value={text} rows={2} onChange={(e) => setText(e.target.value)} placeholder="例：レビューの担当を最初から2名にしておく"
              className="bg-surface2 border border-line3 rounded-lg p-2.5 text-sm text-text resize-y font-[inherit]" />
          </label>
          <Btn primary disabled={!text.trim()} onClick={() => { d({ type: 'learning', text: text.trim() }); setText(''); }} className="mt-5">保存する</Btn>
        </div>
        <Note>保存した学びは、似ている過去案件として着手前の「案件詳細」に表示されます。</Note>
      </Card>

      <Card className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <H2>成果の高かった組み合わせ</H2>
          <label className="inline-flex items-center gap-2 text-[13px] text-muted cursor-pointer">
            <input type="checkbox" checked={pair} onChange={(e) => setPair(e.target.checked)} className="w-4 h-4 accent-[var(--accent)]" />
            検討中の機能を表示
          </label>
        </div>
        {pair ? (
          <div className="flex flex-col gap-2 text-sm">
            <Badge tone="warn">検討中</Badge>
            <div>{TALENTS.find((t) => t.id === 't-tanaka')!.name}（{TALENTS.find((t) => t.id === 't-tanaka')!.type}）× {TALENTS.find((t) => t.id === 't-suzuki')!.name}（{TALENTS.find((t) => t.id === 't-suzuki')!.type}）：回答待ちを顧客と早く詰められた。次のチーム編成で相性の印として使う</div>
          </div>
        ) : <div className="text-[13px] text-muted">相性（タイプ）は検討中の機能です。表示するには上のチェックを入れてください。</div>}
      </Card>
    </Page>
  );
}
