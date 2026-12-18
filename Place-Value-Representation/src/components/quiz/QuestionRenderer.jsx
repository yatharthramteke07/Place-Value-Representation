import { useState, useEffect } from 'react';
import { BlockSet, ObjectItemVisual } from '../shared/PlaceValueBlock.jsx';

export default function QuestionRenderer({ question: q, onAnswer, disabled = false }) {
  const [textInput, setTextInput] = useState('');
  useEffect(() => { setTextInput(''); }, [q?.id]);

  const isMCQ = Array.isArray(q.options) && q.options.length > 0;
  const submit = () => {
    if (textInput.trim()) {
      onAnswer(textInput.trim());
      setTextInput('');
    }
  };

  const showBlocks  = q.type === 'block_count';
  const showObject  = q.type === 'word_problem';
  const showChart   = q.visual === 'chart' || q.type === 'place_value_chart' || q.type === 'digit_place';
  const showCompare = q.type === 'compare_order';

  // Safely extract pattern numbers even if patternSeq is absent
  const patternNums = Array.isArray(q.patternSeq)
    ? q.patternSeq
    : (q.questionText.match(/\d+/g) || []).slice(0, 3);

  return (
    <div>
      {/* Base-10 Block visual */}
      {showBlocks && (
        <BlockSet hundreds={q.hundreds} tens={q.tens} ones={q.ones} size={42} />
      )}

      {/* Word problem themed items visual */}
      {showObject && (
        <ObjectItemVisual
          objectName={q.objectName}
          hundreds={q.hundreds}
          tens={q.tens}
          ones={q.ones}
        />
      )}

      {/* PV Chart visual */}
      {showChart && (
        <div className="pv-display">
          {['H', 'T', 'O'].map((l, i) => (
            <div key={l} className={`pvd-head ${['h', 't', 'o'][i]}`}>{l}</div>
          ))}
          {[q.hundreds, q.tens, q.ones].map((v, i) => (
            <div key={i} className="pvd-val">{v}</div>
          ))}
        </div>
      )}

      {/* Pattern visual */}
      {q.type === 'number_pattern' && (
        <div className="pattern-vis">
          {patternNums.map((n, i) => (
            <div key={i} className="pattern-pill">{n}</div>
          ))}
          <div className="pattern-pill is-blank">?</div>
        </div>
      )}

      {/* Question text */}
      <p className="q-text">{q.questionText}</p>

      {/* Compare interactive cards (no duplicate buttons) */}
      {showCompare ? (
        <div className="compare-grid">
          {q.options.map((opt, idx) => (
            <button
              key={opt}
              className="compare-card-btn"
              onClick={() => !disabled && onAnswer(opt)}
              disabled={disabled}
              aria-label={`Choose ${opt}`}
            >
              <span className="compare-card-tag">{idx === 0 ? 'Option A' : 'Option B'}</span>
              <span className="compare-card-num">{opt}</span>
            </button>
          ))}
        </div>
      ) : isMCQ ? (
        <div className="mcq-grid">
          {q.options.map((opt, i) => (
            <button
              key={i}
              className="mcq-opt"
              onClick={() => !disabled && onAnswer(opt)}
              disabled={disabled}
              aria-label={String(opt)}
            >
              {opt}
            </button>
          ))}
        </div>
      ) : (
        <div className="ans-row">
          <input
            className="ans-input"
            type="text"
            value={textInput}
            onChange={e => setTextInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit()}
            placeholder="Type answer…"
            disabled={disabled}
            aria-label="Your answer"
          />
          <button className="btn btn-yellow btn-sm" onClick={submit} disabled={disabled || !textInput.trim()}>
            Check ✓
          </button>
        </div>
      )}
    </div>
  );
}
