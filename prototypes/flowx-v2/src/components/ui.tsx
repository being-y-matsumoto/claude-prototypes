import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Judgement, Status } from '../types';

export function Page({ title, sub, actions, children }: { title: string; sub?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-[22px]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="fx-h1 m-0 text-2xl font-bold">{title}</h1>
          {sub && <div className="text-sm text-muted">{sub}</div>}
        </div>
        {actions}
      </div>
      {children}
    </div>
  );
}

export function Card({ children, className = '', pad = 'p-5' }: { children: ReactNode; className?: string; pad?: string }) {
  return <div className={`fx-card bg-surface rounded-[14px] ${pad} ${className}`}>{children}</div>;
}

export function H2({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-3">
      <h2 className="fx-h2 m-0 text-base font-bold">{children}</h2>
      {right}
    </div>
  );
}

export function ProjectChip({ name, color, sub }: { name: string; color: string; sub?: string }) {
  return (
    <span className="inline-flex flex-col gap-0.5">
      <span
        className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[13px] font-bold w-fit whitespace-nowrap"
        style={{ color: `color-mix(in srgb, ${color} var(--chipmix), var(--chipbase))`, background: `color-mix(in srgb, ${color} 14%, transparent)`, border: `1px solid color-mix(in srgb, ${color} 45%, transparent)` }}
      >
        <span className="inline-block w-2 h-2 rounded-[2px]" style={{ background: color }} />
        {name}
      </span>
      {sub && <span className="text-xs text-muted">{sub}</span>}
    </span>
  );
}

export function ProductChip({ id, name }: { id: string; name: string }) {
  const color = id === 'A' ? '#F2A541' : id === 'B' ? '#9AE66E' : '#B794F6';
  return <ProjectChip name={name} color={color} />;
}

const toneOf = (v: string): 'good' | 'warn' | 'danger' | 'muted' => {
  if (['順調', '効いた', '一致', '確定', '部内で解決', '回答済み', '伸ばす'].includes(v)) return 'good';
  if (['注意', '一部効いた', '詰まり', '継続', '編成中', '未回答', '守る'].includes(v)) return 'warn';
  if (['要判断', '効かず', 'ズレ', '社長に相談', '終わらせる'].includes(v)) return 'danger';
  return 'muted';
};

export function Badge({ children, tone }: { children: string; tone?: 'good' | 'warn' | 'danger' | 'muted' }) {
  const t = tone ?? toneOf(children);
  const cls = {
    good: 'text-good border-gline',
    warn: 'text-warn border-wline',
    danger: 'text-danger border-dline',
    muted: 'text-muted border-line3',
  }[t];
  return <span className={`fx-badge inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${cls}`}>{children}</span>;
}

export const StatusBadge = ({ s }: { s: Status }) => <Badge>{s}</Badge>;
export const JudgeBadge = ({ j }: { j: Judgement | '判定待ち' }) => <Badge tone={j === '判定待ち' ? 'muted' : undefined}>{j}</Badge>;

export function Kpi({ label, value, unit, sub, sub2, tone }: { label: string; value: string; unit?: string; sub?: ReactNode; sub2?: ReactNode; tone?: 'danger' | 'good' }) {
  return (
    <div className="flex flex-col gap-1.5 p-5 min-w-0">
      <div className="text-[13px] text-muted">{label}</div>
      <div className="text-[32px] font-bold leading-tight">
        {value}
        {unit && <span className="text-base text-muted font-medium"> {unit}</span>}
      </div>
      {sub && <div className={`text-[13px] ${tone === 'danger' ? 'text-danger' : tone === 'good' ? 'text-good' : 'text-text2'}`}>{sub}</div>}
      {sub2 && <div className="text-xs text-muted">{sub2}</div>}
    </div>
  );
}

export function MoreLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="text-[13px] text-accent no-underline whitespace-nowrap hover:underline">
      {children}
    </Link>
  );
}

export function Btn({ children, onClick, disabled, primary, className = '' }: { children: ReactNode; onClick?: () => void; disabled?: boolean; primary?: boolean; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`fx-btn min-h-10 px-4 rounded-lg text-sm font-bold border transition-opacity disabled:opacity-40 ${
        primary ? 'fx-primary bg-accent text-on-accent border-accent' : 'bg-surface text-text border-line3'
      } ${className}`}
    >
      {children}
    </button>
  );
}

/** 稼ぐ/追われる/直す の積み上げバー */
export function MixBar({ earn, chased, fix, h = 14 }: { earn: number; chased: number; fix: number; h?: number }) {
  return (
    <div className="flex w-full overflow-hidden rounded gap-[2px] bg-track" style={{ height: h }}>
      <div style={{ width: earn + '%', background: 'var(--earn)' }} title={'稼ぐ ' + earn + '%'} />
      <div style={{ width: chased + '%', background: 'var(--chased)' }} title={'追われる ' + chased + '%'} />
      <div style={{ width: fix + '%', background: 'var(--fix)' }} title={'直す ' + fix + '%'} />
    </div>
  );
}

export function MixLegend() {
  const item = (c: string, l: string) => (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-block w-2.5 h-2.5 rounded-[2px]" style={{ background: c }} />
      {l}
    </span>
  );
  return (
    <span className="inline-flex flex-wrap gap-3 text-xs text-muted">
      {item('var(--earn)', '稼ぐ')}
      {item('var(--chased)', '追われる')}
      {item('var(--fix)', '直す')}
    </span>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label, hints }: { value: T; options: T[]; onChange: (v: T) => void; label: string; hints?: Record<string, string> }) {
  return (
    <div role="radiogroup" aria-label={label} className={`fx-seg grid gap-1 rounded-xl border border-line3 p-1 bg-surface2 ${hints ? 'w-full' : 'w-fit'}`} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => {
        const on = value === o;
        return (
          <button key={o} type="button" role="radio" aria-checked={on} onClick={() => onChange(o)}
            className={`rounded-lg border-0 px-3 py-2 flex flex-col items-center gap-0.5 ${on ? 'bg-accent text-on-accent shadow-sm' : 'bg-transparent text-text2 hover:bg-surface'}`}>
            <span className="text-sm font-bold">{o}</span>
            {hints && <span className={`text-[11px] leading-snug text-center ${on ? 'opacity-90' : 'text-muted'}`}>{hints[o]}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <div className="text-xs text-muted leading-relaxed">{children}</div>;
}

export function TableWrap({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto">{children}</div>;
}
