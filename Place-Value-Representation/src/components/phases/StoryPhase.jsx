import { useState, useEffect, useRef } from 'react';
import { narrate, stopNarration } from '../../utils/audio.js';

const SLIDE_AUDIO = [
  "Emma loves collecting stickers. She has so many, she needs to organise them! Can you help her count?",
  "She puts them into albums. Each album holds one hundred stickers. She has three albums — that is 300 stickers!",
  "She also has four strips of ten stickers. That is 40 more stickers!",
  "And she has 7 single stickers too. These are the ones — the last digits!",
  "Three hundreds, four tens, and seven ones. We write this as 347. Look at the place value chart!",
  "We say: three hundred and forty-seven. 347 equals 300 plus 40 plus 7. This is called the expanded form!",
];

/* ── Slide 1: Generated High-Quality Storybook Image ── */
function IllustrationEmma() {
  return (
    <div className="story-photo-wrap">
      <img
        src="/assets/images/emma-stickers.jpg"
        alt="Emma at her desk organising her colorful sticker albums, strips, and single stickers"
        className="story-photo"
      />
      <div className="story-photo-caption">
        Meet Emma — Sticker Collector!
      </div>
    </div>
  );
}

/* ── Slide 2: 3 Albums × 100 Stickers = 300 ── */
function IllustrationHundredAlbums() {
  return (
    <svg viewBox="0 0 560 250" width="100%" height="100%" style={{ display: 'block' }} role="img" aria-label="Three albums of 100 stickers each">
      <rect width="560" height="250" rx="14" fill="#0c1a4a" />
      <text x="280" y="26" textAnchor="middle" fill="#93c5fd" fontSize="14" fontWeight="900">
        3 Albums × 100 Stickers = 300
      </text>
      {[0, 1, 2].map(i => (
        <g key={i} transform={`translate(${54 + i * 162}, 42)`}>
          <rect x="4" y="4" width="128" height="142" rx="12" fill="#1e3a8a" />
          <rect width="128" height="142" rx="12" fill="#2563eb" stroke="#60a5fa" strokeWidth="1.5" />
          <text x="64" y="26" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="900">Album {i + 1}</text>
          {Array.from({ length: 10 }, (_, r) =>
            Array.from({ length: 10 }, (_, c) => (
              <rect
                key={`${r}${c}`}
                x={9 + c * 11.2}
                y={34 + r * 9.5}
                width={9.2}
                height={7.4}
                rx="1.5"
                fill={(r + c) % 2 === 0 ? '#bae6fd' : '#93c5fd'}
                opacity="0.82"
              />
            ))
          )}
          <text x="64" y="164" textAnchor="middle" fill="#f5c518" fontSize="13" fontWeight="900">
            100 stickers
          </text>
        </g>
      ))}
      <text x="280" y="232" textAnchor="middle" fill="#ffffff" fontSize="17" fontWeight="900">
        3 × 100 = <tspan fill="#f5c518">300 stickers</tspan>
      </text>
    </svg>
  );
}

/* ── Slide 3: 4 Strips × 10 Stickers = 40 ── */
function IllustrationTenStrips() {
  return (
    <svg viewBox="0 0 560 250" width="100%" height="100%" style={{ display: 'block' }} role="img" aria-label="Four strips of 10 stickers each">
      <rect width="560" height="250" rx="14" fill="#062316" />
      <text x="280" y="26" textAnchor="middle" fill="#86efac" fontSize="14" fontWeight="900">
        4 Strips × 10 Stickers = 40
      </text>
      {[0, 1, 2, 3].map(i => (
        <g key={i} transform={`translate(${66 + i * 112}, 40)`}>
          <rect x="4" y="4" width="92" height="152" rx="11" fill="#14532d" />
          <rect width="92" height="152" rx="11" fill="#16a34a" stroke="#4ade80" strokeWidth="1.5" />
          {Array.from({ length: 10 }, (_, j) => (
            <rect
              key={j}
              x="11"
              y={10 + j * 13.4}
              width="70"
              height="10.5"
              rx="3"
              fill={j % 2 === 0 ? '#bbf7d0' : '#86efac'}
              opacity="0.88"
            />
          ))}
          <text x="46" y="172" textAnchor="middle" fill="#f5c518" fontSize="13" fontWeight="900">10</text>
        </g>
      ))}
      <text x="280" y="234" textAnchor="middle" fill="#ffffff" fontSize="17" fontWeight="900">
        4 × 10 = <tspan fill="#f5c518">40 stickers</tspan>
      </text>
    </svg>
  );
}

