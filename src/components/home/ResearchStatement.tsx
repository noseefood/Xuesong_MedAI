import { withBasePath } from '@/lib/utils';
import UltrasoundScan from './UltrasoundScan';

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
          I develop perception, planning, and learning methods for <span className="whitespace-nowrap">ultrasound-guided</span> imaging and intervention.
        </p>
      </div>
      <figure className="robot-sketch">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img width={640} height={585} decoding="async"
          src={withBasePath('icons/robotic-ultrasound.webp')}
          alt="A Franka Research 3 arm with an ultrasound probe mounted to its wrist." />
        <UltrasoundScan />
      </figure>
    </section>
  );
}
