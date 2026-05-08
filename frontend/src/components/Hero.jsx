import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export default function Hero() {
  const sectionRef = useRef(null);
  const headlineRef = useRef(null);
  const subRef = useRef(null);
  const ctaRef = useRef(null);
  const orbRef = useRef(null);
  const orb2Ref = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.3 });

      // Orb animations
      gsap.to(orbRef.current, {
        x: 30, y: -20, duration: 8, repeat: -1, yoyo: true, ease: 'sine.inOut',
      });
      gsap.to(orb2Ref.current, {
        x: -25, y: 15, duration: 10, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 2,
      });

      // Text entrance
      tl.from('.hero-badge', { opacity: 0, y: 20, duration: 0.8, ease: 'power3.out' })
        .from('.hero-line-1', { opacity: 0, y: 60, duration: 1.2, ease: 'power4.out' }, '-=0.4')
        .from('.hero-line-2', { opacity: 0, y: 60, duration: 1.2, ease: 'power4.out' }, '-=0.9')
        .from('.hero-sub', { opacity: 0, y: 30, duration: 0.9, ease: 'power3.out' }, '-=0.7')
        .from('.hero-cta', { opacity: 0, y: 20, duration: 0.8, ease: 'power3.out' }, '-=0.5')
        .from('.hero-stats', { opacity: 0, y: 20, stagger: 0.1, duration: 0.7, ease: 'power3.out' }, '-=0.4');
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const scrollToTool = () => {
    document.getElementById('tool')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      id="hero"
    >
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(212,175,55,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(212,175,55,0.5) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Gradient orbs */}
      <div
        ref={orbRef}
        className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(212,175,55,0.07) 0%, transparent 70%)',
          transform: 'translate(-50%, -50%)',
        }}
      />
      <div
        ref={orb2Ref}
        className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(212,175,55,0.05) 0%, transparent 70%)',
          transform: 'translate(50%, 50%)',
        }}
      />

      {/* Decorative corner lines */}
      <div className="absolute top-24 left-10 w-12 h-12 border-l border-t border-gold-500/20" />
      <div className="absolute top-24 right-10 w-12 h-12 border-r border-t border-gold-500/20" />
      <div className="absolute bottom-24 left-10 w-12 h-12 border-l border-b border-gold-500/20" />
      <div className="absolute bottom-24 right-10 w-12 h-12 border-r border-b border-gold-500/20" />

      {/* Content */}
      <div className="relative z-10 text-center max-w-5xl mx-auto px-6">
        {/* Badge */}
        <div className="hero-badge inline-flex items-center gap-3 mb-10 px-5 py-2 border border-gold-500/20 rounded-none">
          <span className="w-1.5 h-1.5 rounded-full bg-gold-500 animate-pulse" />
          <span className="text-gold-500 text-xs tracking-[0.3em] uppercase font-body font-light">
            AI-Powered Jewellery Intelligence
          </span>
        </div>

        {/* Headline */}
        <h1 className="font-display font-light leading-[1.05] mb-8">
          <div className="hero-line-1 text-[clamp(3rem,8vw,7rem)] text-white/90 italic">
            Precision Jewellery
          </div>
          <div className="hero-line-2 text-[clamp(3rem,8vw,7rem)] gold-shimmer">
            Analysis
          </div>
          <div className="hero-line-1 text-[clamp(1.5rem,3.5vw,3rem)] text-white/40 font-light tracking-widest mt-2 not-italic">
            Powered by Artificial Intelligence
          </div>
        </h1>

        {/* Sub */}
        <p className="hero-sub font-body font-light text-white/40 text-lg max-w-xl mx-auto mb-12 leading-relaxed tracking-wide">
          Upload any jewellery image. Receive instant CAED extraction — 
          type, karat purity, weight, and certified estimated value.
        </p>

        {/* CTA Row */}
        <div className="hero-cta flex items-center justify-center gap-6 mb-20">
          <button
            onClick={scrollToTool}
            className="group relative px-10 py-4 bg-gold-500 text-obsidian text-sm tracking-[0.2em] uppercase font-body font-medium overflow-hidden transition-all duration-300 hover:shadow-[0_0_40px_rgba(212,175,55,0.4)]"
          >
            <span className="relative z-10">Analyze Jewellery</span>
            <div className="absolute inset-0 bg-gold-300 translate-x-full group-hover:translate-x-0 transition-transform duration-300" />
          </button>

          <button
            onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
            className="flex items-center gap-3 text-white/40 text-sm tracking-[0.15em] uppercase font-body hover:text-gold-500 transition-colors duration-300"
          >
            <span>See how it works</span>
            <div className="w-8 h-px bg-current" />
          </button>
        </div>

        {/* Stats row */}
        <div className="flex items-center justify-center gap-12 flex-wrap">
          {[
            { value: '99.2%', label: 'Purity Accuracy' },
            { value: '<3s', label: 'Analysis Time' },
            { value: '50K+', label: 'Items Analyzed' },
            { value: '22K', label: 'Max Karat Support' },
          ].map(({ value, label }) => (
            <div key={label} className="hero-stats text-center">
              <div className="font-display text-2xl text-gold-500 font-light">{value}</div>
              <div className="text-white/30 text-xs tracking-[0.2em] uppercase font-body mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 text-white/20">
        <span className="text-xs tracking-[0.3em] uppercase font-body">Scroll</span>
        <div className="w-px h-12 bg-gradient-to-b from-gold-500/40 to-transparent" />
      </div>
    </section>
  );
}
