import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

const fieldConfig = [
  { key: 'type', label: 'Jewellery Type', description: 'Category and style classification', accent: true },
  { key: 'purity', label: 'Metal Purity', description: 'Karat grade and purity' },
  { key: 'weight', label: 'Estimated Weight', description: 'Extracted metal weight' },
  { key: 'estimated_value', label: 'Stone / Dimensions', description: 'Stone summary or dimensions', accent: true },
  { key: 'confidence', label: 'AI Confidence', description: 'Model certainty score', render: (v) => `${v}%` },
  { key: 'metal_composition', label: 'Composition', description: 'Detected metal options' },
];

const hiddenDetailKeys = new Set(['metal_weights', 'gem_details', 'diamonds']);

function titleize(key) {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .replace(/\bGm\b/g, 'g')
    .replace(/\bCt\b/g, 'ct')
    .replace(/\bMm\b/g, 'mm');
}

function isPresent(value) {
  return value !== undefined && value !== null && value !== '' && !(Array.isArray(value) && value.length === 0);
}

function formatDetailValue(value) {
  if (Array.isArray(value)) return `${value.length} item${value.length === 1 ? '' : 's'}`;
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'object' && value !== null) return JSON.stringify(value);
  return String(value);
}

function DetailTable({ title, items, columns }) {
  if (!Array.isArray(items) || items.length === 0) return null;

  const tableColumns = columns || Array.from(
    items.reduce((keys, item) => {
      Object.keys(item || {}).forEach((key) => keys.add(key));
      return keys;
    }, new Set())
  );

  return (
    <div className="border border-white/10 bg-charcoal overflow-hidden">
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-4">
        <p className="font-mono text-gold-500 text-xs tracking-[0.2em] uppercase">{title}</p>
        <span className="font-mono text-white/25 text-xs">{items.length} rows</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse">
          <thead>
            <tr className="bg-white/[0.03]">
              {tableColumns.map((column) => (
                <th key={column} className="px-5 py-3 text-left font-mono text-white/30 text-xs tracking-[0.16em] uppercase">
                  {titleize(column)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={index} className="border-t border-white/5">
                {tableColumns.map((column) => (
                  <td key={column} className="px-5 py-3 font-body text-white/65 text-sm">
                    {isPresent(item?.[column]) ? formatDetailValue(item[column]) : '-'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ResultReport({ result, index, total }) {
  const rawRecord = result.raw_record || {};
  const extractedData = rawRecord.extracted_data || result.extracted_data || {};
  const detailEntries = Object.entries(extractedData)
    .filter(([key, value]) => !hiddenDetailKeys.has(key) && isPresent(value));
  const rawJson = JSON.stringify(rawRecord.id ? rawRecord : result, null, 2);
  const title = rawRecord.image_filename || result.analysis_id || `Image ${index + 1}`;

  return (
    <article className="result-report border-t border-white/10 pt-12 first:border-t-0 first:pt-0">
      {total > 1 && (
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
          <div>
            <p className="font-mono text-gold-500 text-xs tracking-[0.25em] uppercase">Image {index + 1} of {total}</p>
            <h3 className="font-display text-3xl text-white/85 font-light italic mt-2 break-all">{title}</h3>
          </div>
          <p className="font-mono text-white/25 text-xs tracking-wider">{result.status || rawRecord.status}</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/5 mb-px">
        {fieldConfig.map(({ key, label, description, accent, render }) => {
          const value = result[key];
          if (!isPresent(value)) return null;

          return (
            <div
              key={key}
              className={`result-card-item group relative p-8 transition-all duration-500 hover:z-10 ${
                accent
                  ? 'bg-charcoal hover:bg-gradient-to-br hover:from-gold-500/10 hover:to-charcoal'
                  : 'bg-charcoal hover:bg-graphite'
              }`}
            >
              <div className="flex items-start justify-between mb-6">
                <span className="text-gold-500/40 text-xl group-hover:text-gold-500/70 transition-colors duration-300">◇</span>
                {accent && <div className="w-1.5 h-1.5 rounded-full bg-gold-500/30 group-hover:bg-gold-500 transition-colors duration-300" />}
              </div>

              <p className="font-mono text-white/20 text-xs tracking-[0.2em] uppercase mb-2">{label}</p>
              <p className="font-display text-2xl text-white/85 font-light italic group-hover:text-white transition-colors duration-300 mb-2 break-words">
                {render ? render(value) : value}
              </p>
              <p className="font-body text-white/20 text-xs tracking-wide">{description}</p>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
            </div>
          );
        })}
      </div>

      {result.hallmark_detected !== undefined && (
        <div className={`flex items-center gap-4 px-6 py-4 mb-12 border ${
          result.hallmark_detected
            ? 'border-gold-500/25 bg-gold-500/5'
            : 'border-white/10 bg-white/[0.02]'
        }`}>
          <span className="text-xl">{result.hallmark_detected ? '✓' : '○'}</span>
          <p className="font-body text-sm text-white/60 tracking-wide">
            {result.hallmark_detected
              ? 'Structured data was extracted successfully'
              : 'Manual verification recommended'}
          </p>
        </div>
      )}

      <div className="result-details mb-12">
        <div className="mb-6">
          <p className="font-mono text-gold-500 text-xs tracking-[0.25em] uppercase mb-3">Extracted Details</p>
          <h3 className="font-display text-3xl text-white/85 font-light italic">Data read from this image</h3>
        </div>

        {detailEntries.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/5 mb-6">
            {detailEntries.map(([key, value]) => (
              <div key={key} className="bg-charcoal p-5">
                <p className="font-mono text-white/25 text-xs tracking-[0.18em] uppercase mb-2">{titleize(key)}</p>
                <p className="font-body text-white/75 text-base break-words">{formatDetailValue(value)}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-white/10 bg-white/[0.02] px-6 py-5 mb-6">
            <p className="font-body text-white/45 text-sm">No structured fields were extracted. Manual review is recommended.</p>
          </div>
        )}

        <div className="space-y-6">
          <DetailTable title="Metal Weights" items={extractedData.metal_weights} columns={['metal', 'grams', 'dwt']} />
          <DetailTable title="Gem Details" items={extractedData.gem_details || extractedData.diamonds} columns={['gem', 'shape', 'size', 'count', 'weight', 'carat']} />
        </div>

        <details className="mt-6 border border-white/10 bg-black/20">
          <summary className="cursor-pointer px-5 py-4 font-mono text-white/45 text-xs tracking-[0.2em] uppercase hover:text-gold-500 transition-colors">
            Raw JSON
          </summary>
          <pre className="max-h-[420px] overflow-auto border-t border-white/10 p-5 font-mono text-xs leading-relaxed text-white/55 whitespace-pre-wrap">
            {rawJson}
          </pre>
        </details>
      </div>
    </article>
  );
}

export default function ResultsSection({ results, onReset }) {
  const sectionRef = useRef(null);
  const reports = Array.isArray(results) ? results : [results].filter(Boolean);

  useEffect(() => {
    if (reports.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.from('.result-header', { opacity: 0, y: 30, duration: 0.8, ease: 'power3.out' });
      gsap.from('.result-card-item', { opacity: 0, y: 30, stagger: 0.05, duration: 0.7, ease: 'power3.out', delay: 0.3 });
      gsap.from('.result-footer', { opacity: 0, y: 20, duration: 0.6, ease: 'power3.out', delay: 0.9 });
    }, sectionRef);

    return () => ctx.revert();
  }, [reports.length]);

  if (reports.length === 0) return null;

  const batchJson = JSON.stringify(reports.map((result) => result.raw_record || result), null, 2);
  const firstId = reports[0]?.analysis_id || Date.now();

  const copyResults = () => {
    navigator.clipboard.writeText(batchJson).catch(() => {});
  };

  const exportJSON = () => {
    const blob = new Blob([batchJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `karatplus-${reports.length > 1 ? 'batch' : firstId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section ref={sectionRef} className="relative py-40 px-6 overflow-hidden" id="results">
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, rgba(212,175,55,0.04) 0%, transparent 70%)' }}
      />

      <div className="max-w-5xl mx-auto">
        <div className="result-header text-center mb-20">
          <div className="inline-flex items-center gap-3 px-5 py-2 border border-gold-500/25 mb-8">
            <div className="w-2 h-2 rounded-full bg-gold-500" />
            <span className="text-gold-500 text-xs tracking-[0.3em] uppercase font-body">Analysis Complete</span>
          </div>
          <h2 className="font-display text-[clamp(2.5rem,5.5vw,4.5rem)] text-white/90 font-light italic leading-tight">
            {reports.length} Report{reports.length === 1 ? '' : 's'}
            <br />
            <span className="gold-shimmer">Generated.</span>
          </h2>
        </div>

        <div className="space-y-16">
          {reports.map((result, index) => (
            <ResultReport key={result.analysis_id || index} result={result} index={index} total={reports.length} />
          ))}
        </div>

        <div className="result-footer flex flex-col sm:flex-row items-center justify-between gap-6 pt-8 border-t border-white/5">
          <div className="flex items-center gap-4">
            <button
              onClick={copyResults}
              className="flex items-center gap-2 px-5 py-3 border border-white/10 text-white/40 text-xs tracking-[0.2em] uppercase font-body hover:border-gold-500/30 hover:text-gold-500/70 transition-all duration-300"
            >
              Copy Data
            </button>
            <button
              onClick={exportJSON}
              className="flex items-center gap-2 px-5 py-3 border border-white/10 text-white/40 text-xs tracking-[0.2em] uppercase font-body hover:border-gold-500/30 hover:text-gold-500/70 transition-all duration-300"
            >
              Export JSON
            </button>
          </div>

          <button
            onClick={onReset}
            className="px-8 py-3 border border-gold-500/30 text-gold-500 text-xs tracking-[0.2em] uppercase font-body hover:bg-gold-500 hover:text-obsidian transition-all duration-300"
          >
            Analyze Another
          </button>
        </div>

        <p className="font-body text-white/15 text-xs tracking-wide text-center mt-10 leading-relaxed">
          KaratPlus provides AI-assisted estimates. Results are indicative and may vary from certified appraisals.
          Always verify with a licensed professional for transaction purposes.
        </p>
      </div>
    </section>
  );
}
