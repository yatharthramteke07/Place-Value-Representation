import { useState, useEffect } from 'react';
import { narrate, stopNarration } from '../../utils/audio.js';
import { wonderNarration } from '../../utils/narration.js';

export default function WonderPhase({ onComplete, audioEnabled }) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    stopNarration();
    if (audioEnabled && stage === 0) {
      const t = setTimeout(() => narrate(wonderNarration()), 350);
      return () => { clearTimeout(t); stopNarration(); };
    }
    return () => stopNarration();
  }, [stage, audioEnabled]);

  const marbles = Array.from({ length: 18 }, (_, i) => (['h','h','h','t','t','o'])[i % 6]);

  return (
    <div className="phase-center-wrap">
      <div className="wonder-phase-inner">
        {/* Top Question Orb + Bear Mascot */}
        <div className="wonder-mascot-stack">
          <div className="wonder-orb-badge" aria-hidden="true">?</div>
          <div className={`mascot-avatar ${stage === 1 ? 'celebrating' : 'thinking'} wonder-bear`}>
            🐻
          </div>
          <div className="mascot-bubble wonder-bubble">
            {stage === 0 ? 'Hmm… I wonder… 🧐' : 'Watch the magic! ✨'}
          </div>
        </div>

        {/* Central Glass Card */}
        <div
          className={`wonder-tap-card${stage === 0 ? ' is-clickable' : ''}`}
          onClick={() => stage === 0 && setStage(1)}
          role={stage === 0 ? 'button' : undefined}
          tabIndex={stage === 0 ? 0 : undefined}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && stage === 0 && (e.preventDefault(), setStage(1))}
          aria-label={stage === 0 ? 'Tap to group marbles into hundreds, tens, and ones' : undefined}
        >
          <h2 className="wonder-title">
            If you had 347 marbles, how would you count them all without getting lost?
          </h2>

          {stage === 0 ? (
            <>
              <p className="wonder-sub">
                Tap the marble bowls below to group them! 👇
              </p>

              {/* High-quality illustrated marble sorting scene */}
              <div className="wonder-img-frame">
                <img
                  src="/assets/images/wonder-marbles.jpg"
                  alt="Colorful blue, green, and gold marbles beside wooden sorting bowls"
                  className="wonder-img"
                />
                <div className="wonder-img-pill">✨ Tap to Group Marbles ✨</div>
              </div>

              <div className="marble-grid" aria-hidden="true">
                {marbles.map((c, i) => (
                  <div
                    key={i}
                    className={`marble ${c}`}
                    style={{ animation: `popIn 0.4s ease ${i * 0.03}s both` }}
                  />
                ))}
              </div>
            </>
          ) : (
            <>
              <p className="wonder-sub is-done">
                The marbles group into hundreds, tens, and ones! ✨
              </p>
              <div className="wonder-groups-row">
                {[
                  { count: 3, label: 'Hundreds', val: 300, bg: '#1d4ed8', shadow: '#60a5fa', cls: 'h' },
                  { count: 4, label: 'Tens',     val: 40,  bg: '#16a34a', shadow: '#4ade80', cls: 't' },
                  { count: 7, label: 'Ones',     val: 7,   bg: '#d4a800', shadow: '#f5c518', cls: 'o' },
                ].map((g, i) => (
                  <div key={g.label} className="group-pill">
                    <div
                      className="group-circle"
                      style={{
                        background: g.bg,
                        boxShadow: `0 0 18px ${g.shadow}66`,
                        animationDelay: `${i * 0.14}s`,
                      }}
                    >
                      {g.count}
                    </div>
                    <div className="group-label">{g.label}</div>
                    <div className="group-value" style={{ color: g.shadow }}>= {g.val}</div>
                    <div className="group-marbles-mini" aria-hidden="true">
                      {Array.from({ length: g.count }, (_, idx) => (
                        <span key={idx} className={`marble-mini ${g.cls}`} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="wonder-equation">
                300 + 40 + 7 = <span style={{ color: 'var(--yellow)' }}>347</span>
              </div>
            </>
          )}
        </div>

        {/* CTA Button */}
        <button className="wonder-cta-btn" onClick={onComplete}>
          ✨ Let's Discover! ✨
        </button>
      </div>
    </div>
  );
}
