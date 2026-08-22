export function BarChart({
  items,
  label,
}: {
  items: { label: string; value: number }[];
  label: string;
}) {
  const max = Math.max(100, ...items.map((i) => i.value), 1);
  return (
    <figure className="space-y-3">
      <figcaption className="text-sm text-muted">{label}</figcaption>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.label} className="grid grid-cols-[8rem_1fr_3rem] gap-3 items-center">
            <span className="text-sm truncate">{item.label}</span>
            <span className="h-2 rounded-full bg-surface-2 overflow-hidden">
              <span
                className="block h-full bg-accent rounded-full"
                style={{ width: `${(item.value / max) * 100}%` }}
              />
            </span>
            <span className="text-sm tabular text-right">{Math.round(item.value)}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function Sparkline({ values, label }: { values: number[]; label: string }) {
  const w = 320;
  const h = 96;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const span = Math.max(max - min, 1);
  const pts = values
    .map((v, i) => {
      const x = values.length === 1 ? w / 2 : (i / (values.length - 1)) * w;
      const y = h - ((v - min) / span) * (h - 8) - 4;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <figure>
      <figcaption className="text-sm text-muted mb-2">{label}</figcaption>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-24" role="img" aria-label={label}>
        <polyline fill="none" stroke="var(--primary)" strokeWidth="2.5" points={pts} />
      </svg>
    </figure>
  );
}
