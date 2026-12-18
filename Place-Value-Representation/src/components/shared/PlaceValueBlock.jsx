// High-craft 3D-styled SVG place value blocks & themed item visuals

export function HundredBlock({ size = 60, animated = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 108 108"
      style={animated ? { animation: 'bounceIn 0.25s ease' } : {}}
      role="img"
      aria-label="hundred flat block (100)"
    >
      <defs>
        <linearGradient id="hTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      {/* 3D extruded shadow edge */}
      <rect x="6" y="6" width="98" height="98" rx="6" fill="#1e3a8a" />
      {/* Face */}
      <rect x="2" y="2" width="98" height="98" rx="6" fill="url(#hTop)" stroke="#93c5fd" strokeWidth="1.4" />
      {/* 10x10 unit grid */}
      {Array.from({ length: 10 }, (_, row) =>
        Array.from({ length: 10 }, (_, col) => (
          <rect
            key={`${row}-${col}`}
            x={col * 9.2 + 5}
            y={row * 9.2 + 5}
            width={7.6}
            height={7.6}
            rx="1.2"
            fill={((row + col) % 2 === 0) ? 'rgba(255,255,255,0.22)' : 'rgba(147,197,253,0.16)'}
            stroke="rgba(15,23,42,0.28)"
            strokeWidth="0.5"
          />
        ))
      )}
    </svg>
  );
}

export function TenBlock({ size = 60, animated = false }) {
  const width = Math.max(14, Math.round(size * 0.26));
  return (
    <svg
      width={width}
      height={size}
      viewBox="0 0 24 108"
      style={animated ? { animation: 'bounceIn 0.25s ease' } : {}}
      role="img"
      aria-label="ten rod block (10)"
    >
      <defs>
        <linearGradient id="tRod" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
      </defs>
      {/* 3D shadow edge */}
      <rect x="5" y="5" width="16" height="100" rx="4" fill="#14532d" />
      {/* Rod face */}
      <rect x="2" y="2" width="16" height="100" rx="4" fill="url(#tRod)" stroke="#86efac" strokeWidth="1.2" />
      {Array.from({ length: 10 }, (_, i) => (
        <rect
          key={i}
          x="4"
          y={i * 9.4 + 4.5}
          width="12"
          height="7.6"
          rx="1.5"
          fill={i % 2 === 0 ? 'rgba(255,255,255,0.24)' : 'rgba(187,247,208,0.16)'}
          stroke="rgba(15,23,42,0.25)"
          strokeWidth="0.5"
        />
      ))}
    </svg>
  );
}

export function OneBlock({ size = 20, animated = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 26 26"
      style={animated ? { animation: 'bounceIn 0.22s ease' } : {}}
      role="img"
      aria-label="one unit cube (1)"
    >
      <defs>
        <linearGradient id="oCube" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="20" height="20" rx="4" fill="#92400e" />
      <rect x="1.5" y="1.5" width="20" height="20" rx="4" fill="url(#oCube)" stroke="#fef08a" strokeWidth="1.2" />
      <rect x="4.5" y="4.5" width="8" height="4" rx="1.5" fill="rgba(255,255,255,0.35)" />
    </svg>
  );
}

const OBJECT_META = {
  'stickers':      { emoji: '⭐', color: '#f59e0b' },
  'marbles':       { emoji: '🔮', color: '#38bdf8' },
  'library books': { emoji: '📘', color: '#60a5fa' },
  'stamps':        { emoji: '✉️', color: '#f472b6' },
  'seashells':     { emoji: '🐚', color: '#fbbf24' },
  'toy cars':      { emoji: '🚗', color: '#f87171' },
  'postcards':     { emoji: '🏞️', color: '#34d399' },
  'beads':         { emoji: '📿', color: '#c084fc' },
  'biscuits':      { emoji: '🍪', color: '#fb923c' },
  'trading cards': { emoji: '🃏', color: '#a78bfa' },
};

export function ObjectItemVisual({ objectName, hundreds = 0, tens = 0, ones = 0 }) {
  const meta = OBJECT_META[objectName];
  if (!meta) return <BlockSet hundreds={hundreds} tens={tens} ones={ones} size={42} />;

  return (
    <div className="block-vis object-vis">
      {hundreds > 0 && (
        <div className="block-vis-group">
          <div className="block-vis-items">
            {Array.from({ length: hundreds }, (_, i) => (
              <div key={i} className="obj-box-100" title="Box of 100">
                <span className="obj-box-badge">100</span>
                <span className="obj-box-emoji">{meta.emoji}</span>
              </div>
            ))}
          </div>
          <span className="block-vis-label">Boxes of 100 ({hundreds})</span>
        </div>
      )}
      {tens > 0 && (
        <div className="block-vis-group">
          <div className="block-vis-items">
            {Array.from({ length: tens }, (_, i) => (
              <div key={i} className="obj-pack-10" title="Pack of 10">
                <span className="obj-pack-emoji">{meta.emoji}</span>
                <span className="obj-pack-badge">10</span>
              </div>
            ))}
          </div>
          <span className="block-vis-label">Packs of 10 ({tens})</span>
        </div>
      )}
      {ones > 0 && (
        <div className="block-vis-group">
          <div className="block-vis-items">
            {Array.from({ length: ones }, (_, i) => (
              <div key={i} className="obj-single-1" title="Single (1)">
                <span>{meta.emoji}</span>
              </div>
            ))}
          </div>
          <span className="block-vis-label">Singles ({ones})</span>
        </div>
      )}
    </div>
  );
}

// Renders a group of H/T/O blocks for a given number
export function BlockSet({ hundreds = 0, tens = 0, ones = 0, size = 44 }) {
  return (
    <div className="block-vis">
      {hundreds > 0 && (
        <div className="block-vis-group">
          <div className="block-vis-items">
            {Array.from({ length: hundreds }, (_, i) => <HundredBlock key={i} size={size} />)}
          </div>
          <span className="block-vis-label">Hundreds ({hundreds})</span>
        </div>
      )}
      {tens > 0 && (
        <div className="block-vis-group">
          <div className="block-vis-items">
            {Array.from({ length: tens }, (_, i) => <TenBlock key={i} size={size} />)}
          </div>
          <span className="block-vis-label">Tens ({tens})</span>
        </div>
      )}
      {ones > 0 && (
        <div className="block-vis-group">
          <div className="block-vis-items">
            {Array.from({ length: Math.min(ones, 9) }, (_, i) => <OneBlock key={i} size={20} />)}
          </div>
          <span className="block-vis-label">Ones ({ones})</span>
        </div>
      )}
    </div>
  );
}