/* ── Slide 4: 7 Single Vector Stickers (no blurry OS emojis) ── */
function StickerGraphic({ type }) {
  switch (type) {
    case 0: // Gold Star
      return <polygon points="45,16 52,32 69,34 56,46 60,63 45,54 30,63 34,46 21,34 38,32" fill="#fde047" stroke="#ca8a04" strokeWidth="2" />;
    case 1: // Diamond Gem
      return <polygon points="45,16 66,34 45,64 24,34" fill="#38bdf8" stroke="#bae6fd" strokeWidth="2" />;
    case 2: // Heart
      return <path d="M45 60 C24 46 20 28 32 22 C39 19 45 25 45 28 C45 25 51 19 58 22 C70 28 66 46 45 60 Z" fill="#fb7185" stroke="#fecdd3" strokeWidth="2" />;
    case 3: // Flower
      return (
        <g>
          {[0, 60, 120, 180, 240, 300].map(a => (
            <circle key={a} cx={45 + 14 * Math.cos((a * Math.PI) / 180)} cy={40 + 14 * Math.sin((a * Math.PI) / 180)} r="9" fill="#c084fc" />
          ))}
          <circle cx="45" cy="40" r="8" fill="#fde047" />
        </g>
      );
    case 4: // Crescent Moon
      return <path d="M52 18 A20 20 0 1 0 58 58 A15 15 0 1 1 52 18 Z" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.5" />;
    case 5: // Crown
      return <polygon points="23,56 26,28 36,40 45,22 54,40 64,28 67,56" fill="#f5c518" stroke="#fef08a" strokeWidth="2" />;
    default: // Clover / Emerald
      return (
        <g>
          <circle cx="37" cy="34" r="10" fill="#4ade80" />
          <circle cx="53" cy="34" r="10" fill="#4ade80" />
          <circle cx="45" cy="47" r="10" fill="#4ade80" />
          <circle cx="45" cy="40" r="6" fill="#bbf7d0" />
        </g>
      );
  }
}

function IllustrationOnes() {
  return (
    <svg viewBox="0 0 560 250" width="100%" height="100%" style={{ display: 'block' }} role="img" aria-label="Seven single stickers">
      <rect width="560" height="250" rx="14" fill="#2d1a00" />
      <text x="280" y="25" textAnchor="middle" fill="#fde68a" fontSize="14" fontWeight="900">
        7 Single Stickers (Ones)
      </text>
      {[0, 1, 2, 3, 4, 5, 6].map(i => {
        const isRow2 = i >= 4;
        const x = isRow2 ? 112 + (i - 4) * 122 : 52 + i * 122;
        const y = isRow2 ? 124 : 38;
        return (
          <g key={i} transform={`translate(${x}, ${y})`}>
            <rect x="3" y="3" width="90" height="76" rx="14" fill="#78350f" />
            <rect width="90" height="76" rx="14" fill="#b45309" stroke="#fbbf24" strokeWidth="1.5" />
            <StickerGraphic type={i} />
          </g>
        );
      })}
      <text x="280" y="232" textAnchor="middle" fill="#ffffff" fontSize="17" fontWeight="900">
        7 × 1 = <tspan fill="#f5c518">7 stickers</tspan>
      </text>
    </svg>
  );
}

