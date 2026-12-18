import type { DiagramPoint } from '../calc/beam';

const W = 640;
const H = 160;
const PAD_X = 30;
const PAD_Y = 20;

export function DiagramChart({
  points,
  field,
  color,
  unit,
}: {
  points: DiagramPoint[];
  field: 'v' | 'm';
  color: string;
  unit: string;
}) {
  const span = points[points.length - 1].x;
  const values = points.map((p) => p[field]);
  const maxAbs = Math.max(1e-6, ...values.map((v) => Math.abs(v)));

  const xToPx = (x: number) => PAD_X + (x / span) * (W - 2 * PAD_X);
  const yToPx = (v: number) => H / 2 - (v / maxAbs) * (H / 2 - PAD_Y);

  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xToPx(p.x)} ${yToPx(p[field])}`).join(' ');
  const fillPath = `${path} L ${xToPx(span)} ${H / 2} L ${xToPx(0)} ${H / 2} Z`;

  const extreme = points.reduce((m, p) => (Math.abs(p[field]) > Math.abs(m[field]) ? p : m), points[0]);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="diagram-svg">
      <line x1={PAD_X} y1={H / 2} x2={W - PAD_X} y2={H / 2} stroke="#cbd5e1" strokeWidth={1} />
      <path d={fillPath} fill={color} opacity={0.15} />
      <path d={path} fill="none" stroke={color} strokeWidth={2} />
      <circle cx={xToPx(extreme.x)} cy={yToPx(extreme[field])} r={3} fill={color} />
      <text
        x={xToPx(extreme.x)}
        y={yToPx(extreme[field]) + (extreme[field] >= 0 ? -8 : 16)}
        textAnchor={extreme.x < span * 0.08 ? 'start' : extreme.x > span * 0.92 ? 'end' : 'middle'}
        className="diagram-label"
        fill={color}
      >
        {extreme[field].toFixed(2)} {unit} (x={extreme.x.toFixed(2)} m)
      </text>
    </svg>
  );
}
