import { useMemo, useState } from 'react';
import type { BeamInput, Load } from '../calc/beam';
import { computeDiagram, maxAbsMoment } from '../calc/beam';
import { checkTimberBending, durationClasses, timberClasses } from '../calc/timber';

export function TimberCheck() {
  const [span, setSpan] = useState(4);
  const [udl, setUdl] = useState(2);
  const [pointLoad, setPointLoad] = useState(0);
  const [width, setWidth] = useState(100);
  const [height, setHeight] = useState(200);
  const [classIndex, setClassIndex] = useState(5); // C24
  const [durationIndex, setDurationIndex] = useState(2); // közepes idejű

  const beamInput: BeamInput = useMemo(() => {
    const loads: Load[] = [];
    if (udl > 0) loads.push({ kind: 'udl', start: 0, end: span, magnitude: udl });
    if (pointLoad > 0) loads.push({ kind: 'point', position: span / 2, magnitude: pointLoad });
    return { span, supportType: 'simple', loads };
  }, [span, udl, pointLoad]);

  const diagram = useMemo(() => computeDiagram(beamInput), [beamInput]);
  const mMax = useMemo(() => maxAbsMoment(diagram), [diagram]);

  const timberClass = timberClasses[classIndex];
  const duration = durationClasses[durationIndex];

  const result = useMemo(
    () =>
      checkTimberBending({
        width,
        height,
        maxMoment: mMax.m,
        fmk: timberClass.fmk,
        kmod: duration.kmod,
      }),
    [width, height, mMax, timberClass, duration]
  );

  return (
    <div className="module">
      <section className="card info-box">
        Egyszerűsített hajlítási ellenőrzés egyszerű tartóként felfogott fa gerendára, EC5 (MSZ EN 1995-1-1)
        alapelvei szerint. Csak a hajlítási határállapotot vizsgálja (nyírás, kihajlás, k<sub>h</sub> tényező
        nélkül) – gyakorló célra, nem helyettesíti a teljes körű tervezést.
      </section>

      <section className="card">
        <h2>Statikai modell</h2>
        <div className="form-row">
          <label>
            Fesztáv L (m)
            <input type="number" min={0.5} step={0.5} value={span} onChange={(e) => setSpan(Number(e.target.value))} />
          </label>
          <label>
            Megoszló teher q (kN/m)
            <input type="number" min={0} step={0.1} value={udl} onChange={(e) => setUdl(Number(e.target.value))} />
          </label>
          <label>
            Középen ébredő koncentrált erő F (kN)
            <input type="number" min={0} step={0.5} value={pointLoad} onChange={(e) => setPointLoad(Number(e.target.value))} />
          </label>
        </div>
        <p>
          Maximális hajlítónyomaték: <strong>M<sub>max</sub> = {Math.abs(mMax.m).toFixed(2)} kNm</strong> (x = {mMax.x.toFixed(2)} m)
        </p>
      </section>

      <section className="card">
        <h2>Keresztmetszet és anyag</h2>
        <div className="form-row">
          <label>
            Szélesség b (mm)
            <input type="number" min={20} step={5} value={width} onChange={(e) => setWidth(Number(e.target.value))} />
          </label>
          <label>
            Magasság h (mm)
            <input type="number" min={20} step={5} value={height} onChange={(e) => setHeight(Number(e.target.value))} />
          </label>
          <label>
            Faanyag szilárdsági osztály
            <select value={classIndex} onChange={(e) => setClassIndex(Number(e.target.value))}>
              {timberClasses.map((c, i) => (
                <option key={c.label} value={i}>
                  {c.label} (f_m,k = {c.fmk} N/mm²)
                </option>
              ))}
            </select>
          </label>
          <label>
            <span style={{ whiteSpace: 'nowrap' }}>
              Teher időtartam osztálya (k<sub>mod</sub>)
            </span>
            <select value={durationIndex} onChange={(e) => setDurationIndex(Number(e.target.value))}>
              {durationClasses.map((d, i) => (
                <option key={d.label} value={i}>
                  {d.label} – k_mod = {d.kmod}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="card">
        <h2>Ellenőrzés</h2>
        <table className="result-table">
          <tbody>
            <tr>
              <td>Keresztmetszeti tényező</td>
              <td>
                W = b·h²/6 = {result.sectionModulus.toFixed(0)} mm³
              </td>
            </tr>
            <tr>
              <td>Hajlítófeszültség</td>
              <td>
                σ<sub>m,d</sub> = M<sub>max</sub>/W = {result.bendingStress.toFixed(2)} N/mm²
              </td>
            </tr>
            <tr>
              <td>Méretezési szilárdság</td>
              <td>
                f<sub>m,d</sub> = k<sub>mod</sub>·f<sub>m,k</sub>/γ<sub>M</sub> = {result.designStrength.toFixed(2)} N/mm²
                &nbsp;(γ<sub>M</sub> = 1,3)
              </td>
            </tr>
            <tr>
              <td>Kihasználtság</td>
              <td>
                σ<sub>m,d</sub> / f<sub>m,d</sub> = {(result.utilization * 100).toFixed(0)}%
              </td>
            </tr>
          </tbody>
        </table>
        <p className={`verdict ${result.ok ? 'ok' : 'fail'}`}>
          {result.ok ? '✓ MEGFELEL a hajlítási ellenőrzésen' : '✗ NEM FELEL MEG – túlterhelt keresztmetszet'}
        </p>
      </section>
    </div>
  );
}