/* ── Slide 5: Place Value Chart ── */
function IllustrationPVChart() {
  return (
    <svg viewBox="0 0 560 250" width="100%" height="100%" style={{ display: 'block' }} role="img" aria-label="Place value chart showing 3 hundreds, 4 tens, 7 ones">
      <rect width="560" height="250" rx="14" fill="#0a1628" />
      <text x="280" y="26" textAnchor="middle" fill="#f5c518" fontSize="15" fontWeight="900">
        Place Value Chart — 347
      </text>
      {[
        { x: 64,  label: 'Hundreds', bg: '#1d4ed8', accent: '#93c5fd', val: '3' },
        { x: 216, label: 'Tens',     bg: '#15803d', accent: '#86efac', val: '4' },
        { x: 368, label: 'Ones',     bg: '#b45309', accent: '#fde68a', val: '7' },
      ].map(c => (
        <g key={c.label} transform={`translate(${c.x}, 40)`}>
          <rect width="128" height="42" rx="8" fill={c.bg} />
          <text x="64" y="27" textAnchor="middle" fill={c.accent} fontSize="14" fontWeight="900">{c.label}</text>
          <rect y="46" width="128" height="86" rx="8" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
          <text x="64" y="106" textAnchor="middle" fill="#ffffff" fontSize="48" fontWeight="900">{c.val}</text>
        </g>
      ))}
      <text x="280" y="198" textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="12" fontWeight="800">
        The number is:
      </text>
      <text x="280" y="232" textAnchor="middle" fill="#f5c518" fontSize="34" fontWeight="900">347</text>
    </svg>
  );
}

/* ── Slide 6: Expanded Form (perfectly centered) ── */
function IllustrationExpandedForm() {
  return (
    <svg viewBox="0 0 560 250" width="100%" height="100%" style={{ display: 'block' }} role="img" aria-label="Expanded form: 347 equals 300 plus 40 plus 7">
      <rect width="560" height="250" rx="14" fill="#0d0620" />
      <text x="280" y="26" textAnchor="middle" fill="#f5c518" fontSize="15" fontWeight="900">Expanded Form</text>
      <text x="280" y="80" textAnchor="middle" fill="#ffffff" fontSize="50" fontWeight="900">347</text>
      <text x="280" y="104" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="18" fontWeight="900">=</text>
      {[
        { x: 64,  w: 112, text: '300', sub: '3 hundreds', bg: '#1d4ed8', col: '#93c5fd' },
        { x: 186, w: 28,  text: '+',   sub: '',           bg: 'none',    col: 'rgba(255,255,255,0.5)' },
        { x: 224, w: 112, text: '40',  sub: '4 tens',     bg: '#15803d', col: '#86efac' },
        { x: 346, w: 28,  text: '+',   sub: '',           bg: 'none',    col: 'rgba(255,255,255,0.5)' },
        { x: 384, w: 112, text: '7',   sub: '7 ones',     bg: '#b45309', col: '#fde68a' },
      ].map((b, i) => b.sub ? (
        <g key={i} transform={`translate(${b.x}, 116)`}>
          <rect width={b.w} height="64" rx="10" fill={b.bg} opacity="0.92" />
          <text x={b.w / 2} y="32" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="900">{b.text}</text>
          <text x={b.w / 2} y="52" textAnchor="middle" fill={b.col} fontSize="11" fontWeight="800">{b.sub}</text>
        </g>
      ) : (
        <text key={i} x={b.x + b.w / 2} y="155" textAnchor="middle" fill={b.col} fontSize="26" fontWeight="900">{b.text}</text>
      ))}
      <text x="280" y="206" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="12" fontWeight="800">
        This is called expanded form!
      </text>
      <text x="280" y="232" textAnchor="middle" fill="#f5c518" fontSize="16" fontWeight="900">
        300 + 40 + 7 = 347
      </text>
    </svg>
  );
}

