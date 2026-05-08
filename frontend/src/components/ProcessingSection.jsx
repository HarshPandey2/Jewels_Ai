import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

const STAGES = [
  { label: 'Initializing vision model...', duration: 700 },
  { label: 'Analyzing metal composition...', duration: 900 },
  { label: 'Detecting hallmarks & stamps...', duration: 800 },
  { label: 'Calculating structural weight...', duration: 700 },
  { label: 'Calibrating market value...', duration: 600 },
  { label: 'Generating CAED report...', duration: 500 },
];

export default function ProcessingSection({ isLoading, progress: batchProgress = { processed: 0, total: 0, currentFile: '' } }) {
  const sectionRef = useRef(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      setStageIndex(0);
      setProgress(0);
      return;
    }

    // Animate entrance
    gsap.from(sectionRef.current, {
      opacity: 0, y: 30, duration: 0.6, ease: 'power3.out',
    });

    // Cycle through stages
    let idx = 0;
    let prog = 0;

    const advanceStage = () => {
      if (idx < STAGES.length - 1) {
        idx++;
        setStageIndex(idx);
      }
    };

    let elapsed = 0;
    const total = STAGES.reduce((s, st) => s + st.duration, 0);
    const interval = setInterval(() => {
      elapsed += 60;
      prog = Math.min((elapsed / total) * 100, 95);
      setProgress(Math.round(prog));
    }, 60);

    let stageTimeout = 0;
    STAGES.forEach((stage, i) => {
      stageTimeout += stage.duration;
      setTimeout(advanceStage, stageTimeout);
    });

    return () => {
      clearInterval(interval);
    };
  }, [isLoading]);

  if (!isLoading) return null;

  return (
    <section
      ref={sectionRef}
      className="relative py-24 px-6"
      id="processing"
    >
      <div className="max-w-2xl mx-auto text-center">
        {/* Animated ring */}
        <div className="relative w-24 h-24 mx-auto mb-12">
          <svg className="w-full h-full -rotate-90 animate-spin" style={{ animationDuration: '3s' }} viewBox="0 0 96 96">
            <circle cx="48" cy="48" r="40" fill="none" stroke="rgba(212,175,55,0.1)" strokeWidth="2" />
            <circle
              cx="48" cy="48" r="40" fill="none"
              stroke="#D4AF37" strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="251"
              strokeDashoffset={251 - (251 * progress) / 100}
              style={{ transition: 'stroke-dashoffset 0.3s ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-mono text-gold-500 text-sm">{progress}%</span>
          </div>
        </div>

        {/* Stage label */}
        <div className="mb-4 h-8 flex items-center justify-center">
          <p
            key={stageIndex}
            className="font-display text-xl text-white/60 italic font-light"
            style={{ animation: 'resultSlideIn 0.5s ease forwards' }}
          >
            {STAGES[stageIndex]?.label}
          </p>
        </div>

        {batchProgress.total > 0 && (
          <div className="mb-8">
            <p className="font-display text-2xl text-gold-500 italic font-light">
              {batchProgress.processed} processed of {batchProgress.total}
            </p>
            {batchProgress.currentFile && (
              <p className="font-mono text-white/25 text-xs tracking-wider mt-3 truncate">
                Current: {batchProgress.currentFile}
              </p>
            )}
          </div>
        )}

        {/* Dots */}
        <div className="flex items-center justify-center gap-2 mb-12">
          <div className="load-dot w-1.5 h-1.5 rounded-full bg-gold-500" />
          <div className="load-dot w-1.5 h-1.5 rounded-full bg-gold-500" />
          <div className="load-dot w-1.5 h-1.5 rounded-full bg-gold-500" />
        </div>

        {/* Stage indicators */}
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {STAGES.map((stage, i) => (
            <div
              key={i}
              className={`w-8 h-0.5 transition-all duration-500 ${
                i <= stageIndex ? 'bg-gold-500' : 'bg-white/10'
              }`}
            />
          ))}
        </div>

        <p className="font-body text-white/20 text-xs tracking-[0.2em] uppercase mt-6">
          Please wait while the backend extracts your jewellery data
        </p>
      </div>
    </section>
  );
}
