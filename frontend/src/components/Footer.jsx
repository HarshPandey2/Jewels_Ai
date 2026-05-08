export default function Footer() {
  return (
    <footer className="relative py-20 px-6 border-t border-white/5">
      <div className="max-w-6xl mx-auto">
        <div className="gold-rule mb-12" />

        <div className="flex flex-col md:flex-row items-start justify-between gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-6 h-6 border border-gold-500 rotate-45 flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-gold-500" />
              </div>
              <span className="font-display text-lg tracking-widest text-gold-500 font-light">
                KARAT<span className="text-white">PLUS</span>
              </span>
            </div>
            <p className="font-body text-white/20 text-sm tracking-wide max-w-xs leading-relaxed">
              AI-powered jewellery intelligence. Precision analysis for the modern age.
            </p>
          </div>

          {/* Links */}
          <div className="flex gap-16">
            <div>
              <p className="font-mono text-white/20 text-xs tracking-[0.2em] uppercase mb-4">Product</p>
              <div className="flex flex-col gap-3">
                {['How It Works', 'Analyze', 'Results', 'API Docs'].map(item => (
                  <span key={item} className="font-body text-white/30 text-sm hover:text-gold-500/70 transition-colors duration-300 cursor-pointer hover-underline">
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="font-mono text-white/20 text-xs tracking-[0.2em] uppercase mb-4">Legal</p>
              <div className="flex flex-col gap-3">
                {['Privacy', 'Terms', 'Disclaimer'].map(item => (
                  <span key={item} className="font-body text-white/30 text-sm hover:text-gold-500/70 transition-colors duration-300 cursor-pointer hover-underline">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="gold-rule mt-12 mb-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-mono text-white/15 text-xs tracking-[0.15em]">
            © 2025 KaratPlus. All rights reserved.
          </p>
          <p className="font-mono text-white/10 text-xs tracking-wider">
            AI estimates are indicative only.
          </p>
        </div>
      </div>
    </footer>
  );
}
