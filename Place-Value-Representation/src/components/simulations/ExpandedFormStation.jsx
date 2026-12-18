import { useState, useEffect, useRef } from 'react';
import { numberToWords } from '../../utils/numberWords.js';
import { shuffleArray } from '../../utils/shuffle.js';

function makeProblems() {
  return [
    { type: 'exp_std', label: 'Write in standard form:', q: '400 + 30 + 8 = ___', answer: 438, input: 'number' },
    {
      type: 'std_exp', label: 'Write in expanded form:', q: '572 = ?',
      answer: '500 + 70 + 2',
      opts: shuffleArray(['500 + 70 + 2', '500 + 7 + 2', '50 + 70 + 2', '500 + 70 + 20']),
    },
    {
      type: 'digit_val', label: 'What is the value of the digit 6 in 634?', q: '634 → value of 6 = ?',
      answer: 600,
      opts: shuffleArray([600, 6, 60, 6000]),
    },
    {
      type: 'word_num', label: 'Write in numerals:', q: '"Five hundred and nine"',
      answer: 509,
      opts: shuffleArray([509, 590, 519, 500]),
    },
    {
      type: 'num_word', label: 'Write in words:', q: '820 = ?',
      answer: numberToWords(820),
      opts: shuffleArray([numberToWords(820), numberToWords(802), numberToWords(812), numberToWords(280)]),
    },
  ];
}

export default function ExpandedFormStation({ onComplete }) {
  const [problems] = useState(() => makeProblems());
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [fb, setFb] = useState(null);
  const [solved, setSolved] = useState(0);

  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);

  const p = problems[idx];
  const isLocked = fb === 'correct';

  const check = (ans) => {
    if (isLocked || fb) return;
    clearTimeout(timerRef.current);
    const ok = String(ans).trim() === String(p.answer).trim();
    if (ok) {
      setFb('correct');
      setSolved(s => s + 1);
      timerRef.current = setTimeout(() => {
        setInput('');
        setFb(null);
        if (idx < problems.length - 1) setIdx(i => i + 1);
        else onComplete();
      }, 1050);
    } else {
      setFb('wrong');
      timerRef.current = setTimeout(() => { setFb(null); }, 1100);
    }
  };

  return (
    <div className="expf-station">
      <div className="sim-meta-row">
        <span>Problem {idx + 1} / {problems.length}</span>
        <span style={{ color: 'var(--green-light)' }}>✅ {solved} correct</span>
      </div>
      <div className="prog-wrap" style={{ width: '100%' }}>
        <div className="prog-fill" style={{ width: `${(idx / problems.length) * 100}%` }} />
      </div>

      <div className="card" style={{ width: '100%', textAlign: 'center', animation: 'slideUp 0.3s ease' }}>
        <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'rgba(255,255,255,0.6)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {p.label}
        </div>
        <div style={{ fontFamily: 'var(--font)', fontSize: '1.4rem', fontWeight: 900, color: '#fff', marginBottom: 16 }}>
          {p.q}
        </div>

        {p.input === 'number' ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <div className="eq-row">
              <span className="eq-fixed">{p.q.replace('= ___', '= ')}</span>
              <input
                className={`eq-input ${fb === 'correct' ? 'correct' : fb === 'wrong' ? 'wrong' : ''}`}
                type="number"
                value={input}
                onChange={e => { setInput(e.target.value.slice(0, 4)); setFb(null); }}
                onKeyDown={e => e.key === 'Enter' && input && check(parseInt(input, 10))}
                placeholder="___"
                disabled={isLocked}
                aria-label="Answer"
              />
            </div>
            <button
              type="button"
              className={`btn btn-sm ${fb === 'correct' ? 'btn-green' : 'btn-yellow'}`}
              onClick={() => check(parseInt(input, 10))}
              disabled={isLocked || !input}
            >
              {fb === 'correct' ? '✓ Correct! 🎉' : fb === 'wrong' ? 'Try again!' : 'Check ✓'}
            </button>
          </div>
        ) : (
          <div className="mcq-grid">
            {p.opts.map((opt, i) => {
              const isSelected = input === String(opt);
              const optCls = fb === 'correct' && String(opt) === String(p.answer)
                ? 'correct'
                : fb === 'wrong' && isSelected
                  ? 'wrong'
                  : '';
              return (
                <button
                  key={i}
                  type="button"
                  className={`mcq-opt ${optCls}`}
                  onClick={() => { setInput(String(opt)); check(opt); }}
                  disabled={!!fb}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {fb === 'wrong' && (
          <div className="sim-feedback-wrong" style={{ marginTop: 12 }} role="status">
            Not quite — check the place values and try again!
          </div>
        )}
      </div>
    </div>
  );
}
