export const MOODS = ['Happy', 'Calm', 'Low', 'Irritable', 'Anxious', 'Tired', 'Tender'];

const ink = '#2A1018';
const line = { fill: 'none', stroke: ink, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };

const FACES = {
  Happy: (
    <>
      <circle cx="18.5" cy="29" r="1.8" fill={ink} />
      <circle cx="29.5" cy="29" r="1.8" fill={ink} />
      <path d="M19.5 34.5 Q24 39 28.5 34.5" {...line} />
    </>
  ),
  Calm: (
    <>
      <path d="M15.5 29 Q18.5 26 21.5 29" {...line} />
      <path d="M26.5 29 Q29.5 26 32.5 29" {...line} />
      <path d="M21 35 Q24 37.2 27 35" {...line} />
    </>
  ),
  Low: (
    <>
      <circle cx="18.5" cy="30" r="1.8" fill={ink} />
      <circle cx="29.5" cy="30" r="1.8" fill={ink} />
      <path d="M20 37 Q24 33.5 28 37" {...line} />
      <path d="M33 32 q1.8 2.6 0 3.8 q-1.8 -1.2 0 -3.8z" fill="#8FD0F2" />
    </>
  ),
  Irritable: (
    <>
      <path d="M15.5 25.5 L21 27.8" {...line} />
      <path d="M32.5 25.5 L27 27.8" {...line} />
      <circle cx="18.5" cy="30.5" r="1.6" fill={ink} />
      <circle cx="29.5" cy="30.5" r="1.6" fill={ink} />
      <path d="M19.5 37 L22 35.8 L26 37.4 L28.5 36.2" {...line} />
    </>
  ),
  Anxious: (
    <>
      <circle cx="18.5" cy="29" r="3.2" fill="#FBEFE3" />
      <circle cx="29.5" cy="29" r="3.2" fill="#FBEFE3" />
      <circle cx="18.8" cy="29.4" r="1.4" fill={ink} />
      <circle cx="29.2" cy="29.4" r="1.4" fill={ink} />
      <path d="M19.5 36.5 q1.6 -2 3.2 0 t3.2 0 t3.2 0" {...line} />
    </>
  ),
  Tired: (
    <>
      <path d="M15.5 30 H21.5" {...line} />
      <path d="M26.5 30 H32.5" {...line} />
      <ellipse cx="24" cy="36.2" rx="1.8" ry="2.2" fill={ink} />
    </>
  ),
  Tender: (
    <>
      <ellipse cx="14.8" cy="33" rx="2.6" ry="1.7" fill="#FF8FA8" />
      <ellipse cx="33.2" cy="33" rx="2.6" ry="1.7" fill="#FF8FA8" />
      <circle cx="19" cy="29" r="1.8" fill={ink} />
      <circle cx="29" cy="29" r="1.8" fill={ink} />
      <path d="M21 34.5 Q24 37 27 34.5" {...line} />
    </>
  )
};

export function Cherry({ mood, size = 38 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" focusable="false">
      <path d="M24 16 C24 10 28 6 35 5" fill="none" stroke="#5E9E55" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M35 5 C39 2 44 4 45 8 C41 10 37 9 35 5Z" fill="#6FB466" />
      <circle cx="24" cy="30" r="14" fill="#D3263F" />
      <ellipse cx="18.5" cy="23.5" rx="3.4" ry="2" fill="#fff" opacity=".38" transform="rotate(-35 18.5 23.5)" />
      {FACES[mood] || FACES.Calm}
    </svg>
  );
}

export function Drop({ size = 20, fill = 'currentColor', dashed = false, stroke }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <path
        d="M12 3 C12 3 5 11 5 15.5 a7 7 0 0 0 14 0 C19 11 12 3 12 3Z"
        fill={dashed ? 'none' : fill}
        stroke={dashed ? stroke || fill : 'none'}
        strokeWidth="2"
        strokeDasharray={dashed ? '3 3' : undefined}
      />
    </svg>
  );
}

export function Flower({ size = 14, petal = '#F7CBD6', core = '#C8203F' }) {
  return (
    <svg viewBox="-12 -12 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <g fill={petal}>
        {[0, 72, 144, 216, 288].map((r) => (
          <ellipse key={r} cx="0" cy="-6" rx="3.6" ry="5.6" transform={`rotate(${r})`} />
        ))}
      </g>
      <circle r="3" fill={core} />
    </svg>
  );
}

export function Petal({ size = 18, fill = '#F7CBD6', style }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" style={style}>
      <path d="M12 2 C17 6 18 13 12 22 C6 13 7 6 12 2Z" fill={fill} />
    </svg>
  );
}

export function Ribbon({ height = 40 }) {
  return (
    <svg viewBox="0 0 28 64" width={height * 0.44} height={height} aria-hidden="true" focusable="false">
      <path d="M0 0H28V64L14 52L0 64Z" fill="var(--period)" />
    </svg>
  );
}
