import { useState, useEffect, useRef } from 'react';
import { WORLDS } from '../../data/questionBank.js';
import QuestionRenderer from '../quiz/QuestionRenderer.jsx';
import { narrate, stopNarration } from '../../utils/audio.js';
import { calcXP, calcStars, starsDisplay } from '../../utils/scoring.js';
import {
  correctNarration,
  incorrectNarration,
  worldCompleteNarration,
  streakNarration,
  hintIntroNarration,
  explanationIntroNarration,
} from '../../utils/narration.js';

/* ── World Complete Screen — own component so hooks are valid ── */
function WorldCompleteScreen({ w, score, currentWorld, audioEnabled, onRetry, onNext, onComplete }) {
  const stars = calcStars(score);

  useEffect(() => {
    if (audioEnabled) {
      const t = setTimeout(() => narrate(worldCompleteNarration(stars)), 400);
      return () => { clearTimeout(t); stopNarration(); };
    }
  }, []); // eslint-disable-line

  return (
    <div className="phase-center-wrap">
      <div className="play-phase">
        <div className="card world-complete-card">
          <span className="wc-emoji">{w.emoji}</span>
          <h2 style={{ fontFamily: 'var(--font)', fontSize: '1.8rem', fontWeight: 900, marginBottom: 10 }}>
            {w.name} Complete!
          </h2>
          <div className="wc-stars">{starsDisplay(stars)}</div>
          <div style={{ fontFamily: 'var(--font)', fontSize: '1.4rem', fontWeight: 900, marginBottom: 10 }}>
            Score: <span style={{ color: 'var(--yellow)' }}>{score}/10</span>
          </div>
          <div style={{ fontSize: '1rem', fontWeight: 800, marginBottom: 22,
            color: stars > 0 ? 'var(--green-light)' : 'var(--red-light)' }}>
            {stars === 3 ? '🏆 Perfect!' : stars === 2 ? '🎉 Great job!' : stars === 1 ? '👍 Good effort!' : '⚠️ Need 5/10 to unlock next world.'}
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            {stars === 0 ? (
              <button className="btn btn-yellow" onClick={onRetry}>Retry World 🔄</button>
            ) : (
              <>
                <button className="btn btn-outline btn-sm" onClick={onRetry}>Retry World 🔄</button>
                {currentWorld < 9 ? (
                  <button className="btn btn-yellow" onClick={onNext}>
                    Next World {WORLDS[currentWorld + 1]?.emoji} →
                  </button>
                ) : (
                  <button className="btn btn-yellow" onClick={onComplete}>🏆 Complete Challenge!</button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Main Play Phase ── */
export default function PlayPhase({ questions, dispatch, state, onComplete, audioEnabled }) {
  const { currentQuestion, currentWorld, worldScores, worldDone, xp, streak } = state;

  const [fb, setFb]               = useState(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [attempts, setAttempts]   = useState(0);
  const [showHint, setShowHint]   = useState(false);
  const [streakPop, setStreakPop] = useState(false);

  const fbTimer     = useRef(null);
  const streakTimer = useRef(null);
  const prevStreak  = useRef(streak);
  const audioRef    = useRef(audioEnabled);
  audioRef.current  = audioEnabled;

  useEffect(() => {
    return () => {
      clearTimeout(fbTimer.current);
      clearTimeout(streakTimer.current);
    };
  }, []);

  const startIdx = currentWorld * 10;
  const localIdx = currentQuestion - startIdx;
  const q = questions[currentQuestion];

  // ── Narrate question on change ──────────────────────────────────────────
  useEffect(() => {
    clearTimeout(fbTimer.current);
    setFb(null); setHintsUsed(0); setAttempts(0); setShowHint(false);
    if (audioRef.current && q && !worldDone) {
      const t = setTimeout(() => narrate([{ text: q.questionText, style: 'question' }]), 200);
      return () => { clearTimeout(t); stopNarration(); };
    }
    return () => stopNarration();
  }, [currentQuestion, worldDone]); // eslint-disable-line

  // ── Streak milestone ────────────────────────────────────────────────────
  useEffect(() => {
    if (streak > prevStreak.current && streak >= 5 && streak % 5 === 0) {
      setStreakPop(true);
      clearTimeout(streakTimer.current);
      streakTimer.current = setTimeout(() => setStreakPop(false), 2600);
      if (audioRef.current) setTimeout(() => narrate(streakNarration(streak)), 300);
    }
    prevStreak.current = streak;
  }, [streak]);

  const w     = WORLDS[currentWorld];
  const score = worldScores[currentWorld] ?? state.currentWorldScore ?? 0;

  if (worldDone) {
    return (
      <WorldCompleteScreen
        w={w}
        score={score}
        currentWorld={currentWorld}
        audioEnabled={audioRef.current}
        onRetry={() => { stopNarration(); dispatch({ type: 'RETRY_WORLD' }); }}
        onNext={() => { stopNarration(); dispatch({ type: 'ADVANCE_WORLD' }); }}
        onComplete={() => { stopNarration(); onComplete(); }}
      />
    );
  }

  if (!q) return null;

  // ── Advance ─────────────────────────────────────────────────────────────
  const advance = (wasCorrect) => {
    clearTimeout(fbTimer.current);
    setFb(null);
    stopNarration();
    dispatch({ type: 'ADVANCE_QUESTION', payload: { wasCorrect } });
  };

  // ── Answer handler ──────────────────────────────────────────────────────
  const handleAnswer = (ans) => {
    if (fb) return;
    clearTimeout(fbTimer.current);
    const newAtt = attempts + 1;
    setAttempts(newAtt);
    const isCorrect = String(ans).trim().toLowerCase() === String(q.correctAnswer).trim().toLowerCase();

    if (isCorrect) {
      dispatch({ type: 'ANSWER_CORRECT', payload: { xp: calcXP(newAtt, hintsUsed, streak + 1) } });
      setFb({ correct: true, explanation: q.explanation });
      if (audioRef.current) {
        narrate([
          ...correctNarration(),
          ...(q.explanation ? explanationIntroNarration() : []),
        ]);
      }
      fbTimer.current = setTimeout(() => advance(true), 1800);

    } else if (newAtt >= 2) {
      dispatch({ type: 'ANSWER_INCORRECT' });
      setFb({ correct: false, correctAnswer: q.correctAnswer, explanation: q.explanation });
      if (audioRef.current) {
        narrate([
          ...incorrectNarration(),
          ...(q.explanation ? explanationIntroNarration() : []),
        ]);
      }
      fbTimer.current = setTimeout(() => advance(false), 2400);

    } else {
      dispatch({ type: 'ANSWER_INCORRECT' });
      setFb({ correct: false, firstTry: true });
      if (audioRef.current) narrate(incorrectNarration());
      fbTimer.current = setTimeout(() => setFb(null), 1300);
    }
  };

  // ── Hint click ──────────────────────────────────────────────────────────
  const handleHintClick = () => {
    const wasShowing = showHint;
    const newCount = wasShowing ? hintsUsed : hintsUsed + 1;
    if (!wasShowing) setHintsUsed(newCount);
    setShowHint(v => !v);

    if (!wasShowing && audioRef.current) {
      const hintText = newCount <= 1 ? q.hint1 : q.hint2;
      narrate([
        ...hintIntroNarration(newCount),
        { text: hintText, style: 'instruction' },
      ]);
    } else if (wasShowing) {
      stopNarration();
    }
  };

  return (
    <div className="phase-center-wrap">
      <div className="play-phase">
        {streakPop && (
          <div className="streak-popup">🔥 {streak} Streak! +5 XP!</div>
        )}

        {/* World badge + stats */}
        <div className="play-top-bar">
          <div className="play-world-badge">
            {w.emoji} World {currentWorld + 1}: {w.name}
          </div>
          <div className="play-stats">
            <span>Q <strong>{localIdx + 1}</strong>/10</span>
            <span style={{ color: 'var(--yellow)' }}>⭐ {xp}</span>
            <span style={{ color: '#fb923c' }}>🔥 {streak}</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="prog-wrap" style={{ marginBottom: 14 }}>
          <div className="prog-fill" style={{ width: `${(localIdx / 10) * 100}%` }} />
        </div>

        {/* Question card */}
        <div
          className="card current-question-card"
          style={fb?.firstTry ? { animation: 'shake 0.4s ease' } : {}}
        >
          <div className="q-label">Question {localIdx + 1} of 10 · Overall #{currentQuestion + 1}</div>
          <QuestionRenderer question={q} onAnswer={handleAnswer} disabled={!!fb} />

          {fb?.firstTry && (
            <div className="first-try-banner" role="status">
              Not quite — give it one more try! 💪
            </div>
          )}

          {!fb && (
            <div style={{ marginTop: 14, textAlign: 'center' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleHintClick}>
                💡 {showHint ? 'Hide Hint' : 'Show Hint'}
              </button>
              {showHint && (
                <div className="hint-box">
                  {hintsUsed <= 1 ? q.hint1 : q.hint2}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Feedback popup */}
        {fb && !fb.firstTry && (
          <div className="fb-overlay" onClick={() => advance(fb.correct)}>
            <div
              className={`fb-card ${fb.correct ? 'correct' : 'wrong'}`}
              onClick={e => e.stopPropagation()}
            >
              <span className="fb-big-emoji">{fb.correct ? '🎉' : '😢'}</span>
              <div className="fb-title">{fb.correct ? 'Correct! 🎉' : 'Not quite!'}</div>
              <div className="fb-sub">
                {fb.correct
                  ? q.explanation || `${q.correctAnswer} is right!`
                  : `Correct answer: ${q.correctAnswer}. ${q.explanation || ''}`}
              </div>
              <button
                type="button"
                className="fb-continue-btn"
                onClick={() => advance(fb.correct)}
              >
                Continue →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
