import { useRef, useState, useSyncExternalStore } from "react";
import {
  Download,
  ExternalLink,
  Maximize2,
  Minus,
  Plus,
  X,
} from "lucide-react";
import { trackEvent } from "@/lib/analytics";

// Choose native PDF iframe only inside the fullscreen modal on wide fine-pointer screens.
const wideScreen = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";
function subscribe(notify: () => void) {
  const query = window.matchMedia(wideScreen);
  query.addEventListener?.("change", notify);
  return () => query.removeEventListener?.("change", notify);
}
function canEmbed() {
  return (
    window.matchMedia(wideScreen).matches && navigator.pdfViewerEnabled === true
  );
}
const outline =
  "inline-flex min-h-10 sm:min-h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:text-primary";
const primary =
  "inline-flex min-h-10 sm:min-h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-bright";
const preview = "/resume-preview.png";

export function ResumeViewer({
  pdf,
  compact = false,
}: {
  pdf: string;
  compact?: boolean;
}) {
  const desktop = useSyncExternalStore(subscribe, canEmbed, () => false);
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [zoom, setZoom] = useState(100);
  const modal = useRef<HTMLDialogElement>(null);
  const pane = useRef<HTMLDivElement>(null);

  function expand() {
    trackEvent("resume_view", { source: "resume_modal" });
    if (!modal.current?.showModal) {
      window.open(pdf, "_blank", "noopener,noreferrer");
      return;
    }
    setZoom(100);
    setExpanded(true);
    modal.current.showModal();
  }
  function fit() {
    setZoom(100);
    pane.current?.scrollTo(0, 0);
  }

  const openPdf = (
    <a
      href={pdf}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackEvent("resume_view", { source: "resume_viewer_pdf" })}
      className={outline}
    >
      <ExternalLink className="size-3.5" aria-hidden="true" />
      Open PDF
    </a>
  );
  const download = (
    <a
      href={pdf}
      download="shahad-pathan-resume.pdf"
      onClick={() => trackEvent("resume_download", { source: "resume_viewer" })}
      className={primary}
    >
      <Download className="size-3.5" aria-hidden="true" />
      Download
    </a>
  );
  const unavailable = (
    <div
      role="status"
      className="flex flex-wrap items-center justify-center gap-3 p-5 text-sm text-muted-foreground"
    >
      Preview unavailable. {openPdf}
    </div>
  );

  function fullDocumentView() {
    if (desktop) {
      return (
        <iframe
          src={pdf + "#toolbar=1&navpanes=0"}
          loading="eager"
          title="Fullscreen Resume View"
          className="block size-full border-0 bg-white"
        />
      );
    }
    if (failed) return unavailable;
    return (
      <img
        src={preview}
        alt="Shahad Pathan's resume, page 1 of 1. Open the PDF for selectable text."
        width={1632}
        height={2112}
        loading="eager"
        decoding="async"
        onError={() => setFailed(true)}
        className="block h-auto max-w-none bg-white"
        style={{ width: zoom + "%" }}
      />
    );
  }

  return (
    <>
      <div
        className={
          compact
            ? "group relative mx-auto w-full max-w-[330px] overflow-hidden rounded-2xl border border-border bg-surface p-2 shadow-sm transition-colors hover:border-primary/45 sm:max-w-[350px]"
            : "group relative mx-auto mt-4 w-full max-w-[420px] overflow-hidden rounded-2xl border border-border bg-surface p-2.5 shadow-sm transition-colors hover:border-primary/45"
        }
      >
        {failed ? (
          unavailable
        ) : (
          <button
            type="button"
            onClick={expand}
            aria-label="Open fullscreen resume preview"
            className="relative block w-full cursor-zoom-in overflow-hidden rounded-xl bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <img
              src={preview}
              alt="Shahad Pathan's resume preview — click to enlarge"
              width={1632}
              height={2112}
              loading="lazy"
              decoding="async"
              onError={() => setFailed(true)}
              className="block h-auto w-full bg-white"
            />
            <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-3 pb-3 pt-8 text-xs font-medium text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
              <Maximize2 className="size-3.5" aria-hidden="true" />
              Click to expand
            </span>
          </button>
        )}

        <div className="mt-2 flex items-center justify-between gap-2 px-1">
          <span className="text-[11px] font-medium text-meta">
            {desktop ? "Click to inspect full PDF" : "Tap to zoom"}
          </span>
          {(desktop || !failed) && (
            <button
              type="button"
              onClick={expand}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-primary transition-colors hover:bg-surface-2"
            >
              <Maximize2 className="size-3" aria-hidden="true" />
              Expand
            </button>
          )}
        </div>
      </div>

      <dialog
        ref={modal}
        aria-label="Shahad Pathan resume preview"
        onClose={() => setExpanded(false)}
        className="fixed inset-0 m-0 h-dvh w-full max-h-none max-w-none overflow-hidden border-0 bg-background p-2 text-foreground backdrop:bg-black/80 sm:p-5"
        style={{
          paddingTop: "max(0.5rem, env(safe-area-inset-top))",
          paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))",
        }}
      >
        <div className="flex h-full min-h-0 flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="hidden font-display font-semibold md:block">
              Shahad Pathan — Resume
            </span>
            <div className="flex flex-wrap gap-2">
              {openPdf}
              {download}
            </div>
            <button
              type="button"
              onClick={() => modal.current?.close()}
              aria-label="Close resume preview"
              className={outline}
            >
              <X className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Close</span>
            </button>
          </div>
          {!desktop && !failed && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                className={outline}
                disabled={zoom <= 100}
                onClick={() => setZoom(zoom - 50)}
                aria-label="Zoom out"
              >
                <Minus className="size-4" />
              </button>
              <output className="min-w-14 text-center text-sm font-medium text-muted-foreground">
                {zoom}%
              </output>
              <button
                type="button"
                className={outline}
                disabled={zoom >= 350}
                onClick={() => setZoom(zoom + 50)}
                aria-label="Zoom in"
              >
                <Plus className="size-4" />
              </button>
              <button type="button" className={outline} onClick={fit}>
                Fit width
              </button>
            </div>
          )}
          <div
            ref={pane}
            tabIndex={0}
            role="region"
            aria-label="Resume page"
            className="min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain rounded-lg border border-border bg-surface-2"
          >
            {expanded && fullDocumentView()}
          </div>
        </div>
      </dialog>
    </>
  );
}
