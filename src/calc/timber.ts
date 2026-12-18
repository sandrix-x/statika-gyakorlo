// Egyszerűsített fa gerenda hajlítási ellenőrzés, EC5 (MSZ EN 1995-1-1) alapelvei szerint,
// oktatási/gyakorló célra. Csak hajlítási határállapotot ellenőriz, nyírást, kihajlást
// és a h szerinti k_h tényezőt nem veszi figyelembe (technikumi alapszint).

export interface TimberClass {
  label: string; // pl. "C24"
  fmk: number; // jellemző hajlítószilárdság, N/mm²
}

export const timberClasses: TimberClass[] = [
  { label: 'C14', fmk: 14 },
  { label: 'C16', fmk: 16 },
  { label: 'C18', fmk: 18 },
  { label: 'C20', fmk: 20 },
  { label: 'C22', fmk: 22 },
  { label: 'C24', fmk: 24 },
  { label: 'C27', fmk: 27 },
  { label: 'C30', fmk: 30 },
];

export interface DurationClass {
  label: string;
  kmod: number; // szolgálati osztály 1, EC5 3.1. táblázat alapján, egyszerűsítve
}

export const durationClasses: DurationClass[] = [
  { label: 'Állandó (pl. önsúly)', kmod: 0.6 },
  { label: 'Hosszú idejű (pl. raktári teher)', kmod: 0.7 },
  { label: 'Közepes idejű (pl. hasznos teher)', kmod: 0.8 },
  { label: 'Rövid idejű (pl. hóteher)', kmod: 0.9 },
  { label: 'Pillanatnyi (pl. szélteher)', kmod: 1.1 },
];

export const GAMMA_M_TIMBER = 1.3; // tömör fa, EC5 2.4.1

export interface TimberCheckInput {
  width: number; // b, mm
  height: number; // h, mm
  maxMoment: number; // kNm (abszolút érték)
  fmk: number; // N/mm²
  kmod: number;
}

export interface TimberCheckResult {
  sectionModulus: number; // W, mm³
  designMoment: number; // Nmm
  bendingStress: number; // N/mm²
  designStrength: number; // f_m,d, N/mm²
  utilization: number; // kihasználtság, σ/f_m,d
  ok: boolean;
}

export function checkTimberBending(input: TimberCheckInput): TimberCheckResult {
  const { width, height, maxMoment, fmk, kmod } = input;
  const sectionModulus = (width * height * height) / 6; // mm³
  const designMoment = Math.abs(maxMoment) * 1e6; // kNm -> Nmm
  const bendingStress = designMoment / sectionModulus; // N/mm²
  const designStrength = (kmod * fmk) / GAMMA_M_TIMBER;
  const utilization = bendingStress / designStrength;
  return {
    sectionModulus,
    designMoment,
    bendingStress,
    designStrength,
    utilization,
    ok: utilization <= 1,
  };
}
