import { useEffect, useRef, useState } from 'react';

export default function Nav() {
  const navRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${
        scrolled ? 'py-4 glass-card border-b' : 'py-7 bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-3 group"
        >
          <div className="w-7 h-7 border border-gold-500 rotate-45 flex items-center justify-center group-hover:bg-gold-500 transition-all duration-300">
            <div className="w-2 h-2 bg-gold-500 group-hover:bg-obsidian transition-colors duration-300" />
          </div>
          <span className="font-display text-xl tracking-widest text-gold-500 font-light">
            KARAT<span className="text-white">PLUS</span>
          </span>
        </button>

        {/* Links */}
        <div className="hidden md:flex items-center gap-10">
          {[
            { label: 'How It Works', id: 'how-it-works' },
            { label: 'Analyze', id: 'tool' },
            { label: 'Archive', id: 'history' },
            { label: 'Results', id: 'results' },
          ].map(({ label, id }) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="font-body text-sm tracking-[0.2em] text-white/50 hover:text-gold-500 transition-colors duration-300 uppercase hover-underline"
            >
              {label}
            </button>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={() => scrollTo('tool')}
          className="hidden md:flex items-center gap-2 px-5 py-2.5 border border-gold-500/40 text-gold-500 text-xs tracking-[0.2em] uppercase font-body hover:bg-gold-500 hover:text-obsidian transition-all duration-300"
        >
          Start Analysis
          <span className="text-base">→</span>
        </button>
      </div>
    </nav>
  );
}