const SLIDES = [
  { Illustration: IllustrationEmma,          title: "Emma's Sticker Collection",  text: "Emma loves collecting stickers. She has so many, she needs to organise them! Can you help her count?",                         highlight: null,                          mascot: "Let's count with Emma! 📚" },
  { Illustration: IllustrationHundredAlbums, title: "Hundreds — Albums of 100",    text: "She puts them into albums. Each album holds one hundred stickers. She has three albums — that is 300 stickers!",               highlight: "✦ 3 × 100 = 300 stickers ✦", mascot: "3 albums = 300! 📁" },
  { Illustration: IllustrationTenStrips,     title: "Tens — Strips of 10",         text: "She also has four strips of ten stickers. That is 40 more stickers!",                                                           highlight: "✦ 4 × 10 = 40 stickers ✦",   mascot: "4 strips = 40! 🟩" },
  { Illustration: IllustrationOnes,          title: "Ones — Single Stickers",      text: "And she has 7 single stickers too. These are the ones — the last digits!",                                                      highlight: "✦ 7 × 1 = 7 stickers ✦",     mascot: "7 singles! ⭐" },
  { Illustration: IllustrationPVChart,       title: "Place Value Chart",           text: "Three hundreds, four tens, and seven ones. We write this as 347. Look at the place value chart!",                               highlight: "✦ H=3  T=4  O=7  →  347 ✦",  mascot: "Look at the chart! 📊" },
  { Illustration: IllustrationExpandedForm,  title: "Expanded Form",               text: "We say: three hundred and forty-seven. 347 equals 300 plus 40 plus 7. This is called the expanded form!",                      highlight: "✦ 347 = 300 + 40 + 7 ✦",     mascot: "347 = 300+40+7! 🎉" },
];

export default function StoryPhase({ onComplete, audioEnabled }) {
  const [slide, setSlide] = useState(0);
  const audioRef = useRef(audioEnabled);
  audioRef.current = audioEnabled;

  useEffect(() => {
    stopNarration();
    if (audioRef.current && SLIDE_AUDIO[slide]) {
      const t = setTimeout(() => narrate([{ text: SLIDE_AUDIO[slide], style: 'statement' }]), 250);
      return () => { clearTimeout(t); stopNarration(); };
    }
    return () => stopNarration();
  }, [slide]); // eslint-disable-line

  const goSlide = (n) => { stopNarration(); setSlide(n); };
  const s = SLIDES[slide];

  return (
    <div className="phase-center-wrap">
      <div className="story-shell">
        {/* Progress bar + counter */}
        <div className="story-progress-row">
          <div className="prog-wrap" style={{ flex: 1 }}>
            <div className="prog-fill" style={{ width: `${((slide + 1) / SLIDES.length) * 100}%` }} />
          </div>
          <span className="story-counter">{slide + 1} / {SLIDES.length}</span>
        </div>

        {/* Responsive Story Card */}
        <div key={slide} className="story-card-layout">
          <div className="story-illus-col">
            <s.Illustration />
          </div>

          <div className="story-text-col">
            <div>
              <h2 className="story-card-title">{s.title}</h2>
              <p className="story-card-body">{s.text}</p>
              {s.highlight && (
                <div className="story-card-highlight">{s.highlight}</div>
              )}
            </div>

            <div className="story-mascot-row" style={{ marginTop: 14 }}>
              <div className="story-bear-icon">🐻</div>
              <div className="story-bear-bubble">{s.mascot}</div>
            </div>
          </div>
        </div>

        {/* Navigation controls */}
        <div className="story-nav-row">
          <button
            className="story-back-btn"
            onClick={() => goSlide(Math.max(0, slide - 1))}
            disabled={slide === 0}
          >
            ← Back
          </button>

          <div className="story-dots-row">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => goSlide(i)}
                className={`story-dot-btn${i === slide ? ' is-active' : i < slide ? ' is-done' : ''}`}
              />
            ))}
          </div>

          {slide < SLIDES.length - 1 ? (
            <button className="story-next-btn" onClick={() => goSlide(slide + 1)}>
              Next →
            </button>
          ) : (
            <button className="story-next-btn" onClick={onComplete}>
              Simulate 🧪
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
