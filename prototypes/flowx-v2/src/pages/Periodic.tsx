import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Btn, Card, H2, JudgeBadge, MixBar, MixLegend, Note, Page, ProductChip, ProjectChip, TableWrap } from '../components/ui';
import { IMPROVEMENTS, INTENT_GAPS, PRODUCTS, EFFORT_MIX } from '../data/products';
import { PAST_MEASURES } from '../data/projects';
import { mixFor, projectById, yen } from '../lib/calc';
import { useApp } from '../state';

export default function Periodic() {
  const { s, d } = useApp();
  const nav = useNavigate();
  const [modal, setModal] = useState<string | null>(null);
  const mix = mixFor('2026-11');
  const pname = (id: string) => PRODUCTS.find((p) => p.id === id)!.name;
  const protectedSum = PAST_MEASURES.reduce((n, x) => n + (x.protectedGrossProfit ?? 0), 0);
  const route = (amount: number) => (amount >= s.threshold ? '社長に相談' : '部内で解決');

  return (
    <Page title="月次評価" sub="評価が、戦略を選び直す場になる。11月の実績と、11月に打った手の答え合わせ（11月末時点）">
      <Card className="flex flex-col gap-4">
        <H2 right={
          <label className="inline-flex items-center gap-2 text-[13px] text-muted">
            社長に相談する目安：月
            <input type="number" min={0} step={50} value={s.threshold}
              onChange={(e) => d({ type: 'threshold', value: Math.max(0, Number(e.target.value) || 0) })}
              className="w-20 bg-surface2 border border-line3 rounded-md px-2 py-1 text-text text-right" />
            万円以上
          </label>}>① つもりと実際（予定と実績の比較）</H2>
        <TableWrap>
          <table className="tbl">
            <thead><tr><th>製品</th><th>経営のつもり</th><th className="min-w-[220px]">実際の力の使われ方</th><th>判定</th><th>説明</th><th>月の金額</th><th>上げ先</th><th /></tr></thead>
            <tbody>
              {INTENT_GAPS.map((g) => {
                const m = mix.find((x) => x.id === g.productId)!;
                const r = route(g.amountPerMonth);
                return (
                  <tr key={g.productId}>
                    <td><ProductChip id={g.productId} name={pname(g.productId)} /></td>
                    <td className="font-bold">{PRODUCTS.find((p) => p.id === g.productId)!.strategy}</td>
                    <td>
                      <div className="flex flex-col gap-1">
                        <MixBar earn={m.earn} chased={m.chased} fix={m.fix} />
                        <span className="text-xs text-muted">稼ぐ {m.earn}%・追われる {m.chased}%・直す {m.fix}%</span>
                      </div>
                    </td>
                    <td><Badge>{g.verdict}</Badge></td>
                    <td className="whitespace-normal min-w-[200px] text-[13px] text-text2">{g.summary}</td>
                    <td className="font-bold">{g.amountPerMonth > 0 ? yen(g.amountPerMonth) : '—'}</td>
                    <td><Badge>{r}</Badge></td>
                    <td>{r === '社長に相談' && <Btn primary onClick={() => setModal(g.productId)}>社長に上げる</Btn>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableWrap>
        <div className="flex flex-wrap items-center justify-between gap-2"><MixLegend /><Note>ズレが小さければ部内で解決して来月の方針に反映し、大きければ社長に根拠付きで相談する。製品Cの金額と目安は仮値。</Note></div>
      </Card>

      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-2 wide:items-start">
        <Card className="flex flex-col gap-3">
          <H2>② 改善施策の答え合わせ</H2>
          {IMPROVEMENTS.map((i) => (
            <div key={i.id} className="rounded-xl border border-line2 p-4 flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2"><ProductChip id={i.productId} name={pname(i.productId)} /><span className="font-bold text-sm">{i.label}</span></span>
                {i.result && <JudgeBadge j={i.result} />}
              </div>
              <div className="text-[13px] text-text2">{i.outcome}</div>
              <div className="text-[13px] font-bold">{i.money}</div>
            </div>
          ))}
          <Note>判定は「稼ぐ時間」ではなく、出荷された成果とお金で。</Note>
        </Card>

        <Card className="flex flex-col gap-3">
          <H2 right={<span className="text-[13px]">守った粗利 <b>+{yen(protectedSum)}</b></span>}>案件の打ち手の結果（10月に決めた打ち手）</H2>
          <TableWrap>
            <table className="tbl">
              <thead><tr><th>打ち手</th><th>案件</th><th>判定</th><th>守った粗利</th><th>次の一手</th></tr></thead>
              <tbody>
                {PAST_MEASURES.map((m) => {
                  const p = projectById(m.projectId)!;
                  return (
                    <tr key={m.id}>
                      <td className="font-bold">{m.label}</td>
                      <td><ProjectChip name={p.name} color={p.color} /></td>
                      <td><JudgeBadge j={m.result!} /></td>
                      <td>{m.protectedGrossProfit ? '+' + yen(m.protectedGrossProfit) : yen(0)}</td>
                      <td className="whitespace-normal min-w-[180px] text-[13px] text-text2">{m.nextStep}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableWrap>
          <div className="text-sm font-bold mt-2">12月の打ち手（判定待ち）</div>
          {s.decided.length === 0 ? (
            <div className="text-[13px] text-muted">まだありません。「打ち手の試算」で決めると、ここに表示されます。</div>
          ) : (
            <ul className="list-none m-0 p-0 flex flex-col gap-2">
              {s.decided.map((m) => {
                const p = projectById(m.projectId)!;
                return (
                  <li key={m.id} className="flex flex-wrap items-center gap-3 rounded-lg bg-surface2 px-3.5 py-2.5">
                    <ProjectChip name={p.name} color={p.color} />
                    <span className="text-sm font-bold">{m.label}</span>
                    <span className="text-xs text-muted">見込み：遅れ {m.delayDays}日・粗利 {yen(m.grossProfit)}</span>
                    <JudgeBadge j="判定待ち" />
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <div className="flex justify-end">
        <Btn primary onClick={() => nav('/review/strategy')}>③ 選び直しへ進む</Btn>
      </div>

      {modal && (() => {
        const g = INTENT_GAPS.find((x) => x.productId === modal)!;
        const hist = EFFORT_MIX.filter((x) => x.productId === modal && x.month <= '2026-11')
          .map((h) => ({ label: Number(h.month.slice(5)) + '月', earn: h.earn, chased: h.chased, fix: h.fix }));
        if (modal === 'A') hist.push({ label: '最終週', earn: 45, chased: 35, fix: 20 });
        const prod = PRODUCTS.find((p) => p.id === modal)!;
        return (
          <div role="dialog" aria-modal="true" aria-label="社長への相談の要約" className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-4" onClick={() => setModal(null)}>
            <div className="bg-surface rounded-2xl p-6 w-full max-w-[640px] flex flex-col gap-4 border border-line3" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="m-0 text-lg font-bold">社長への相談：{prod.name}</h2>
                <Badge>{g.verdict}</Badge>
              </div>
              <div className="text-sm leading-7">
                経営のつもりは「<b>{prod.strategy}</b>」ですが、11月の月平均は{g.summary}でした。
                月<b>{yen(g.amountPerMonth)}</b>分の力（月の人件費 {yen(prod.monthlyCost)} のうち）が、新機能ではなく不具合対応に使われています。
                {modal === 'A' && <> 当番制を始めた最終週は稼ぐ比率が<b>45%</b>まで上がりました。ただし、不具合の多い3機能が残る限り、火消しは戻ります。</>}
              </div>
              <div className="flex flex-col gap-2">
                <div className="text-xs text-muted">根拠：稼ぐ／追われる／直す の推移</div>
                {hist.map((h) => (
                  <div key={h.label} className="grid grid-cols-[48px_minmax(0,1fr)_44px] gap-3 items-center text-[13px]">
                    <span className="text-muted">{h.label}</span>
                    <MixBar earn={h.earn} chased={h.chased} fix={h.fix} h={12} />
                    <span className="text-right font-bold">{h.earn}%</span>
                  </div>
                ))}
                {modal === 'A' && <div className="text-xs text-muted">最終週：当番制を始めた11月最終週の値</div>}
              </div>
              <div className="rounded-lg bg-surface2 p-3.5 text-[13px] leading-relaxed">
                判断がほしいこと：作り直し（投資160万円）を続けるか。続けない場合は、製品Aの「伸ばす」を見直す。部内で打てる手（当番制）はすでに打っています。
              </div>
              <div className="flex justify-end gap-2">
                <Btn onClick={() => setModal(null)}>閉じる</Btn>
                <Btn primary onClick={() => { setModal(null); d({ type: 'toast', message: '社長に要約を送りました（モック）' }); }}>この内容で送る</Btn>
              </div>
            </div>
          </div>
        );
      })()}
    </Page>
  );
}
