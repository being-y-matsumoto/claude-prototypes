import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, H2, Note, Page, ProductChip, Segmented } from '../components/ui';
import { IMPROVEMENTS, PRODUCTS, STAGE_WAITS } from '../data/products';
import { mixFor, monthLabel, yen } from '../lib/calc';
import { useApp } from '../state';
import type { ProductId } from '../types';

export default function Products() {
  const { s } = useApp();
  const mix = mixFor(s.month);
  const [pid, setPid] = useState<ProductId>('C');
  const waits = STAGE_WAITS.filter((w) => w.productId === pid);
  const max = Math.max(...waits.map((w) => w.avgWaitDays));
  const bottleneck = waits.find((w) => w.avgWaitDays === max)!;
  const worst = [...mix].sort((a, b) => b.chased + b.fix - (a.chased + a.fix))[0];
  const waitPid = (['A', 'B', 'C'] as ProductId[]).map((id) => {
    const ws = STAGE_WAITS.filter((w) => w.productId === id);
    const m = Math.max(...ws.map((w) => w.avgWaitDays));
    return { id, m, stage: ws.find((w) => w.avgWaitDays === m)!.stage };
  }).sort((a, b) => b.m - a.m)[0];
  const pname = (id: string) => PRODUCTS.find((p) => p.id === id)!.name;

  return (
    <Page title="製品別の力の使われ方" sub={`${monthLabel(s.month)}。進行中の全プロジェクトを製品ごとに見える化し、ボトルネックを見つけて改善を提案します`}>
      <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(300px,1fr))]">
        <Card pad="px-5 py-4" className="border border-dline">
          <div className="text-[15px] font-bold">{worst.name}は時間の{worst.chased + worst.fix >= 50 ? '半分以上' : '多く'}が不具合対応</div>
          <div className="text-[13px] text-muted mt-1">追われる {worst.chased}%＋直す {worst.fix}%。月{yen(worst.fireCost)}分の力が火消しに使われている</div>
        </Card>
        <Card pad="px-5 py-4" className="border border-wline">
          <div className="text-[15px] font-bold">{pname(waitPid.id)}は{waitPid.stage}待ちが多く発生</div>
          <div className="text-[13px] text-muted mt-1">{waitPid.stage}の平均待ち {waitPid.m.toFixed(1)}日。工程の中で最も長い</div>
        </Card>
      </div>

      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-2 wide:items-start">
        <Card className="flex flex-col gap-3">
          <H2>開発活動の可視化（稼ぐ・追われる・直す）</H2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mix.map((m) => ({ name: m.name, 稼ぐ: m.earn, 追われる: m.chased, 直す: m.fix }))} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="var(--line2)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--line3)" tickLine={false} />
                <YAxis stroke="var(--line3)" tickLine={false} unit="%" width={44} domain={[0, 100]} />
                <Tooltip formatter={(v: number) => v + '%'} cursor={{ fill: 'var(--surface2)' }} />
                <Legend />
                <Bar isAnimationActive={false} dataKey="稼ぐ" stackId="a" fill="var(--earn)" maxBarSize={72}><LabelList dataKey="稼ぐ" position="center" formatter={(v: number) => v + '%'} fill="var(--on-accent)" fontSize={12} /></Bar>
                <Bar isAnimationActive={false} dataKey="追われる" stackId="a" fill="var(--chased)" maxBarSize={72}><LabelList dataKey="追われる" position="center" formatter={(v: number) => v + '%'} fill="#1A1206" fontSize={12} /></Bar>
                <Bar isAnimationActive={false} dataKey="直す" stackId="a" fill="var(--fix)" maxBarSize={72}><LabelList dataKey="直す" position="center" formatter={(v: number) => v + '%'} fill="#1A0A0D" fontSize={12} /></Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {mix.map((m) => (
              <div key={m.id} className="flex flex-col gap-0.5 text-xs text-muted">
                <span>{m.name}（{m.people}名・月{yen(m.monthlyCost)}）</span>
                <span className="text-[13px] text-text2">火消し 月{yen(m.fireCost)}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="flex flex-col gap-3">
          <H2 right={<Segmented label="製品" value={pid} options={['A', 'B', 'C']} onChange={(v) => setPid(v as ProductId)} />}>ボトルネック分析（工程別の平均待ち日数）</H2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={waits} margin={{ top: 20, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="var(--line2)" vertical={false} />
                <XAxis dataKey="stage" stroke="var(--line3)" tickLine={false} />
                <YAxis stroke="var(--line3)" tickLine={false} unit="日" width={44} />
                <Tooltip formatter={(v: number) => v.toFixed(1) + '日'} cursor={{ fill: 'var(--surface2)' }} />
                <Bar isAnimationActive={false} dataKey="avgWaitDays" name="平均待ち日数" maxBarSize={56} radius={[4, 4, 0, 0]}>
                  {waits.map((w) => <Cell key={w.stage} fill={w === bottleneck ? 'var(--danger)' : 'var(--line4)'} />)}
                  <LabelList dataKey="avgWaitDays" position="top" formatter={(v: number) => v.toFixed(1) + '日'} fill="var(--text2)" fontSize={12} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-[13px] text-text2">
            ボトルネック：<b className="text-danger">{pname(pid)}の{bottleneck.stage}（{bottleneck.avgWaitDays.toFixed(1)}日）</b>
          </div>
        </Card>
      </div>

      <H2>改善施策の立案（経営が選べる打ち手）</H2>
      <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(280px,1fr))]">
        {IMPROVEMENTS.map((i) => (
          <Card key={i.id} pad="p-[18px]" className="flex flex-col gap-2 border border-line2">
            <ProductChip id={i.productId} name={pname(i.productId)} />
            <div className="text-[15px] font-bold">{i.label}</div>
            <div className="text-[13px] text-text2">{i.aim}</div>
            <div className="text-xs text-muted">11月に開始。月次評価で答え合わせ</div>
          </Card>
        ))}
      </div>
      <Note>翌週に効果を確かめ、評価・還元へ。待ち日数の製品A・Bと、月の人件費の製品B・Cは仮値。月の金額＝製品の月の人件費×（追われる＋直す）。</Note>
    </Page>
  );
}
