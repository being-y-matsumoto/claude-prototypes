import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Btn, Card, H2, JudgeBadge, MixBar, MixLegend, Note, ProductChip } from '../components/ui';
import { Ev } from '../components/Evidence';
import { EFFORT_MIX, IMPROVEMENTS, INTENT_GAPS, PAST_MEASURES, PRODUCTS } from '../data/products';
import { md, mixFor, productById, releaseById, rippleFor, yen } from '../lib/calc';
import { useApp } from '../state';

export default function Review() {
  const { s, d } = useApp();
  const nav = useNavigate();
  const [modal, setModal] = useState<string | null>(null);
  const mix = mixFor('2026-11');
  const route = (amount: number) => (amount >= s.threshold ? '社長に相談' : '部内で解決');
  const saved = PAST_MEASURES.reduce((n, x) => n + x.saved, 0);

  return (
    <div className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <h1 className="m-0 text-2xl font-bold">月次評価</h1>
        <div className="text-sm text-muted">評価が、戦略を選び直す場になる。11月の実績と、打った手の答え合わせ（11月末時点）</div>
      </div>

      <Card className="flex flex-col gap-2 border border-line3">
        <H2>判定の基準</H2>
        <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(240px,1fr))] text-[13px] text-text2">
          <div><b className="text-text">つもりと実際</b>：選んだ戦略（伸ばす・守る）と、実際の力の使われ方を比べる。「伸ばす」なのに火消しが7割を超えたら「ズレ」、待ちが基準（2日）を超えたら「詰まり」</div>
          <div><b className="text-text">答え合わせ</b>：「稼ぐ時間」ではなく、出荷したもの（リリースの本数）とお金で判定する。結果がまだなら「継続」</div>
          <div><b className="text-text">上げ先</b>：ズレの金額が月
            <input type="number" min={0} step={50} value={s.threshold} aria-label="社長に相談する目安（万円）"
              onChange={(e) => d({ type: 'threshold', value: Math.max(0, Number(e.target.value) || 0) })}
              className="mx-1 w-16 bg-surface2 border border-line3 rounded-md px-1.5 py-0.5 text-text text-right" />
            万円以上なら社長に相談、未満なら部内で解決して来月の方針に反映（目安は仮値）</div>
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <H2>① つもりと実際</H2>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead><tr><th>製品</th><th>つもり</th><th className="min-w-[220px]">実際の力の使われ方</th><th>判定</th><th>説明</th><th>月の金額</th><th>上げ先</th><th /></tr></thead>
            <tbody>
              {INTENT_GAPS.map((g) => {
                const m = mix.find((x) => x.id === g.productId)!;
                const r = route(g.amountPerMonth);
                return (
                  <tr key={g.productId}>
                    <td><ProductChip id={g.productId} name={productById(g.productId).name} /></td>
                    <td className="font-bold">{productById(g.productId).strategy}</td>
                    <td><div className="flex flex-col gap-1"><MixBar earn={m.earn} chased={m.chased} fix={m.fix} /><span className="text-xs text-muted">稼ぐ {m.earn}%・追われる {m.chased}%・直す {m.fix}%</span></div></td>
                    <td><Badge>{g.verdict}</Badge></td>
                    <td className="whitespace-normal min-w-[200px] text-[13px] text-text2">{g.summary}</td>
                    <td>{g.amountPerMonth > 0 ? <Ev k={`gap:${g.productId}`} className="font-bold">{yen(g.amountPerMonth)}</Ev> : '—'}</td>
                    <td><Badge>{r}</Badge></td>
                    <td>{r === '社長に相談' && <Btn primary onClick={() => setModal(g.productId)}>社長に上げる</Btn>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <MixLegend />
      </Card>

      <div className="flex flex-col gap-4 wide:grid wide:grid-cols-2 wide:items-start">
        <Card className="flex flex-col gap-3">
          <H2>② 改善施策の答え合わせ</H2>
          {IMPROVEMENTS.map((i) => (
            <div key={i.id} className="rounded-xl border border-line2 p-4 flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2"><ProductChip id={i.productId} name={productById(i.productId).name} /><span className="font-bold text-sm">{i.label}</span></span>
                <JudgeBadge j={i.result} />
              </div>
              <div className="text-xs text-muted">ねらい：{i.aim}</div>
              <div className="text-[13px] text-text2">{i.outcome}</div>
              <div className="text-[13px] font-bold">{i.money}</div>
            </div>
          ))}
        </Card>

        <Card className="flex flex-col gap-3">
          <H2 right={<span className="text-[13px]">防いだ金額 <b>+{yen(saved)}</b></span>}>③ リリースの打ち手の結果（10月に決めた打ち手）</H2>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead><tr><th>打ち手</th><th>対象</th><th>判定</th><th>防いだ金額</th><th>次の一手</th></tr></thead>
              <tbody>{PAST_MEASURES.map((m) => (
                <tr key={m.id}>
                  <td className="font-bold">{m.label}</td>
                  <td className="text-[13px]">{m.target}</td>
                  <td><JudgeBadge j={m.result} /></td>
                  <td>{m.saved ? '+' + yen(m.saved) : yen(0)}</td>
                  <td className="whitespace-normal min-w-[180px] text-[13px] text-text2">{m.nextStep}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <div className="text-sm font-bold mt-2">12月の打ち手（判定待ち）</div>
          {s.decided.length === 0 ? <div className="text-[13px] text-muted">まだありません。「打ち手の試算」で決めると、ここに表示されます。</div> : (
            <ul className="list-none m-0 p-0 flex flex-col gap-2">
              {s.decided.map((m) => {
                const r = releaseById(m.releaseId);
                return (
                  <li key={m.id} className="flex flex-wrap items-center gap-3 rounded-lg bg-surface2 px-3.5 py-2.5">
                    <ProductChip id={r.productId} name={productById(r.productId).name} />
                    <span className="text-sm font-bold">{m.label}</span>
                    <span className="text-xs text-muted">見込み：リリース {md(m.releaseDate)}・影響 {yen(m.extraDev + m.revenueShift)}</span>
                    <JudgeBadge j="判定待ち" />
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <div className="flex justify-end"><Btn primary onClick={() => nav('/plan')}>選び直しへ進む</Btn></div>

      {modal && (() => {
        const g = INTENT_GAPS.find((x) => x.productId === modal)!;
        const prod = PRODUCTS.find((p) => p.id === modal)!;
        const rp = rippleFor(modal, '2026-11');
        const hist = EFFORT_MIX.filter((x) => x.productId === modal && x.month <= '2026-11').map((h) => ({ label: Number(h.month.slice(5)) + '月', earn: h.earn, chased: h.chased, fix: h.fix }));
        if (modal === 'A') hist.push({ label: '最終週', earn: 45, chased: 35, fix: 20 });
        return (
          <div role="dialog" aria-modal="true" aria-label="社長への相談の要約" className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-4" onClick={() => setModal(null)}>
            <div className="bg-surface rounded-2xl p-6 w-full max-w-[660px] max-h-[90vh] overflow-y-auto flex flex-col gap-4 border border-line3" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="m-0 text-lg font-bold">社長への相談：{prod.name}（{prod.desc.replace(/（.*）/, '')}）</h2>
                <Badge>{g.verdict}</Badge>
              </div>
              <div className="text-sm leading-7">
                経営のつもりは「<b>{prod.strategy}</b>」ですが、11月の月平均は{g.summary}でした。
                月<b>{yen(g.amountPerMonth)}</b>分の力が新機能ではなく不具合対応に使われ、サポート・営業にも月<b>{yen(rp.total)}</b>が波及しています（11月は解約 {rp.churn}）。
                当番制を始めた最終週は稼ぐ比率が<b>45%</b>まで上がりました。ただし、不具合の多い3機能が残る限り、火消しは戻ります。
              </div>
              <div className="flex flex-col gap-2">
                <div className="text-xs text-muted">根拠：稼ぐ／追われる／直す の推移</div>
                {hist.map((h) => (
                  <div key={h.label} className="grid grid-cols-[48px_minmax(0,1fr)_44px] gap-3 items-center text-[13px]">
                    <span className="text-muted">{h.label}</span><MixBar earn={h.earn} chased={h.chased} fix={h.fix} h={12} /><span className="text-right font-bold">{h.earn}%</span>
                  </div>
                ))}
                <div className="text-xs text-muted">最終週：当番制を始めた11月最終週の値</div>
              </div>
              <div className="rounded-lg bg-surface2 p-3.5 text-[13px] leading-relaxed">
                判断がほしいこと：不具合の多い3機能の作り直し（投資160万円）を続けるか。続けない場合は、製品Aの「伸ばす」を見直す。部内で打てる手（当番制）はすでに打っています。
              </div>
              <div className="flex justify-end gap-2">
                <Btn onClick={() => setModal(null)}>閉じる</Btn>
                <Btn primary onClick={() => { setModal(null); d({ type: 'toast', message: '社長に要約を送りました（モック）' }); }}>この内容で送る</Btn>
              </div>
            </div>
          </div>
        );
      })()}
      <Note>改善施策・つもりと実際は発表資料の数字。リリースの打ち手の結果と製品Cの金額は仮値。</Note>
    </div>
  );
}
