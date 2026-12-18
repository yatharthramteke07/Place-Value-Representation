import { useState, useEffect, useRef } from 'react';
import { numberToWords } from '../../utils/numberWords.js';
import { narrateNow } from '../../utils/audio.js';
import { speakNumber } from '../../utils/narration.js';

const PROBLEMS = [
  { mode: 'fill', number: 456 },
  { mode: 'fill', number: 302 },
  { mode: 'read', chart: { h: 7, t: 1, o: 8 } },
  { mode: 'fill', number: 640 },
  { mode: 'read', chart: { h: 5, t: 0, o: 9 } },
];

export default function PlaceValueChartStation({ onComplete, audioEnabled }) {
  const [idx, setIdx] = useState(0);
  const [cH, setH] = useState(null);
  const [cT, setT] = useState(null);
  const [cO, setO] = useState(null);
  const [typeAns, setTypeAns] = useState('');
  const [fb, setFb] = useState(null);
  const [fbMsg, setFbMsg] = useState('');
  const [solved, setSolved] = useState(0);

  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);

  const p = PROBLEMS[idx];
  const isLocked = fb === 'correct';

  useEffect(() => {
    setH(null); setT(null); setO(null); setTypeAns(''); setFb(null); setFbMsg('');
  }, [idx]);

  useEffect(() => {
    if (audioEnabled && p.mode === 'fill' && idx > 0) {
      const t2 = setTimeout(() => narrateNow(speakNumber(p.number)), 250);
      return () => clearTimeout(t2);
    }
  }, [idx, audioEnabled, p.mode, p.number]);

  const derived = (cH ?? 0) * 100 + (cT ?? 0) * 10 + (cO ?? 0);

  const spin = (setter, val, d, col) => {
    if (isLocked) return;
    // Allow pressing ▼ from '—' (null) to immediately select 0!
    const nv = val === null ? (d < 0 ? 0 : 1) : Math.max(0, Math.min(9, val + d));
    setter(nv);
    setFb(null);
    setFbMsg('');
    if (audioEnabled) {
      const place = col === 'H' ? nv * 100 : col === 'T' ? nv * 10 : nv;
      narrateNow(speakNumber(place));
    }
  };

  const check = () => {
    if (isLocked) return;
    clearTimeout(timerRef.current);

    if (p.mode === 'fill' && (cH === null || cT === null || cO === null)) {
      setFb('wrong');
      setFbMsg('Please fill in all three columns (H, T, and O) first!');
      timerRef.current = setTimeout(() => setFb(null), 1600);
      return;
    }

    const expected = p.mode === 'fill'
      ? p.number
      : p.chart.h * 100 + p.chart.t * 10 + p.chart.o;
    const actual = p.mode === 'fill' ? derived : parseInt(typeAns, 10);
    const ok = actual === expected;

    if (ok) {
      setFb('correct');
      setFbMsg('');
      setSolved(s => s + 1);
      timerRef.current = setTimeout(() => {
        if (idx < PROBLEMS.length - 1) setIdx(i => i + 1);
        else onComplete();
      }, 1100);
    } else {
      setFb('wrong');
      setFbMsg(
        p.mode === 'fill'
          ? `Your chart shows ${derived}, but the number is ${p.number}.`
          : 'Check each column (H, T, O) and type the 3-digit number!'
      );
      timerRef.current = setTimeout(() => setFb(null), 1600);
    }
  };

  const cells = [
    { lbl: 'H', name: 'hundreds', cls: 'h', val: cH, setter: setH },
    { lbl: 'T', name: 'tens',     cls: 't', val: cT, setter: setT },
    { lbl: 'O', name: 'ones',     cls: 'o', val: cO, setter: setO },
  ];

  const parsedType = parseInt(typeAns, 10);

  return (
    <div className="pvc-station">
      <div className="sim-meta-row">
        <span>Problem {idx + 1} / {PROBLEMS.length}</span>
        <span style={{ color: 'var(--green-light)' }}>✅ {solved} correct</span>
      </div>
      <div className="prog-wrap" style={{ width: '100%' }}>
        <div className="prog-fill" style={{ width: `${(idx / PROBLEMS.length) * 100}%` }} />
      </div>

      {p.mode === 'fill' ? (
        <>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'rgba(255,255,255,0.65)', marginBottom: 4 }}>
              Fill the chart for:
            </div>
            <div style={{ fontFamily: 'var(--font)', fontSize: 'clamp(2rem, 5vw, 2.7rem)', fontWeight: 900, color: 'var(--yellow)', lineHeight: 1.1 }}>
              {p.number}
            </div>
          </div>

          <div className="pvc-grid">
            {cells.map(c => (
              <div key={c.lbl} style={{ textAlign: 'center' }}>
                <div className={`pvc-head ${c.cls}`}>{c.lbl}</div>
                <div className="pvc-cell">
                  <div className="spinner-wrap">
                    <button
                      type="button"
                      className="spin-btn"
                      onClick={() => spin(c.setter, c.val, 1, c.lbl)}
                      disabled={isLocked || c.val === 9}
                      aria-label={`Increase ${c.name}`}
                    >▲</button>
                    <div className="spin-val">{c.val ?? '—'}</div>
                    <button
                      type="button"
                      className="spin-btn"
                      onClick={() => spin(c.setter, c.val, -1, c.lbl)}
                      disabled={isLocked || c.val === 0}
                      aria-label={`Decrease ${c.name}`}
                    >▼</button>
                  </div>
                  {c.val === 0 && <div className="zero-note">No {c.name}!</div>}
                </div>
              </div>
            ))}
          </div>

          {cH !== null && cT !== null && cO !== null && (
            <div style={{ textAlign: 'center' }}>
              <div className="pvc-expanded">{derived} = {cH * 100} + {cT * 10} + {cO}</div>
              <div className="pvc-word" style={{ marginTop: 4 }}>{numberToWords(derived)}</div>
            </div>
          )}
        </>
      ) : (
        <>
          <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'rgba(255,255,255,0.75)', textAlign: 'center' }}>
            Read the chart → type the number:
          </div>
          <div className="pvc-grid" style={{ pointerEvents: 'none' }}>
            {[
              { lbl: 'H', cls: 'h', v: p.chart.h },
              { lbl: 'T', cls: 't', v: p.chart.t },
              { lbl: 'O', cls: 'o', v: p.chart.o },
            ].map(c => (
              <div key={c.lbl} style={{ textAlign: 'center' }}>
                <div className={`pvc-head ${c.cls}`}>{c.lbl}</div>
                <div className="pvc-cell">
                  <div className="spin-val">{c.v}</div>
                  {c.v === 0 && <div className="zero-note">Zero!</div>}
                </div>
              </div>
            ))}
          </div>
          <input
            className="ans-input"
            type="number"
            min="0"
            max="999"
            value={typeAns}
            onChange={e => { setTypeAns(e.target.value.slice(0, 3)); setFb(null); setFbMsg(''); }}
            onKeyDown={e => e.key === 'Enter' && typeAns && check()}
            placeholder="___"
            disabled={isLocked}
            aria-label="Type the number"
          />
          {typeAns && !Number.isNaN(parsedType) && parsedType >= 0 && parsedType <= 1000 && (
            <div className="pvc-word">{numberToWords(parsedType)}</div>
          )}
        </>
      )}

      {fb === 'wrong' && fbMsg && (
        <div className="sim-feedback-wrong" role="status">{fbMsg}</div>
      )}

      <button
        type="button"
        className={`btn ${fb === 'correct' ? 'btn-green' : fb === 'wrong' ? 'btn-outline' : 'btn-yellow'}`}
        onClick={check}
        disabled={isLocked || (p.mode === 'read' && !typeAns)}
        style={fb === 'wrong' ? { animation: 'shake 0.4s ease' } : fb === 'correct' ? { animation: 'bounceIn 0.4s ease' } : {}}
      >
        {fb === 'correct' ? '✓ Correct! 🎉' : fb === 'wrong' ? 'Not quite!' : 'Check ✓'}
      </button>
    </div>
  );
}
