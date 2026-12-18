// Statikai számítási mag: egyszerű tartó és konzol (befogott tartó) reakcióerő,
// nyíróerő (V) és hajlítónyomaték (M) számítása.
// Előjel-konvenció: lefelé mutató teher pozitív (F, q > 0 = lefelé).

export type SupportType = 'simple' | 'cantilever';

export interface PointLoad {
  kind: 'point';
  position: number; // m, a bal végtől (konzolnál a befogástól) mérve
  magnitude: number; // kN, lefelé pozitív
}

export interface UdlLoad {
  kind: 'udl';
  start: number; // m
  end: number; // m
  magnitude: number; // kN/m, lefelé pozitív
}

export type Load = PointLoad | UdlLoad;

export interface BeamInput {
  span: number; // m
  supportType: SupportType;
  loads: Load[];
}

export interface Reactions {
  RA: number; // kN, felfelé pozitív (egyszerű tartó: bal támasz; konzol: befogás)
  RB?: number; // kN, egyszerű tartó jobb támasza
  M0?: number; // kNm, konzol befogási nyomatéka (a teher okozta nyomatékkal egyenlő nagyságú ellennyomaték)
}

function udlOverlapLength(load: UdlLoad, from: number, to: number): number {
  const s = Math.max(load.start, from);
  const e = Math.min(load.end, to);
  return Math.max(0, e - s);
}

export function computeReactions(input: BeamInput): Reactions {
  const { span, supportType, loads } = input;

  if (supportType === 'simple') {
    let totalForce = 0;
    let momentAboutA = 0; // nyomaték az A (bal) támasz körül
    for (const load of loads) {
      if (load.kind === 'point') {
        totalForce += load.magnitude;
        momentAboutA += load.magnitude * load.position;
      } else {
        const len = load.end - load.start;
        const resultant = load.magnitude * len;
        const centroid = (load.start + load.end) / 2;
        totalForce += resultant;
        momentAboutA += resultant * centroid;
      }
    }
    const RB = momentAboutA / span;
    const RA = totalForce - RB;
    return { RA, RB };
  }

  // cantilever: befogás x = 0-nál
  let total = 0;
  let momentAtFixed = 0;
  for (const load of loads) {
    if (load.kind === 'point') {
      total += load.magnitude;
      momentAtFixed += load.magnitude * load.position;
    } else {
      const len = load.end - load.start;
      const resultant = load.magnitude * len;
      const centroid = (load.start + load.end) / 2;
      total += resultant;
      momentAtFixed += resultant * centroid;
    }
  }
  return { RA: total, M0: momentAtFixed };
}

export function shearAt(x: number, input: BeamInput, reactions: Reactions): number {
  const { supportType, loads } = input;

  if (supportType === 'simple') {
    let V = reactions.RA;
    for (const load of loads) {
      if (load.kind === 'point') {
        if (load.position < x) V -= load.magnitude;
      } else {
        V -= load.magnitude * udlOverlapLength(load, -Infinity, x);
      }
    }
    return V;
  }

  // cantilever: a metszéstől jobbra eső terhekből (szabad vég felől) számolva
  let V = 0;
  for (const load of loads) {
    if (load.kind === 'point') {
      if (load.position >= x) V -= load.magnitude;
    } else {
      V -= load.magnitude * udlOverlapLength(load, x, Infinity);
    }
  }
  return V;
}

export function momentAt(x: number, input: BeamInput, reactions: Reactions): number {
  const { supportType, loads } = input;

  if (supportType === 'simple') {
    let M = reactions.RA * x;
    for (const load of loads) {
      if (load.kind === 'point') {
        if (load.position < x) M -= load.magnitude * (x - load.position);
      } else {
        const s = Math.max(load.start, -Infinity);
        const e = Math.min(load.end, x);
        const len = Math.max(0, e - s);
        if (len > 0) {
          const centroid = (s + e) / 2;
          M -= load.magnitude * len * (x - centroid);
        }
      }
    }
    return M;
  }

  // cantilever: a szabad vég felőli terhekből, hajlítónyomaték negatív (hajlított szál felül húzott - konzol jellegű)
  let M = 0;
  for (const load of loads) {
    if (load.kind === 'point') {
      if (load.position >= x) M -= load.magnitude * (load.position - x);
    } else {
      const s = Math.max(load.start, x);
      const e = load.end;
      const len = Math.max(0, e - s);
      if (len > 0) {
        const centroid = (s + e) / 2;
        M -= load.magnitude * len * (centroid - x);
      }
    }
  }
  return M;
}

export interface DiagramPoint {
  x: number;
  v: number;
  m: number;
}

export function computeDiagram(input: BeamInput, samples = 200): DiagramPoint[] {
  const reactions = computeReactions(input);
  const breakpoints = new Set<number>([0, input.span]);
  for (const load of input.loads) {
    if (load.kind === 'point') breakpoints.add(load.position);
    else {
      breakpoints.add(load.start);
      breakpoints.add(load.end);
    }
  }
  const xs: number[] = [];
  for (let i = 0; i <= samples; i++) xs.push((input.span * i) / samples);
  for (const bp of breakpoints) {
    xs.push(Math.max(0, bp - 1e-6));
    xs.push(Math.min(input.span, bp + 1e-6));
  }
  xs.sort((a, b) => a - b);

  return xs.map((x) => ({
    x,
    v: shearAt(x, input, reactions),
    m: momentAt(x, input, reactions),
  }));
}

export function maxAbsMoment(diagram: DiagramPoint[]): DiagramPoint {
  return diagram.reduce((max, p) => (Math.abs(p.m) > Math.abs(max.m) ? p : max), diagram[0]);
}
