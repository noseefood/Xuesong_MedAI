import UltrasoundScan from './UltrasoundScan';

export default function ResearchStatement() {
  return (
    <section className="research-focus" aria-labelledby="focus-title">
      <div>
        <p className="eyebrow flex items-center gap-3 text-accent">
          <svg width="38" height="16" viewBox="0 0 38 16" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" aria-hidden>
            <path d="M1 8h6q1 0 1.6-2t1.5 3.8T12 7c.8-7 1.4-7 2.4 1s1.65 8 2.3 1 1.3-7 2-1 1.2 5 2 .3 1.3-3.7 2-.3 1.3 1.9 1.9.4 1.4-.4 2.1-.4H37" />
          </svg>
          Research focus
        </p>
        <h2 id="focus-title" className="font-serif font-[465] text-primary">
          Intelligent Robotic Ultrasound Systems
        </h2>
        <p className="focus-description">
          I develop perception, planning, and learning methods for <span className="whitespace-nowrap">ultrasound-guided</span> imaging and intervention.
        </p>
      </div>
      <UltrasoundScan />
    </section>
  );
}
