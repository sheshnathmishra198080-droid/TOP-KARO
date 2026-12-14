import React, { useEffect, useState } from 'react';
import {
  X,
  Download,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  AlertTriangle,
  Flag,
  Loader2,
  FileText,
  ExternalLink,
  Smartphone,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function PdfViewerModal() {
  const { pdfModal, closePdf, openReportModal } = useApp();
  const [zoom, setZoom] = useState(100);
  const [fullscreen, setFullscreen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [pageNum, setPageNum] = useState(1);
  const [forceInlineMobile, setForceInlineMobile] = useState(false);

  const isMobileBrowser =
    typeof navigator !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

  useEffect(() => {
    if (!pdfModal) return;
    setLoading(true);
    setLoadError(false);
    setZoom(100);
    setPageNum(1);
    setForceInlineMobile(false);

    const onKey = (e) => {
      if (e.key === 'Escape') closePdf();
    };
    window.addEventListener('keydown', onKey);

    // Ensure loading spinner never freezes if browser handles PDF natively or skips onLoad
    const timer = setTimeout(() => setLoading(false), 1400);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [pdfModal]);

  if (!pdfModal) return null;

  const viewerSrc = `${pdfModal.url}#page=${pageNum}&zoom=${zoom}`;
  const showMobileFallback = isMobileBrowser && !forceInlineMobile;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Integrated PDF Viewer"
    >
      <div
        className={`bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden transition-all ${
          fullscreen ? 'w-full h-full rounded-none' : 'w-full max-w-5xl h-[90vh] rounded-2xl'
        }`}
      >
        {/* Top Toolbar */}
        <div className="bg-navy-900 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-700">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-5 h-5 text-sky-400 shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm font-bold truncate">{pdfModal.title}</h3>
              {pdfModal.attribution && (
                <p className="text-[11px] text-sky-200/80 truncate">{pdfModal.attribution}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {!showMobileFallback && (
              <>
                <div className="hidden sm:flex items-center gap-1 bg-navy-800 rounded-lg px-2 py-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setPageNum((p) => Math.max(1, p - 1))}
                    className="px-1.5 py-0.5 hover:bg-navy-700 rounded"
                    title="Previous page"
                  >
                    Prev
                  </button>
                  <span className="px-1.5 text-slate-300">Pg {pageNum}</span>
                  <button
                    type="button"
                    onClick={() => setPageNum((p) => p + 1)}
                    className="px-1.5 py-0.5 hover:bg-navy-700 rounded"
                    title="Next page"
                  >
                    Next
                  </button>
                </div>

                <div className="flex items-center gap-1 bg-navy-800 rounded-lg px-1.5 py-1">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(60, z - 15))}
                    className="p-1 hover:bg-navy-700 rounded"
                    aria-label="Zoom out"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono px-1">{zoom}%</span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(200, z + 15))}
                    className="p-1 hover:bg-navy-700 rounded"
                    aria-label="Zoom in"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => setFullscreen((f) => !f)}
              className="p-2 rounded-lg bg-navy-800 hover:bg-navy-700"
              aria-label={fullscreen ? 'Exit full screen' : 'Full screen'}
            >
              {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <a
              href={pdfModal.downloadUrl || `${pdfModal.url}?download=1`}
              download
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-electric-600 hover:bg-electric-500 text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </a>

            <button
              type="button"
              onClick={() =>
                openReportModal({
                  type: 'broken_link',
                  targetUrl: pdfModal.url,
                  resourceId: pdfModal.resourceId || null,
                })
              }
              title="Report issue with this PDF"
              className="p-2 rounded-lg bg-navy-800 hover:bg-amber-600/30 text-amber-300"
            >
              <Flag className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={closePdf}
              aria-label="Close PDF viewer"
              className="p-2 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-200 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Viewer Body */}
        <div className="relative flex-1 bg-slate-100 dark:bg-slate-950 overflow-auto flex items-center justify-center">
          {showMobileFallback ? (
            <div className="max-w-md w-full mx-4 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 p-6 text-center space-y-4 shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-electric-50 dark:bg-electric-600/20 text-electric-600 dark:text-sky-300 flex items-center justify-center mx-auto">
                <Smartphone className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-extrabold text-navy-900 dark:text-white">
                  Mobile PDF Ready
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Android &amp; mobile browsers open PDFs fastest in your device’s native PDF reader. Tap below to open or download <strong>{pdfModal.title}</strong>.
                </p>
              </div>
              <div className="flex flex-col gap-2.5">
                <a
                  href={pdfModal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-sm font-bold"
                >
                  <ExternalLink className="w-4 h-4" /> Open PDF in Mobile Reader
                </a>
                <a
                  href={pdfModal.downloadUrl || `${pdfModal.url}?download=1`}
                  download
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 dark:bg-navy-800 text-white text-sm font-bold"
                >
                  <Download className="w-4 h-4" /> Download PDF to Device
                </a>
                <button
                  type="button"
                  onClick={() => setForceInlineMobile(true)}
                  className="text-xs font-semibold text-electric-600 dark:text-sky-400 hover:underline pt-1"
                >
                  Try Inline Preview Inside Page Instead
                </button>
              </div>
            </div>
          ) : (
            <>
              {loading && !loadError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100/90 dark:bg-navy-950/90 z-10 gap-2 pointer-events-none">
                  <Loader2 className="w-8 h-8 text-electric-600 animate-spin" />
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Loading PDF document...</p>
                </div>
              )}

              {loadError ? (
                <div className="max-w-md text-center p-6 space-y-3">
                  <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    Unable to render inline PDF preview on this browser
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    You can open or download the PDF directly below.
                  </p>
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <a
                      href={pdfModal.downloadUrl || `${pdfModal.url}?download=1`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-electric-600 text-white text-sm font-semibold"
                    >
                      <Download className="w-4 h-4" /> Download PDF
                    </a>
                    <a
                      href={pdfModal.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold"
                    >
                      Open Direct <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ) : (
                <div
                  className="w-full h-full transition-transform origin-top"
                  style={{ transform: zoom !== 100 ? `scale(${zoom / 100})` : undefined }}
                >
                  <iframe
                    title={pdfModal.title}
                    src={viewerSrc}
                    className="w-full h-full border-0 bg-white"
                    onLoad={() => setLoading(false)}
                    onError={() => {
                      setLoading(false);
                      setLoadError(true);
                    }}
                  />
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer bar */}
        <div className="bg-slate-50 dark:bg-navy-950 px-4 py-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>TOP KARO Integrated PDF Viewer</span>
          <a
            href={pdfModal.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-electric-600 dark:text-sky-400 font-semibold hover:underline inline-flex items-center gap-1"
          >
            Open in standalone tab <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
