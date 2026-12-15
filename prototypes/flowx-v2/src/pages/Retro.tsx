import { useState } from 'react';
import { RetroHero } from '../components/ThemeHero';
import { Link } from 'react-router-dom';
import { Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from 'recharts';
import { Btn, Card, H2, Note, ProductChip } from '../components/ui';
import { PAST_PROJECTS, RETRO } from '../data/plan';
import { CAUSE_COLORS } from '../data/releases';
import { useApp } from '../state';

export default function Retro() {
  const { s, d } = useApp();
  const [text, setText] = useState('');
  const past = PAST_PROJECTS.find((p) => p.id === RETRO.pastId)!;
  const radar = RETRO.axes.map((axis, i) => ({ axis, before: RETRO.before[i], after: RETRO.after[i] }));
  const total = RETRO.causes.reduce((n, c) => n + c.days, 0);
  const others = PAST_PROJECTS.filter((p) => p.id !== past.id);

  return (
    <div className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <h1 className="fx-h1 m-0 text-2xl font-bold">プロジェクトの振り返り</h1>
        <div className="text-sm text-muted">終わったプロジェクトの計画と実績を比べ、着手前の見立てが合っていたかを確かめる。学びは次のプロジェクトの計画に戻す</div>
      </div>

      <RetroHero />

      <div className="flex flex-wrap items-center gap-3">
        <ProductChip id={past.productId} name={`${past.name.split(' ')[0]}`} />
        <span className="text-lg font-bold">{RETRO.name}</span>
        <span className="text-sm text-muted">{RETRO.completed}完了・{past.people}名</span>
      </div>

      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-2 wide:items-start">
        <Card className="flex flex-col gap-3">
          <H2>計画と実績</H2>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead><tr><th>項目</th><th>計画</th><th>実績</th><th>差</th></tr></thead>
              <tbody>{RETRO.rows.map((x) => (
                <tr key={x.item}><td className="font-bold">{x.item}</td><td>{x.plan}</td><td>{x.actual}</td><td className={`font-bold ${x.bad ? 'text-danger' : 'text-good'}`}>{x.diff}</td></tr>
              ))}</tbody>
            </table>
          </div>
          <div className="text-sm font-bold">遅れの内訳（+{total}営業日）</div>
          <div className="flex h-8 rounded-lg overflow-hidden gap-[2px]">
            {RETRO.causes.map((c) => <div key={c.label} className="flex items-center pl-2 text-xs font-bold whitespace-nowrap overflow-hidden" style={{ width: (c.days / total) * 100 + '%', background: CAUSE_COLORS[c.label], color: '#14110C' }}>{c.label} {c.days}日</div>)}
          </div>
        </Card>

        <Card className="flex flex-col gap-3">
          <H2>着手前の見立てとの照合</H2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radar} outerRadius="70%">
                <PolarGrid stroke="var(--line3)" />
                <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 5]} tickCount={6} tick={false} axisLine={false} />
                <Radar isAnimationActive={false} name="着手前の見立て" dataKey="before" stroke="#9AA3B2" fill="#9AA3B2" fillOpacity={0.15} />
                <Radar isAnimationActive={false} name="終わってみた実際" dataKey="after" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.3} />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="rounded-lg border border-wline px-3.5 py-2.5 text-[13px]">見立てが外れたのは <b>社内調整の多さ（3→5）</b> と <b>要件の曖昧さ（3→4）</b>。遅れの1位「仕様の社内確認待ち」と同じ原因</div>
        </Card>
      </div>

      <Card className="flex flex-col gap-3">
        <H2 right={<Link to="/plan/new" className="text-[13px] text-accent">新しいプロジェクトの計画で見る</Link>}>学び（次のプロジェクトに渡すこと）</H2>
        <ul className="m-0 pl-5 text-sm leading-7">{s.learnings.map((l) => <li key={l}>{l}</li>)}</ul>
        <div className="flex flex-wrap gap-2 items-end">
          <label className="flex-[1_1_360px] flex flex-col gap-1.5 text-xs text-muted">
            学びを追加する
            <textarea value={text} rows={2} onChange={(e) => setText(e.target.value)} placeholder="例：連携先のテスト環境を、開始前に用意してもらう"
              className="bg-surface2 border border-line3 rounded-lg p-2.5 text-sm text-text resize-y font-[inherit]" />
          </label>
          <Btn primary disabled={!text.trim()} onClick={() => { d({ type: 'learning', text: text.trim() }); setText(''); }}>保存する</Btn>
        </div>
        <Note>保存した学びは「新しいプロジェクトの計画」の「過去の学び」に出ます。このプロジェクトの実績は、次の見積もりの元データにもなります。</Note>
      </Card>

      <Card className="flex flex-col gap-3">
        <H2>これまでに終わったプロジェクト（見積もりの元データ）</H2>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead><tr><th>プロジェクト</th><th>ねらい</th><th>画面・連携</th><th>開発費</th><th>期間</th><th>遅れ</th><th>遅れの1位</th></tr></thead>
            <tbody>{[past, ...others].map((p) => (
              <tr key={p.id} className={p.id === past.id ? 'bg-sel' : ''}>
                <td className="font-bold">{p.name}</td><td>{p.type}</td><td>{p.screens}画面・{p.integrations}連携</td><td>{p.cost.toLocaleString()}万円</td><td>{p.months}か月</td><td>+{p.delay}日</td><td className="text-[13px]">{p.topCause}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <Note>仮値。6件のうち3件で「仕様の社内確認待ち」が遅れの1位。製品をまたいで起きている問題だと分かる。</Note>
      </Card>
    </div>
  );
}
