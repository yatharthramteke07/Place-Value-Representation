import { useEffect } from 'react';
import { stopNarration } from '../utils/audio.js';

const PHASES = [
  { emoji: '🔮', name: 'Wonder',   desc: 'Spark your curiosity' },
  { emoji: '📖', name: 'Story',    desc: 'Hear the tale' },
  { emoji: '🧪', name: 'Simulate', desc: 'Explore & discover' },
  { emoji: '🎮', name: 'Practice', desc: 'Test your skills' },
  { emoji: '📓', name: 'Reflect',  desc: 'What did you learn?' },
];

export default function IntroScreen({ onStart }) {
  useEffect(() => {
    stopNarration();
    return () => stopNarration();
  }, []);

  return (
    <div className="phase-center-wrap">
      <div className="intro-screen" style={{ animation: 'slideUp 0.5s ease' }}>
        <div className="chip">
          ✨ MOE Curriculum · Grade 2
        </div>

        {/* Mascot + Bubble */}
        <div className="intro-hero">
          <div className="mascot-avatar intro-bear">🐻</div>
          <div className="mascot-bubble intro-bubble">
            Ready for a counting adventure? 🎉
          </div>
        </div>

        {/* Title */}
        <div style={{ textAlign: 'center' }}>
          <h1 className="intro-title">
            Numbers to <span className="accent">1000</span>
          </h1>
          <div className="intro-subtitle">
            Place Value Representation
          </div>
        </div>

        {/* Description */}
        <p className="intro-desc">
          Join Emma on a journey to explore hundreds, tens, and ones through stories, simulations, and practice challenges!
        </p>

        {/* Journey Card */}
        <div className="journey-card">
          <div className="journey-card-title">Your Learning Journey</div>
          <div className="journey-steps">
            {PHASES.map((p, i) => (
              <div key={p.name} className="j-step">
                <div className="j-step-icon">{p.emoji}</div>
                <div className="j-step-text">
                  <div className="j-step-name">{p.name}</div>
                  <div className="j-step-desc">{p.desc}</div>
                </div>
                {i < PHASES.length - 1 && <div className="j-arrow" aria-hidden="true">›</div>}
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <button className="btn btn-yellow btn-lg intro-cta" onClick={onStart}>
          🚀 Begin Your Journey!
        </button>

        {/* Feature cards */}
        <div className="feature-row">
          <div className="feature-card">
            <span className="feature-card-icon">🔢</span>
            <div className="feature-card-name">Place Value</div>
            <div className="feature-card-desc">H, T, O blocks</div>
          </div>
          <div className="feature-card">
            <span className="feature-card-icon">🧩</span>
            <div className="feature-card-name">Simulations</div>
            <div className="feature-card-desc">3 interactive stations</div>
          </div>
          <div className="feature-card">
            <span className="feature-card-icon">🏆</span>
            <div className="feature-card-name">10 Worlds</div>
            <div className="feature-card-desc">100 questions &amp; XP</div>
          </div>
        </div>

        <div className="intro-footer">
          Intellia SG · Primary Math · Singapore MOE Curriculum
        </div>
      </div>
    </div>
  );
}
