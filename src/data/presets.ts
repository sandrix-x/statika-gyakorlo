import type { BeamInput } from '../calc/beam';

export interface Preset {
  name: string;
  description: string;
  input: BeamInput;
}

export const beamPresets: Preset[] = [
  {
    name: 'Egyszerű tartó, középen koncentrált erővel',
    description: 'L = 4 m fesztávú egyszerű tartó, középen F = 10 kN koncentrált erővel terhelve. Számítsd ki a támaszreakciókat és a maximális nyomatékot!',
    input: {
      span: 4,
      supportType: 'simple',
      loads: [{ kind: 'point', position: 2, magnitude: 10 }],
    },
  },
  {
    name: 'Egyszerű tartó, egyenletesen megoszló teherrel',
    description: 'L = 5 m fesztávú egyszerű tartó, a teljes hosszon q = 6 kN/m megoszló teherrel. Számítsd ki a támaszreakciókat és a maximális nyomatékot!',
    input: {
      span: 5,
      supportType: 'simple',
      loads: [{ kind: 'udl', start: 0, end: 5, magnitude: 6 }],
    },
  },
  {
    name: 'Konzol (befogott tartó), végén koncentrált erővel',
    description: 'L = 3 m kinyúlású konzol, a szabad végén F = 8 kN koncentrált erővel. Számítsd ki a befogási reakcióerőt és -nyomatékot!',
    input: {
      span: 3,
      supportType: 'cantilever',
      loads: [{ kind: 'point', position: 3, magnitude: 8 }],
    },
  },
];
