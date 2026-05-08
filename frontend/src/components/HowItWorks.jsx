import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    number: '01',
    title: 'Upload Image',
    desc: 'Drag & drop or select any jewellery photograph. Our system accepts JPG, PNG, WEBP — from rings to necklaces, bangles to earrings.',
    detail: 'Supports images up to 20MB. No equipment needed.',
    icon: (
      <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10">
        <rect x="5" y="10" width="30" height="22" rx="1" stroke="currentColor" strokeWidth="1" />
        <path d="M5 16h30" stroke="currentColor" strokeWidth="0.5" opacity="0.4" />
        <path d="M20 10V4M17 7l3-3 3 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="13" cy="23" r="3" stroke="currentColor" strokeWidth="1" />
        <path d="M5 32l9-7 6 5 4-3 11 5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'AI Analysis',
    desc: 'Our computer vision model dissects the image — analyzing spectral signatures, hallmark patterns, surface geometry, and metallic composition.',
    detail: 'Trained on 2M+ jewellery samples worldwide.',
    icon: (
      <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10">
        <circle cx="20" cy="20" r="12" stroke="currentColor" strokeWidth="1" />
        <circle cx="20" cy="20" r="6" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" />
        <path d="M20 8v4M20 28v4M8 20h4M28 20h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="20" cy="20" r="2" fill="currentColor" />
        <path d="M14 14l2 2M24 24l2 2M26 14l-2 2M14 26l2-2" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'CAED Report',
    desc: 'Receive a comprehensive data card: metal category, karat purity percentage, estimated weight, and a market-calibrated value range.',
    detail: 'Exportable JSON. Shareable PDF reports coming soon.',
    icon: (
      <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10">
        <rect x="8" y="4" width="24" height="32" rx="1" stroke="currentColor" strokeWidth="1" />
        <path d="M14 12h12M14 18h12M14 24h8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M24 28l3 3 5-5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export default function HowItWorks() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hiw-label', {
        opacity: 0, x: -30, duration: 0.8,
        scrollTrigger: { trigger: '.hiw-label', start: 'top 85%' },
      });
      gsap.from('.hiw-heading', {
        opacity: 0, y: 50, duration: 1.2, ease: 'power4.out',
        scrollTrigger: { trigger: '.hiw-heading', start: 'top 80%' },
      });

      gsap.from('.step-item', {
        opacity: 0, x: -40, stagger: 0.25, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: '.step-item', start: 'top 80%' },
      });

      // Animate the progress line
      gsap.from('.progress-line', {
        scaleY: 0,
        transformOrigin: 'top center',
        duration: 1.5,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.progress-line',
          start: 'top 80%',
          end: 'bottom 20%',
          scrub: 1,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-40 px-6 overflow-hidden" id="how-it-works">
      <div className="absolute right-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-gold-500/15 to-transparent" />

      <div className="max-w-6xl mx-auto">
        <div className="hiw-label flex items-center gap-4 mb-8">
          <div className="w-8 h-px bg-gold-500" />
          <span className="text-gold-500 text-xs tracking-[0.3em] uppercase font-body">Process</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between mb-20">
          <h2 className="hiw-heading font-display text-[clamp(2.5rem,5.5vw,4.5rem)] text-white/90 font-light leading-tight italic max-w-lg">
            Three steps to
            <br />
            <span className="gold-shimmer">certainty.</span>
          </h2>
          <p className="font-body text-white/30 text-sm max-w-xs leading-relaxed tracking-wide mt-6 md:mt-0">
            The entire flow takes under 30 seconds from upload to certified result.
          </p>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Vertical line */}
          <div className="hidden md:block absolute left-16 top-8 bottom-8 w-px">
            <div className="progress-line w-full h-full bg-gradient-to-b from-gold-500 via-gold-500/40 to-transparent" />
          </div>

          <div className="flex flex-col gap-0">
            {steps.map((step, i) => (
              <div
                key={step.number}
                className="step-item group relative flex flex-col md:flex-row gap-8 md:gap-16 py-14 border-b border-white/5 hover:border-gold-500/15 transition-colors duration-500 last:border-0"
              >
                {/* Number + icon circle */}
                <div className="flex-shrink-0 md:w-32 flex md:flex-col items-center md:items-center gap-4">
                  <div className="relative w-8 h-8 rounded-full border border-gold-500/40 flex items-center justify-center bg-obsidian z-10 group-hover:border-gold-500 group-hover:bg-gold-500/10 transition-all duration-500">
                    <div className="w-2 h-2 rounded-full bg-gold-500/60 group-hover:bg-gold-500 transition-colors duration-300" />
                  </div>
                  <span className="font-mono text-xs text-gold-500/40 tracking-widest group-hover:text-gold-500/70 transition-colors duration-300">
                    {step.number}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-1 grid md:grid-cols-2 gap-8 items-start">
                  <div>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="text-gold-500/60 group-hover:text-gold-500 transition-colors duration-500">
                        {step.icon}
                      </div>
                      <h3 className="font-display text-2xl md:text-3xl text-white/80 font-light italic group-hover:text-white transition-colors duration-300">
                        {step.title}
                      </h3>
                    </div>
                    <p className="font-body text-white/35 text-base leading-relaxed tracking-wide">
                      {step.desc}
                    </p>
                  </div>

                  <div className="md:pl-8 md:border-l border-white/5">
                    <div className="inline-flex items-center gap-2 px-4 py-2 border border-gold-500/15 mb-4">
                      <div className="w-1 h-1 rounded-full bg-gold-500/60" />
                      <span className="text-gold-500/60 text-xs tracking-[0.2em] uppercase font-mono">Detail</span>
                    </div>
                    <p className="font-body text-white/25 text-sm leading-relaxed tracking-wide">
                      {step.detail}
                    </p>
                  </div>
                </div>

                {/* Hover accent */}
                <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gold-500 scale-y-0 group-hover:scale-y-100 origin-top transition-transform duration-500" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
