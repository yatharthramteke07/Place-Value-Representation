import { useState, useEffect } from 'react';
import BlockBuilder from '../simulations/BlockBuilder.jsx';
import PlaceValueChartStation from '../simulations/PlaceValueChartStation.jsx';
import ExpandedFormStation from '../simulations/ExpandedFormStation.jsx';
import { narrate, stopNarration } from '../../utils/audio.js';
import {
  simulateStationANarration,
  simulateStationBNarration,
  simulateStationCNarration,
} from '../../utils/narration.js';

const STATIONS = [
  {
    id: 0, label: '🧱 Block Builder', sub: 'Concrete',
    desc: 'Tap the block images or use + / − to build the target number.',
    getNarration: simulateStationANarration,
  },
  {
    id: 1, label: '📊 Place Value Chart', sub: 'Pictorial',
    desc: 'Fill in the H | T | O chart using the arrows. Watch the word appear!',
    getNarration: simulateStationBNarration,
  },
  {
    id: 2, label: '🔢 Expanded Form', sub: 'Abstract',
    desc: 'Complete expanded form and notation challenges.',
    getNarration: simulateStationCNarration,
  },
];

export default function SimulatePhase({ onComplete, audioEnabled, simStationsComplete, dispatch }) {
  const [selectedStation, setSelectedStation] = useState(0);
  const activeStation = selectedStation;
  const stationInfo   = STATIONS[activeStation];
  const allComplete   = simStationsComplete.every(Boolean);

  useEffect(() => {
    stopNarration();
    if (audioEnabled) {
      const t = setTimeout(() => {
        narrate(stationInfo.getNarration());
      }, 350);
      return () => { clearTimeout(t); stopNarration(); };
    }
    return () => stopNarration();
  }, [activeStation, audioEnabled]); // eslint-disable-line

  const done = (stationIdx) => {
    dispatch({ type: 'COMPLETE_SIM_STATION', payload: stationIdx });
    if (stationIdx < 2) {
      setSelectedStation(stationIdx + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="phase-center-wrap">
      <div className="simulate-phase">
        <div className="sim-header">
          <h2 className="sim-title">Simulation Stations 🧪</h2>
          <p className="sim-subtitle">Concrete → Pictorial → Abstract</p>
        </div>

        {/* Station tabs — all unlocked */}
        <div className="station-tabs">
          {STATIONS.map(s => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedStation(s.id)}
              className={`station-tab ${activeStation === s.id ? 'active' : ''} ${simStationsComplete[s.id] ? 'complete' : ''}`}
              aria-label={`Station ${s.id + 1}: ${s.label}`}
            >
              <span>{simStationsComplete[s.id] ? '✅ ' : ''}{s.label}</span>
              <span className="station-tab-sub">{s.sub}</span>
            </button>
          ))}
        </div>

        <div className="card sim-station-card" key={activeStation}>
          <div style={{ marginBottom: 12 }}>
            <div className="sim-card-title">
              Station {activeStation + 1}: {stationInfo.label}
            </div>
            <div className="sim-card-desc">
              {stationInfo.desc}
            </div>
          </div>

          {activeStation === 0 && <BlockBuilder           onComplete={() => done(0)} audioEnabled={audioEnabled} />}
          {activeStation === 1 && <PlaceValueChartStation onComplete={() => done(1)} audioEnabled={audioEnabled} />}
          {activeStation === 2 && <ExpandedFormStation    onComplete={() => done(2)} audioEnabled={audioEnabled} />}
        </div>

        {allComplete && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}>
            <button type="button" className="btn btn-yellow" onClick={onComplete}>
              🎮 Continue to Practice →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
