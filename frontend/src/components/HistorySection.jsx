import { useMemo, useState } from 'react';
import { downloadJewelryExport, fetchJewelryHistory } from '../utils/api';

function today() {
  return new Date().toISOString().slice(0, 10);
}

function formatDate(value) {
  if (!value) return '-';
  return new Date(value).toLocaleString();
}

function countExtractedFields(record) {
  const data = record.extracted_data || {};
  return Object.values(data).filter((value) => {
    if (value === undefined || value === null || value === '') return false;
    if (Array.isArray(value)) return value.length > 0;
    return true;
  }).length;
}

export default function HistorySection() {
  const [dateFrom, setDateFrom] = useState(today());
  const [dateTo, setDateTo] = useState(today());
  const [records, setRecords] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState('');

  const rangeLabel = useMemo(() => {
    if (dateFrom && dateTo) return `${dateFrom} to ${dateTo}`;
    if (dateFrom) return `From ${dateFrom}`;
    if (dateTo) return `Until ${dateTo}`;
    return 'All dates';
  }, [dateFrom, dateTo]);

  const loadHistory = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchJewelryHistory({ dateFrom, dateTo });
      setRecords(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.message || 'Failed to load previous extractions.');
    } finally {
      setIsLoading(false);
    }
  };

  const exportExcel = async () => {
    setIsExporting(true);
    setError('');
    try {
      await downloadJewelryExport({ dateFrom, dateTo });
    } catch (err) {
      setError(err.message || 'Failed to export Excel file.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <section className="relative py-32 px-6 overflow-hidden" id="history">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-8 h-px bg-gold-500" />
          <span className="text-gold-500 text-xs tracking-[0.3em] uppercase font-body">Archive</span>
        </div>

        <div className="grid lg:grid-cols-[1fr_420px] gap-10 items-end mb-12">
          <div>
            <h2 className="font-display text-[clamp(2.3rem,5vw,4rem)] text-white/90 font-light leading-tight italic mb-4">
              Previous
              <br />
              <span className="gold-shimmer">extractions.</span>
            </h2>
            <p className="font-body text-white/30 text-base tracking-wide max-w-xl">
              Choose a date range to view old extracted records and download every detail in one Excel file.
            </p>
          </div>

          <div className="border border-white/10 bg-white/[0.02] p-6">
            <div className="grid sm:grid-cols-2 gap-4 mb-5">
              <label className="block">
                <span className="block font-mono text-white/30 text-xs tracking-[0.18em] uppercase mb-2">From</span>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full bg-obsidian border border-white/10 px-4 py-3 text-white/70 font-mono text-sm outline-none focus:border-gold-500/60"
                />
              </label>
              <label className="block">
                <span className="block font-mono text-white/30 text-xs tracking-[0.18em] uppercase mb-2">To</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full bg-obsidian border border-white/10 px-4 py-3 text-white/70 font-mono text-sm outline-none focus:border-gold-500/60"
                />
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <button
                onClick={loadHistory}
                disabled={isLoading}
                className="py-3 border border-gold-500/40 text-gold-500 text-xs tracking-[0.2em] uppercase font-body hover:bg-gold-500 hover:text-obsidian transition-all duration-300 disabled:opacity-40"
              >
                {isLoading ? 'Loading...' : 'View Data'}
              </button>
              <button
                onClick={exportExcel}
                disabled={isExporting}
                className="py-3 bg-gold-500 text-obsidian text-xs tracking-[0.2em] uppercase font-body font-medium hover:bg-gold-300 transition-all duration-300 disabled:opacity-40"
              >
                {isExporting ? 'Exporting...' : 'Download Excel'}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="border border-red-500/20 bg-red-500/5 px-5 py-4 mb-6">
            <p className="font-body text-red-200/80 text-sm">{error}</p>
          </div>
        )}

        <div className="border border-white/10 bg-charcoal overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <p className="font-mono text-gold-500 text-xs tracking-[0.2em] uppercase">{rangeLabel}</p>
            <p className="font-mono text-white/25 text-xs">{total} records</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse">
              <thead>
                <tr className="bg-white/[0.03]">
                  {['Date', 'Status', 'Source', 'Confidence', 'File', 'Extracted Fields', 'Details'].map((header) => (
                    <th key={header} className="px-5 py-3 text-left font-mono text-white/30 text-xs tracking-[0.16em] uppercase">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-5 py-10 text-center font-body text-white/35 text-sm">
                      Select a date range and click View Data.
                    </td>
                  </tr>
                ) : (
                  records.map((record) => (
                    <tr key={record.id} className="border-t border-white/5 align-top">
                      <td className="px-5 py-4 font-mono text-white/45 text-xs">{formatDate(record.created_at)}</td>
                      <td className="px-5 py-4 font-body text-white/65 text-sm">{record.status}</td>
                      <td className="px-5 py-4 font-body text-white/65 text-sm">{record.source}</td>
                      <td className="px-5 py-4 font-body text-white/65 text-sm">{Math.round((record.confidence_score || 0) * 100)}%</td>
                      <td className="px-5 py-4 font-mono text-white/45 text-xs break-all">{record.image_filename}</td>
                      <td className="px-5 py-4 font-body text-white/65 text-sm">{countExtractedFields(record)}</td>
                      <td className="px-5 py-4">
                        <details>
                          <summary className="cursor-pointer font-mono text-gold-500/70 text-xs tracking-[0.16em] uppercase">View JSON</summary>
                          <pre className="mt-3 max-h-72 overflow-auto bg-black/25 border border-white/10 p-4 font-mono text-xs text-white/55 whitespace-pre-wrap">
                            {JSON.stringify(record.extracted_data || {}, null, 2)}
                          </pre>
                        </details>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
