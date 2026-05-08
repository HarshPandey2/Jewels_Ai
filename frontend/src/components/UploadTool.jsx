import { useRef, useState, useCallback, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function fileKey(file) {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

export default function UploadTool({ onAnalyze, isLoading }) {
  const sectionRef = useRef(null);
  const dropZoneRef = useRef(null);
  const fileInputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [dragCount, setDragCount] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.tool-label', {
        opacity: 0, x: -30, duration: 0.8,
        scrollTrigger: { trigger: '.tool-label', start: 'top 85%' },
      });
      gsap.from('.tool-heading', {
        opacity: 0, y: 50, duration: 1.2, ease: 'power4.out',
        scrollTrigger: { trigger: '.tool-heading', start: 'top 80%' },
      });
      gsap.from('.upload-zone-wrap', {
        opacity: 0, y: 40, scale: 0.97, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: '.upload-zone-wrap', start: 'top 80%' },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [previews]);

  const handleFiles = useCallback((selectedFiles) => {
    const imageFiles = Array.from(selectedFiles || []).filter((file) => file.type.startsWith('image/'));
    if (imageFiles.length === 0) return;

    setFiles((current) => {
      const existing = new Set(current.map(fileKey));
      return [...current, ...imageFiles.filter((file) => !existing.has(fileKey(file)))];
    });

    setPreviews((current) => {
      const existing = new Set(current.map((preview) => preview.key));
      const next = imageFiles
        .filter((file) => !existing.has(fileKey(file)))
        .map((file) => ({
          key: fileKey(file),
          name: file.name,
          size: file.size,
          type: file.type,
          url: URL.createObjectURL(file),
        }));
      return [...current, ...next];
    });
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragCount(0);
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const onDragEnter = (e) => {
    e.preventDefault();
    setDragCount((count) => count + 1);
    setIsDragging(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    setDragCount((count) => {
      const next = count - 1;
      if (next === 0) setIsDragging(false);
      return next;
    });
  };

  const onDragOver = (e) => e.preventDefault();

  const removeFile = (key) => {
    setFiles((current) => current.filter((file) => fileKey(file) !== key));
    setPreviews((current) => {
      const removed = current.find((preview) => preview.key === key);
      if (removed) URL.revokeObjectURL(removed.url);
      return current.filter((preview) => preview.key !== key);
    });
  };

  const clearFiles = () => {
    previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    setFiles([]);
    setPreviews([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = () => {
    if (files.length > 0 && !isLoading) {
      onAnalyze(files);
    }
  };

  const totalSizeMb = files.reduce((sum, file) => sum + file.size, 0) / 1024 / 1024;

  return (
    <section ref={sectionRef} className="relative py-40 px-6 overflow-hidden" id="tool">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gold-500/[0.02] to-transparent pointer-events-none" />

      <div className="max-w-5xl mx-auto">
        <div className="tool-label flex items-center gap-4 mb-8">
          <div className="w-8 h-px bg-gold-500" />
          <span className="text-gold-500 text-xs tracking-[0.3em] uppercase font-body">Analysis Tool</span>
        </div>

        <h2 className="tool-heading font-display text-[clamp(2.5rem,5.5vw,4.5rem)] text-white/90 font-light leading-tight italic mb-4">
          Upload your
          <br />
          <span className="gold-shimmer">jewellery images.</span>
        </h2>
        <p className="font-body text-white/30 text-base tracking-wide mb-16 max-w-lg">
          Drag and drop one image or a full batch. Each image will be extracted and shown separately.
        </p>

        <div className="upload-zone-wrap">
          <div
            ref={dropZoneRef}
            className={`relative border-2 border-dashed transition-all duration-300 cursor-pointer group ${
              isDragging
                ? 'border-gold-500 bg-gold-500/5'
                : 'border-white/10 hover:border-gold-500/40 hover:bg-white/[0.02]'
            }`}
            style={{ minHeight: files.length > 0 ? '220px' : '340px' }}
            onDrop={onDrop}
            onDragEnter={onDragEnter}
            onDragLeave={onDragLeave}
            onDragOver={onDragOver}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />

            <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center">
              <div className={`w-20 h-20 mb-8 flex items-center justify-center border transition-all duration-300 ${
                isDragging ? 'border-gold-500 bg-gold-500/10' : 'border-white/10 group-hover:border-gold-500/30'
              }`}>
                <svg viewBox="0 0 40 40" fill="none" className={`w-9 h-9 transition-colors duration-300 ${isDragging ? 'text-gold-500' : 'text-white/20 group-hover:text-gold-500/50'}`}>
                  <path d="M20 28V12M14 18l6-6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M8 32h24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>

              <p className={`font-display text-2xl italic font-light mb-3 transition-colors duration-300 ${
                isDragging ? 'text-gold-500' : 'text-white/30 group-hover:text-white/50'
              }`}>
                {isDragging ? 'Release to add images' : files.length > 0 ? 'Add more images' : 'Drop jewellery images here'}
              </p>
              <p className="font-body text-white/20 text-sm tracking-wide">
                or <span className="text-gold-500/60">click to browse</span> - JPG, PNG, WEBP
              </p>

              <div className="absolute top-4 left-4 w-6 h-6 border-l border-t border-gold-500/20" />
              <div className="absolute top-4 right-4 w-6 h-6 border-r border-t border-gold-500/20" />
              <div className="absolute bottom-4 left-4 w-6 h-6 border-l border-b border-gold-500/20" />
              <div className="absolute bottom-4 right-4 w-6 h-6 border-r border-b border-gold-500/20" />
            </div>
          </div>

          {files.length > 0 && (
            <div className="mt-8 grid lg:grid-cols-[1fr_320px] gap-6">
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {previews.map((preview, index) => (
                  <div key={preview.key} className="relative border border-white/10 bg-white/[0.02] overflow-hidden">
                    <div className="aspect-[4/3] relative">
                      <img src={preview.url} alt={preview.name} className="absolute inset-0 w-full h-full object-cover" />
                      <div className="absolute left-3 top-3 px-2 py-1 bg-obsidian/80 border border-white/10 font-mono text-white/55 text-xs">
                        {index + 1}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(preview.key)}
                        disabled={isLoading}
                        className="absolute top-3 right-3 w-8 h-8 bg-obsidian/80 border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:border-white/30 transition-all duration-200 disabled:opacity-40"
                      >
                        <svg viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                          <path d="M6 6l8 8M14 6l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                        </svg>
                      </button>
                    </div>
                    <div className="p-3">
                      <p className="font-mono text-white/35 text-xs truncate">{preview.name}</p>
                      <p className="font-mono text-white/20 text-xs">{(preview.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-8 border border-white/5 bg-white/[0.02]">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-2 h-2 rounded-full bg-gold-500 animate-pulse" />
                  <span className="text-gold-500 text-xs tracking-[0.2em] uppercase font-body">Ready for Batch</span>
                </div>

                <h3 className="font-display text-2xl text-white/80 font-light italic mb-3">
                  {files.length} image{files.length === 1 ? '' : 's'} selected
                </h3>
                <p className="font-body text-white/30 text-sm leading-relaxed tracking-wide">
                  Each image will be uploaded to the backend and processed one after another.
                </p>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center justify-between text-sm border-b border-white/5 pb-2">
                    <span className="font-mono text-white/25 text-xs tracking-wider uppercase">Total Files</span>
                    <span className="font-mono text-white/50 text-xs">{files.length}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm border-b border-white/5 pb-2">
                    <span className="font-mono text-white/25 text-xs tracking-wider uppercase">Total Size</span>
                    <span className="font-mono text-white/50 text-xs">{totalSizeMb.toFixed(2)} MB</span>
                  </div>
                </div>

                <div className="space-y-3 mt-8">
                  <button
                    onClick={handleAnalyze}
                    disabled={isLoading}
                    className="w-full py-4 bg-gold-500 text-obsidian text-sm tracking-[0.2em] uppercase font-body font-medium hover:bg-gold-300 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-[0_0_40px_rgba(212,175,55,0.3)]"
                  >
                    {isLoading ? 'Analyzing...' : `Analyze ${files.length} Image${files.length === 1 ? '' : 's'}`}
                  </button>
                  <button
                    onClick={clearFiles}
                    disabled={isLoading}
                    className="w-full py-3 border border-white/10 text-white/30 text-sm tracking-[0.15em] uppercase font-body hover:border-white/20 hover:text-white/50 transition-all duration-300 disabled:opacity-40"
                  >
                    Clear Queue
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
