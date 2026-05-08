import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import Cursor from './components/Cursor';
import AdminLogin from './components/AdminLogin';
import Nav from './components/Nav';
import Hero from './components/Hero';
import StorySection from './components/StorySection';
import HowItWorks from './components/HowItWorks';
import UploadTool from './components/UploadTool';
import ProcessingSection from './components/ProcessingSection';
import ResultsSection from './components/ResultsSection';
import HistorySection from './components/HistorySection';
import Footer from './components/Footer';

// API imports — preserves existing backend logic
import { analyzeJewellery, getAuthToken, mockAnalyzeJewellery, verifyAdminSession } from './utils/api';

gsap.registerPlugin(ScrollTrigger);

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(getAuthToken()));
  const [isCheckingAuth, setIsCheckingAuth] = useState(Boolean(getAuthToken()));
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [batchProgress, setBatchProgress] = useState({ processed: 0, total: 0, currentFile: '' });
  const appRef = useRef(null);

  useEffect(() => {
    if (!getAuthToken()) return;

    let active = true;
    verifyAdminSession()
      .then((isValid) => {
        if (!active) return;
        setIsAuthenticated(isValid);
      })
      .catch(() => {
        if (!active) return;
        setIsAuthenticated(false);
      })
      .finally(() => {
        if (!active) return;
        setIsCheckingAuth(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Initialize Lenis smooth scroll
  useEffect(() => {
    if (!isAuthenticated) return undefined;

    let lenis;
    import('lenis').then(({ default: Lenis }) => {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        smoothWheel: true,
      });

      lenis.on('scroll', ScrollTrigger.update);

      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }).catch(() => {
      // Lenis failed to load — graceful fallback
    });

    return () => {
      if (lenis) lenis.destroy();
    };
  }, [isAuthenticated]);

  // Core API logic — DO NOT MODIFY
  const handleAnalyze = async (imageFiles) => {
    const files = Array.isArray(imageFiles) ? imageFiles : [imageFiles];
    if (files.length === 0) return;

    setIsLoading(true);
    setResults(null);
    setError(null);
    setBatchProgress({ processed: 0, total: files.length, currentFile: files[0]?.name || '' });

    // Scroll to processing section
    setTimeout(() => {
      document.getElementById('processing')?.scrollIntoView({ behavior: 'smooth' });
    }, 200);

    try {
      const completed = [];

      for (const [index, file] of files.entries()) {
        setBatchProgress({ processed: index, total: files.length, currentFile: file.name });
        const data = USE_MOCK
          ? await mockAnalyzeJewellery(file)
          : await analyzeJewellery(file);
        completed.push(data);
        setBatchProgress({ processed: index + 1, total: files.length, currentFile: file.name });
      }

      setResults(completed);

      // Scroll to results
      setTimeout(() => {
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
      }, 400);
    } catch (err) {
      setError(err.message || 'Analysis failed. Please try again.');
      console.error('KaratPlus API error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResults(null);
    setError(null);
    setBatchProgress({ processed: 0, total: 0, currentFile: '' });
    document.getElementById('tool')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (isCheckingAuth) {
    return (
      <div className="auth-screen min-h-screen bg-obsidian text-white flex items-center justify-center">
        <p className="font-mono text-gold-500 text-xs tracking-[0.3em] uppercase">Checking admin session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AdminLogin onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div ref={appRef} className="relative bg-obsidian min-h-screen">
      {/* Noise overlay */}
      <div className="noise-overlay" />

      {/* Custom cursor */}
      <Cursor />

      {/* Navigation */}
      <Nav />

      {/* Main content */}
      <main>
        <Hero />

        <div className="gold-rule mx-6 md:mx-20" />

        <StorySection />

        <div className="gold-rule mx-6 md:mx-20" />

        <HowItWorks />

        <div className="gold-rule mx-6 md:mx-20" />

        <UploadTool onAnalyze={handleAnalyze} isLoading={isLoading} />

        {/* Processing animation */}
        <div id="processing">
          <ProcessingSection isLoading={isLoading} progress={batchProgress} />
        </div>

        {/* Error state */}
        {error && !isLoading && (
          <div className="max-w-2xl mx-auto px-6 py-12 text-center">
            <div className="glass-card p-10 border-red-500/20">
              <p className="font-display text-2xl text-white/60 italic mb-3">Analysis Failed</p>
              <p className="font-body text-white/30 text-sm mb-8 tracking-wide">{error}</p>
              <button
                onClick={handleReset}
                className="px-8 py-3 border border-gold-500/30 text-gold-500 text-xs tracking-[0.2em] uppercase font-body hover:bg-gold-500 hover:text-obsidian transition-all duration-300"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Results */}
        {results && !isLoading && (
          <>
            <div className="gold-rule mx-6 md:mx-20" />
            <ResultsSection results={results} onReset={handleReset} />
          </>
        )}

        <div className="gold-rule mx-6 md:mx-20" />

        <HistorySection />
      </main>

      <Footer />
    </div>
  );
}
