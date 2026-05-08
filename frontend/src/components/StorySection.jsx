import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function StorySection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.story-label', {
        opacity: 0, x: -30, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: '.story-label', start: 'top 85%' },
      });

      gsap.from('.story-heading', {
        opacity: 0, y: 50, duration: 1.2, ease: 'power4.out',
        scrollTrigger: { trigger: '.story-heading', start: 'top 80%' },
      });

      gsap.from('.story-text', {
        opacity: 0, y: 30, stagger: 0.2, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: '.story-text', start: 'top 80%' },
      });

      gsap.from('.problem-card', {
        opacity: 0, y: 40, stagger: 0.15, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: '.problem-card', start: 'top 80%' },
      });

      gsap.from('.solution-block', {
        opacity: 0, scale: 0.95, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: '.solution-block', start: 'top 80%' },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const problems = [
    {
      icon: '⏳',
      title: 'Time-Intensive',
      desc: 'Manual appraisals take days. Scheduling, waiting, re-evaluations — the process is painfully slow.',
    },
    {
      icon: '⚖️',
      title: 'Human Error',
      desc: 'Visual inspection varies between appraisers. Subjective assessments lead to inconsistent valuations.',
    },
    {
      icon: '💸',
      title: 'High Costs',
      desc: 'Professional appraisal fees eat into margins. Small businesses cannot afford frequent re-evaluations.',
    },
  ];

  return (
    <section ref={sectionRef} className="relative py-40 px-6 overflow-hidden" id="story">
      {/* Side decoration */}
      <div className="absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-gold-500/20 to-transparent" />

      <div className="max-w-6xl mx-auto">
        {/* Label */}
        <div className="story-label flex items-center gap-4 mb-8">
          <div className="w-8 h-px bg-gold-500" />
          <span className="text-gold-500 text-xs tracking-[0.3em] uppercase font-body">The Problem</span>
        </div>

        {/* Heading */}
        <h2 className="story-heading font-display text-[clamp(2.5rem,6vw,5rem)] text-white/90 font-light leading-tight mb-8 max-w-3xl italic">
          Jewellery Appraisal
          <br />
          <span className="text-white/30 not-italic">is broken.</span>
        </h2>

        {/* Intro text */}
        <p className="story-text font-body font-light text-white/40 text-lg max-w-2xl leading-relaxed mb-4 tracking-wide">
          The global jewellery market trades trillions annually — yet most evaluation 
          still relies on human eyes, manual testing, and days of waiting.
        </p>
        <p className="story-text font-body font-light text-white/40 text-lg max-w-2xl leading-relaxed mb-20 tracking-wide">
          Inaccurate karat readings. Under-valued heirlooms. Over-priced fakes. 
          The system fails buyers and sellers alike.
        </p>

        {/* Problem cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-24">
          {problems.map(({ icon, title, desc }) => (
            <div
              key={title}
              className="problem-card glass-card p-8 group hover:border-gold-500/25 transition-colors duration-500"
            >
              <div className="text-3xl mb-5">{icon}</div>
              <h3 className="font-display text-xl text-white/80 font-light mb-3">{title}</h3>
              <p className="font-body text-white/35 text-sm leading-relaxed tracking-wide">{desc}</p>
            </div>
          ))}
        </div>

        {/* Solution pivot */}
        <div className="solution-block relative p-12 border border-gold-500/15 bg-gradient-to-br from-gold-500/5 to-transparent overflow-hidden">
          <div className="absolute top-0 left-0 w-20 h-20 border-l border-t border-gold-500/30" />
          <div className="absolute bottom-0 right-0 w-20 h-20 border-r border-b border-gold-500/30" />

          <div className="flex items-center gap-4 mb-6">
            <div className="w-8 h-px bg-gold-500" />
            <span className="text-gold-500 text-xs tracking-[0.3em] uppercase font-body">The Solution</span>
          </div>

          <h3 className="font-display text-[clamp(2rem,4vw,3.5rem)] text-white font-light italic mb-6 leading-tight">
            KaratPlus brings machine intelligence<br />
            <span className="gold-shimmer">to every appraisal.</span>
          </h3>

          <p className="font-body font-light text-white/40 text-lg max-w-2xl leading-relaxed tracking-wide">
            Our AI analyzes jewellery images with surgical precision — detecting metal type, 
            karat purity, structural weight, and market-calibrated value estimates. 
            In under three seconds. From anywhere in the world.
          </p>
        </div>
      </div>
    </section>
  );
}
