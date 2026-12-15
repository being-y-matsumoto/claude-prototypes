import { Badge, Btn, Card, H2, Note, Page } from '../components/ui';
import { useApp } from '../state';

export default function Hearing() {
  const { s, d } = useApp();
  const total = s.talents.length;
  const answered = s.talents.filter((t) => t.hearingStatus === '回答済み').length;
  const notYet = s.talents.filter((t) => t.hearingStatus !== '回答済み');
  const before = s.talents.filter((t) => t.hearingStatus === '配布前').length;

  return (
    <Page title="ヒアリングシート" sub="タレントのスキルと経験を、自己申告で集める"
      actions={<Btn primary disabled={before === 0} onClick={() => d({ type: 'distribute' })}>配布する{before > 0 ? `（${before}名）` : ''}</Btn>}>
      <Card className="flex flex-col gap-3">
        <div className="flex items-baseline gap-3">
          <span className="text-[32px] font-bold">{answered}<span className="text-base text-muted font-medium"> / {total}名</span></span>
          <span className="text-sm text-muted">回答率 {Math.round((answered / total) * 100)}%</span>
        </div>
        <div className="h-2.5 rounded bg-track overflow-hidden"><div className="h-full bg-good" style={{ width: (answered / total) * 100 + '%' }} /></div>
      </Card>
      <Card className="flex flex-col gap-3">
        <H2>まだ回答していない人</H2>
        <ul className="list-none m-0 p-0 flex flex-col">
          {notYet.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 py-3 border-b border-line2 last:border-b-0">
              <span className="flex flex-col"><span className="font-bold text-sm">{t.name}</span><span className="text-xs text-muted">{t.dept}・{t.role}</span></span>
              <Badge tone={t.hearingStatus === '未回答' ? 'warn' : 'muted'}>{t.hearingStatus}</Badge>
            </li>
          ))}
          {notYet.length === 0 && <li className="text-sm text-muted">全員が回答済みです</li>}
        </ul>
      </Card>
      <Note>設問の内容は未定（モック）。「配布する」を押すと、配布前の人が「未回答」になります。</Note>
    </Page>
  );
}
