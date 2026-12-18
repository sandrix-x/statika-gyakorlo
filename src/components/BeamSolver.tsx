import { useMemo, useState } from 'react';
import type { BeamInput, Load, SupportType } from '../calc/beam';
import { computeDiagram, computeReactions } from '../calc/beam';
import { BeamSchema, DiagramDefs } from './BeamSchema';
import { DiagramChart } from './DiagramChart';
import { beamPresets } from '../data/presets';

let nextId = 0;
type LoadRow = Load & { id: number };

function defaultLoads(): LoadRow[] {
  return [{ id: nextId++, kind: 'point', position: 2, magnitude: 10 }];
}

export function BeamSolver() {
  const [span, setSpan] = useState(4);
  const [supportType, setSupportType] = useState<SupportType>('simple');
  const [loads, setLoads] = useState<LoadRow[]>(defaultLoads());
  const [revealed, setRevealed] = useState(true);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const input: BeamInput = useMemo(() => ({ span, supportType, loads }), [span, supportType, loads]);
  const reactions = useMemo(() => computeReactions(input), [input]);
  const diagram = useMemo(() => computeDiagram(input), [input]);

  function updateLoad(id: number, patch: Partial<Load>) {
    setLoads((prev) => prev.map((l) => (l.id === id ? ({ ...l, ...patch } as LoadRow) : l)));
  }

  function removeLoad(id: number) {
    setLoads((prev) => prev.filter((l) => l.id !== id));
  }

  function addPointLoad() {
    setLoads((prev) => [...prev, { id: nextId++, kind: 'point', position: span / 2, magnitude: 5 }]);
  }

  function addUdlLoad() {
    setLoads((prev) => [...prev, { id: nextId++, kind: 'udl', start: 0, end: span, magnitude: 3 }]);
  }

  function loadPreset(name: string) {
    const preset = beamPresets.find((p) => p.name === name);
    if (!preset) return;
    setSpan(preset.input.span);
    setSupportType(preset.input.supportType);
    setLoads(preset.input.loads.map((l) => ({ ...l, id: nextId++ })));
    setActivePreset(name);
    setRevealed(false);
  }

  return (
    <div className="module">
      <section className="card">
        <h2>Minta feladatok</h2>
        <div className="preset-list">
          {beamPresets.map((p) => (
            <button key={p.name} className={`preset-btn ${activePreset === p.name ? 'active' : ''}`} onClick={() => loadPreset(p.name)}>
              {p.name}
            </button>
          ))}
        </div>
        {activePreset && <p className="preset-desc">{beamPresets.find((p) => p.name === activePreset)?.description}</p>}
      </section>

      <section className="card">
        <h2>Tartó adatai</h2>
        <div className="form-row">
          <label>
            Megtámasztás
            <select value={supportType} onChange={(e) => setSupportType(e.target.value as SupportType)}>
              <option value="simple">Egyszerű tartó (csukló + görgő)</option>
              <option value="cantilever">Konzol (befogott tartó)</option>
            </select>
          </label>
          <label>
            Fesztáv / kinyúlás L (m)
            <input type="number" min={0.5} step={0.5} value={span} onChange={(e) => setSpan(Number(e.target.value))} />
          </label>
        </div>

        <h3>Terhek</h3>
        <table className="load-table">
          <thead>
            <tr>
              <th>Típus</th>
              <th>Pozíció / szakasz (m)</th>
              <th>Nagyság</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {loads.map((load) =>
              load.kind === 'point' ? (
                <tr key={load.id}>
                  <td>Koncentrált erő</td>
                  <td>
                    <input
                      type="number"
                      step={0.1}
                      min={0}
                      max={span}
                      value={load.position}
                      onChange={(e) => updateLoad(load.id, { position: Number(e.target.value) })}
                    />{' '}
                    m
                  </td>
                  <td>
                    <input
                      type="number"
                      step={0.5}
                      value={load.magnitude}
                      onChange={(e) => updateLoad(load.id, { magnitude: Number(e.target.value) })}
                    />{' '}
                    kN
                  </td>
                  <td>
                    <button className="icon-btn" onClick={() => removeLoad(load.id)}>
                      ✕
                    </button>
                  </td>
                </tr>
              ) : (
                <tr key={load.id}>
                  <td>Megoszló teher</td>
                  <td>
                    <input
                      type="number"
                      step={0.1}
                      min={0}
                      max={span}
                      value={load.start}
                      onChange={(e) => updateLoad(load.id, { start: Number(e.target.value) })}
                      style={{ width: '4em' }}
                    />{' '}
                    –{' '}
                    <input
                      type="number"
                      step={0.1}
                      min={0}
                      max={span}
                      value={load.end}
                      onChange={(e) => updateLoad(load.id, { end: Number(e.target.value) })}
                      style={{ width: '4em' }}
                    />{' '}
                    m
                  </td>
                  <td>
                    <input
                      type="number"
                      step={0.5}
                      value={load.magnitude}
                      onChange={(e) => updateLoad(load.id, { magnitude: Number(e.target.value) })}
                    />{' '}
                    kN/m
                  </td>
                  <td>
                    <button className="icon-btn" onClick={() => removeLoad(load.id)}>
                      ✕
                    </button>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
        <div className="button-row">
          <button onClick={addPointLoad}>+ Koncentrált erő</button>
          <button onClick={addUdlLoad}>+ Megoszló teher</button>
        </div>
      </section>

      {!revealed ? (
        <section className="card">
          <button className="reveal-btn" onClick={() => setRevealed(true)}>
            Megoldás megmutatása
          </button>
        </section>
      ) : (
        <>
          <section className="card">
            <h2>Szerkezeti vázlat</h2>
            <svg width={0} height={0}>
              <DiagramDefs />
            </svg>
            <BeamSchema input={input} />
          </section>

          <section className="card">
            <h2>Támaszreakciók</h2>
            {supportType === 'simple' ? (
              <p>
                R<sub>A</sub> = {reactions.RA.toFixed(2)} kN &nbsp;&nbsp; R<sub>B</sub> = {reactions.RB!.toFixed(2)} kN
              </p>
            ) : (
              <p>
                R = {reactions.RA.toFixed(2)} kN &nbsp;&nbsp; M<sub>befogás</sub> = {reactions.M0!.toFixed(2)} kNm
              </p>
            )}
          </section>

          <section className="card">
            <h2>Nyíróerő ábra (V)</h2>
            <DiagramChart points={diagram} field="v" color="#2563eb" unit="kN" />
          </section>

          <section className="card">
            <h2>Hajlítónyomatéki ábra (M)</h2>
            <DiagramChart points={diagram} field="m" color="#dc2626" unit="kNm" />
          </section>
        </>
      )}
    </div>
  );
}
