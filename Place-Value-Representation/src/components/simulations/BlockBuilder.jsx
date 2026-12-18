import { useState, useEffect, useRef } from 'react';
import { numberToWords } from '../../utils/numberWords.js';
import { narrateNow } from '../../utils/audio.js';
import { speakNumber } from '../../utils/narration.js';
import { HundredBlock, TenBlock, OneBlock } from '../shared/PlaceValueBlock.jsx';

const PROBLEMS = [247, 136, 509, 382, 715];

export default function BlockBuilder({ onComplete, audioEnabled }) {
  const [probIdx, setProbIdx] = useState(0);
  const [h, setH] = useState(0);
  const [t, setT] = useState(0);
  const [o, setO] = useState(0);
  const [fb, setFb] = useState(null);
  const [fbMsg, setFbMsg] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [solved, setSolved] = useState(0);

  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);

  const target = PROBLEMS[probIdx];
  const tH = Math.floor(target / 100);
  const tT = Math.floor((target % 100) / 10);
  const tO = target % 10;
  const current = h * 100 + t * 10 + o;
  const isLocked = fb === 'correct';

  // Narrate target number when advancing to problem 2+ (problem 1 lets station intro play)
  useEffect(() => {
    if (audioEnabled && probIdx > 0) {
      const t2 = setTimeout(() => narrateNow(speakNumber(target)), 250);
      return () => clearTimeout(t2);
    }
  }, [probIdx, audioEnabled, target]);

  const updateZone = (zone, delta) => {
    if (isLocked) return;
    setFb(null);
    setFbMsg('');
    if (zone === 'h') {
      const nv = Math.max(0, Math.min(9, h + delta));
      if (nv !== h) {
        setH(nv);
        if (audioEnabled) narrateNow(speakNumber(nv * 100));
      }
    } else if (zone === 't') {
      const nv = Math.max(0, Math.min(9, t + delta));
      if (nv !== t) {
        setT(nv);
        if (audioEnabled) narrateNow(speakNumber(nv * 10));
      }
    } else {
      const nv = Math.max(0, Math.min(9, o + delta));
      if (nv !== o) {
        setO(nv);
        if (audioEnabled) narrateNow(speakNumber(nv));
      }
    }
  };

  const resetBlocks = () => {
    if (isLocked) return;
    setH(0); setT(0); setO(0); setFb(null); setFbMsg('');
  };

  const check = () => {
    if (isLocked) return;
    clearTimeout(timerRef.current);
    if (current === target) {
      setFb('correct');
      setFbMsg('');
      setSolved(s => s + 1);
      timerRef.current = setTimeout(() => {
        if (probIdx < PROBLEMS.length - 1) {
          setProbIdx(i => i + 1);
          setH(0); setT(0); setO(0); setFb(null); setFbMsg(''); setShowHint(false);
        } else {
          onComplete();
        }
      }, 1100);
    } else {
      setFb('wrong');
      const diffs = [];
      if (h !== tH) diffs.push('hundreds');
      if (t !== tT) diffs.push('tens');
      if (o !== tO) diffs.push('ones');
      setFbMsg(`You built ${current} — check your ${diffs.join(' & ')}!`);
      timerRef.current = setTimeout(() => { setFb(null); }, 1800);
    }
  };

  const zones = [
    { key: 'h', label: 'Hundreds', unitVal: 100, count: h, need: tH, cls: 'hz' },
    { key: 't', label: 'Tens',     unitVal: 10,  count: t, need: tT, cls: 'tz' },
    { key: 'o', label: 'Ones',     unitVal: 1,   count: o, need: tO, cls: 'oz' },
  ];

  return (
    <div className="block-builder">
      <div className="sim-meta-row">
        <span>Problem {probIdx + 1} / {PROBLEMS.length}</span>
        <span style={{ color: 'var(--green-light)' }}>✅ {solved} correct</span>
      </div>
      <div className="prog-wrap">
        <div className="prog-fill" style={{ width: `${(probIdx / PROBLEMS.length) * 100}%` }} />
      </div>

      <div className="target-display">
        <div className="target-label">Build this number</div>
        <div className="target-num">{target}</div>
        <div className="target-word">{numberToWords(target)}</div>
      </div>

      {/* Interactive Visual Block Tray — Tap block image to add */}
      <div className="block-tray" aria-label="Tap a block to add it">
        <div className="block-tray-title">Tap a block image to add it to your mat:</div>
        <div className="block-tray-btns">
          <button
            type="button"
            className="tray-item-btn hz"
            onClick={() => updateZone('h', 1)}
            disabled={isLocked || h >= 9}
            aria-label="Add one Hundred flat (+100)"
          >
            <HundredBlock size={38} />
            <span className="tray-item-lbl">+100 Flat</span>
          </button>
          <button
            type="button"
            className="tray-item-btn tz"
            onClick={() => updateZone('t', 1)}
            disabled={isLocked || t >= 9}
            aria-label="Add one Ten rod (+10)"
          >
            <TenBlock size={38} />
            <span className="tray-item-lbl">+10 Rod</span>
          </button>
          <button
            type="button"
            className="tray-item-btn oz"
            onClick={() => updateZone('o', 1)}
            disabled={isLocked || o >= 9}
            aria-label="Add one One cube (+1)"
          >
            <OneBlock size={26} />
            <span className="tray-item-lbl">+1 Cube</span>
          </button>
        </div>
      </div>

      {/* Interactive Build Zones showing placed blocks */}
      <div className="block-zones">
        {zones.map(z => (
          <div key={z.key} className={`block-zone ${z.cls}`}>
            <div className="bz-header">
              <span className="bz-label">{z.label}</span>
              <span className="bz-subval">= {z.count * z.unitVal}</span>
            </div>

            {/* Placed visual blocks (click a block to remove 1) */}
            <div className="bz-visual-mat">
              {z.count === 0 ? (
                <span className="bz-empty">0 blocks</span>
              ) : (
                Array.from({ length: z.count }, (_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="bz-placed-block"
                    onClick={() => updateZone(z.key, -1)}
                    disabled={isLocked}
                    title={`Click to remove 1 ${z.label.slice(0, -1)}`}
                    aria-label={`Remove 1 ${z.label.slice(0, -1)}`}
                  >
                    {z.key === 'h' && <HundredBlock size={26} animated />}
                    {z.key === 't' && <TenBlock size={28} animated />}
                    {z.key === 'o' && <OneBlock size={16} animated />}
                  </button>
                ))
              )}
            </div>

            <div className="bz-bottom-row">
              <button
                type="button"
                className="bz-btn minus"
                onClick={() => updateZone(z.key, -1)}
                disabled={isLocked || z.count === 0}
                aria-label={`Remove ${z.label}`}
              >−</button>
              <span className="bz-count" style={{ color: current === target ? 'var(--green-light)' : '#fff' }}>
                {z.count}
              </span>
              <button
                type="button"
                className="bz-btn plus"
                onClick={() => updateZone(z.key, 1)}
                disabled={isLocked || z.count === 9}
                aria-label={`Add ${z.label}`}
              >+</button>
            </div>
          </div>
        ))}
      </div>

      <div className="live-readout">
        <span>{h * 100} + {t * 10} + {o} = </span>
        <span className={`big-num ${current === target ? 'match' : ''}`}>{current}</span>
        {current === target && <span style={{ color: 'var(--green-light)', marginLeft: 8, fontSize: '0.95rem' }}>✓ Match!</span>}
      </div>

      {fb === 'wrong' && fbMsg && (
        <div className="sim-feedback-wrong" role="status">{fbMsg}</div>
      )}

      {showHint && (
        <div className="hint-box" style={{ marginTop: 0, textAlign: 'center', fontSize: '0.95rem', padding: '10px 14px' }}>
          💡 Break <strong>{target}</strong> into {tH} hundreds, {tT} tens, and {tO} ones.
        </div>
      )}

      <div className="sim-actions-row">
        <button type="button" className="btn btn-outline btn-sm" onClick={resetBlocks} disabled={isLocked || current === 0}>
          Clear
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowHint(v => !v)}>
          💡 {showHint ? 'Hide Hint' : 'Hint'}
        </button>
        <button
          type="button"
          className={`btn ${fb === 'correct' ? 'btn-green' : fb === 'wrong' ? 'btn-outline' : 'btn-yellow'}`}
          onClick={check}
          disabled={isLocked}
          style={fb === 'wrong' ? { animation: 'shake 0.4s ease' } : fb === 'correct' ? { animation: 'bounceIn 0.4s ease' } : {}}
        >
          {fb === 'correct' ? '✓ Correct! 🎉' : fb === 'wrong' ? 'Try Again!' : 'Check Answer ✓'}
        </button>
      </div>
    </div>
  );
}
