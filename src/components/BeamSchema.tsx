import type { BeamInput } from '../calc/beam';

const W = 640;
const H = 110;
const PAD = 30;

function xToPx(x: number, span: number) {
  return PAD + (x / span) * (W - 2 * PAD);
}

export function BeamSchema({ input }: { input: BeamInput }) {
  const { span, supportType, loads } = input;
  const beamY = 55;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="diagram-svg">
      {/* gerenda */}
      <line x1={PAD} y1={beamY} x2={W - PAD} y2={beamY} stroke="#334155" strokeWidth={6} strokeLinecap="round" />

      {/* támaszok */}
      {supportType === 'simple' ? (
        <>
          <Pin x={xToPx(0, span)} y={beamY} />
          <Roller x={xToPx(span, span)} y={beamY} />
        </>
      ) : (
        <Fixed x={xToPx(0, span)} y={beamY} />
      )}

      {/* terhek */}
      {loads.map((load, i) =>
        load.kind === 'point' ? (
          <PointArrow key={i} x={xToPx(load.position, span)} y={beamY} label={`${load.magnitude} kN`} />
        ) : (
          <UdlArrows
            key={i}
            xStart={xToPx(load.start, span)}
            xEnd={xToPx(load.end, span)}
            y={beamY}
            label={`${load.magnitude} kN/m`}
          />
        )
      )}

      {/* fesztáv felirat */}
      <text x={(xToPx(0, span) + xToPx(span, span)) / 2} y={H - 6} textAnchor="middle" className="diagram-label">
        L = {span} m
      </text>
    </svg>
  );
}

function Pin({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <polygon points={`${x},${y} ${x - 10},${y + 16} ${x + 10},${y + 16}`} fill="#64748b" />
      <line x1={x - 14} y1={y + 16} x2={x + 14} y2={y + 16} stroke="#64748b" strokeWidth={2} />
    </g>
  );
}

function Roller({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <polygon points={`${x},${y} ${x - 10},${y + 14} ${x + 10},${y + 14}`} fill="#64748b" />
      <circle cx={x - 6} cy={y + 18} r={3} fill="#64748b" />
      <circle cx={x + 6} cy={y + 18} r={3} fill="#64748b" />
      <line x1={x - 14} y1={y + 22} x2={x + 14} y2={y + 22} stroke="#64748b" strokeWidth={2} />
    </g>
  );
}

function Fixed({ x, y }: { x: number; y: number }) {
  const lines = [];
  for (let i = -20; i <= 20; i += 6) {
    lines.push(<line key={i} x1={x} y1={y + i} x2={x - 8} y2={y + i + 6} stroke="#64748b" strokeWidth={1.5} />);
  }
  return (
    <g>
      <line x1={x} y1={y - 24} x2={x} y2={y + 24} stroke="#64748b" strokeWidth={4} />
      {lines}
    </g>
  );
}

function PointArrow({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g>
      <line x1={x} y1={y - 28} x2={x} y2={y - 2} stroke="#dc2626" strokeWidth={2} markerEnd="url(#arrow)" />
      <text x={x} y={y - 32} textAnchor="middle" className="diagram-label" fill="#dc2626">
        {label}
      </text>
    </g>
  );
}

function UdlArrows({ xStart, xEnd, y, label }: { xStart: number; xEnd: number; y: number; label: string }) {
  const arrows = [];
  const count = Math.max(2, Math.round((xEnd - xStart) / 24));
  for (let i = 0; i <= count; i++) {
    const x = xStart + ((xEnd - xStart) * i) / count;
    arrows.push(
      <line key={i} x1={x} y1={y - 20} x2={x} y2={y - 2} stroke="#2563eb" strokeWidth={1.5} markerEnd="url(#arrowBlue)" />
    );
  }
  return (
    <g>
      <line x1={xStart} y1={y - 20} x2={xEnd} y2={y - 20} stroke="#2563eb" strokeWidth={1.5} />
      {arrows}
      <text x={(xStart + xEnd) / 2} y={y - 24} textAnchor="middle" className="diagram-label" fill="#2563eb">
        {label}
      </text>
    </g>
  );
}

export function DiagramDefs() {
  return (
    <defs>
      <marker id="arrow" markerWidth={8} markerHeight={8} refX={4} refY={4} orient="auto">
        <path d="M0,0 L8,4 L0,8 Z" fill="#dc2626" />
      </marker>
      <marker id="arrowBlue" markerWidth={8} markerHeight={8} refX={4} refY={4} orient="auto">
        <path d="M0,0 L8,4 L0,8 Z" fill="#2563eb" />
      </marker>
    </defs>
  );
}
