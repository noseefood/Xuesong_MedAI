// A curved-array ultrasound sector with a few depth marks and layered echoes.
// The paths are static SVG in the exported page. Their ink follows the theme.
function UltrasoundSector() {
  const traces = Array.from({ length: 31 }, (_, i) => {
    const y = 52 + i * 5;
    const rise = Math.round(120 * Math.sin(i / 5)) / 10;
    return (
      <path key={i} d={`M-12 ${y - 24} Q30 ${y - 34 + rise} 78 ${y - 3}
        T162 ${y + rise} T250 ${y - 16}`} />
    );
  });

  return (
    <svg viewBox="0 0 242 224" fill="none" stroke="currentColor" aria-hidden="true" className="sector">
      <defs>
        <clipPath id="fan">
          <path d="M101 43 Q121 56 141 43 L224 170 Q121 238 18 170 Z" />
        </clipPath>
      </defs>
      <g strokeWidth="1.3">
        <path d="M104 31 Q121 42 138 31 M101 36 Q121 49 141 36" />
        <path d="M101 43 Q121 56 141 43 L224 170 Q121 238 18 170 Z" />
      </g>
      <g clipPath="url(#fan)">
        <path d="M101 43 Q121 56 141 43 L224 170 Q121 238 18 170 Z" fill="currentColor" fillOpacity=".06" />
        <g opacity=".32" strokeWidth=".65">
          {Array.from({ length: 15 }, (_, i) => (
            <path key={i} d="M121 7V217" transform={`rotate(${(i - 7) * 42 / 10} 121 11)`} />
          ))}
        </g>
        <g strokeWidth="1.1" opacity=".8">{traces}</g>
        <path d="M0 94 Q44 84 78 111 T162 116 T250 92" strokeWidth="2" />
      </g>
      <g strokeWidth="1.15">
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} d={`M${148 + 7.8 * i} ${44 + 12 * i} l${i % 5 === 0 ? '9 -6' : '4.5 -3'}`} />
        ))}
        <path d="M31 74h14m-7-7v14m140 102h16m-8-8v16" opacity=".7" />
      </g>
    </svg>
  );
}

export default function ResearchStatement() {
  return (
    <section className="research-focus" aria-labelledby="focus-title">
      <div>
        <p className="eyebrow flex items-center gap-3 text-accent">
          <span className="h-px w-7 bg-current" aria-hidden /> Research focus
        </p>
        <h2 id="focus-title" className="font-serif font-medium text-primary">
          Intelligent Robotic Ultrasound Systems
        </h2>
        <p className="focus-description">
          I develop perception, planning, and learning methods for ultrasound-guided imaging and intervention.
        </p>
      </div>
      <UltrasoundSector />
    </section>
  );
}
