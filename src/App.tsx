import { useState } from 'react';
import { BeamSolver } from './components/BeamSolver';
import { TimberCheck } from './components/TimberCheck';
import './App.css';

type Tab = 'statika' | 'szerkezet';

function App() {
  const [tab, setTab] = useState<Tab>('statika');

  return (
    <div className="app">
      <header className="app-header">
        <h1>Statika & épületszerkezet gyakorló</h1>
        <p className="subtitle">BKSZC Schulek Frigyes Építőipari Technikum – szakmai vizsga felkészítő</p>
      </header>

      <nav className="tabs">
        <button className={tab === 'statika' ? 'active' : ''} onClick={() => setTab('statika')}>
          Statika alapok
        </button>
        <button className={tab === 'szerkezet' ? 'active' : ''} onClick={() => setTab('szerkezet')}>
          Épületszerkezet-méretezés
        </button>
      </nav>

      <main>{tab === 'statika' ? <BeamSolver /> : <TimberCheck />}</main>

      <footer className="app-footer">
        Oktatási célú gyakorló eszköz – egyszerűsített számítások, nem helyettesíti a hiteles statikai tervezést.
      </footer>
    </div>
  );
}

export default App;
