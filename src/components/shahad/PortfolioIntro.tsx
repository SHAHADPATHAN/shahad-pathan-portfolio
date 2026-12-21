'use client'
import { useEffect, useRef, useState } from 'react'
import { playShahadIntro } from './ShahadIntro.mjs'

/** Render once as a sibling of the home page. Keep the actual page mounted. */
export default function PortfolioIntro() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const skip = useRef<HTMLButtonElement>(null)
  const [finished, setFinished] = useState(false)
  useEffect(() => {
    const el = canvas.current
    if (!el || finished) return
    const panel = el.parentElement
    if (!panel) return
    const exit = () => {
      panel.style.visibility = 'hidden'
      setFinished(true)
    }
    // Don't cover a direct hash link (e.g. /#projects).
    if (window.location.hash) {
      exit()
      return
    }
    let dispose: (() => void) | undefined
    try {
      panel.style.visibility = 'visible'
      dispose = playShahadIntro(el, {
        skipButton: skip.current,
        removeOnFinish: true,
        replay: true,
        onFinish: exit,
      })
    } catch {
      exit()
      return
    }
    const onFocus = (event: FocusEvent) => {
      if (event.target !== skip.current) exit()
    }
    window.addEventListener('focusin', onFocus)
    const failSafe = window.setTimeout(exit, 1700)
    return () => {
      window.clearTimeout(failSafe)
      window.removeEventListener('focusin', onFocus)
      panel.style.visibility = 'hidden'
      dispose?.()
    }
  }, [finished])
  if (finished) return null
  return (
    <div className="sp-intro">
      <style>{`
        .sp-intro {visibility:hidden;position:fixed;inset:0;z-index:10000;isolation:isolate;color:#f8f5ee;
          background:radial-gradient(#262323 .9px,transparent 1px) center / 32px 32px,#090909;
          font:500 clamp(12px,1vw,16px) "Shahad Mono","DM Mono",ui-monospace,monospace;letter-spacing:.05em}
        .sp-intro canvas {position:absolute;inset:0;width:100%;height:100%}
        .sp-intro .brand,.sp-intro button {position:absolute;top:max(16px,env(safe-area-inset-top));height:44px;
          display:flex;align-items:center;gap:10px}
        .sp-intro .brand {left:5%}
        .sp-intro .brand::before {content:'';display:block;width:8px;height:8px;border-radius:50%;background:#34d399}
        .sp-intro button {right:5%;padding:0 16px;border-radius:24px;font:inherit;cursor:pointer;
          border:1px solid #686766;background:#121212;color:inherit}
        .sp-intro button[hidden]{display:none}
        .sp-intro button:focus-visible {outline:3px solid #ff7025;outline-offset:4px}
        @media (prefers-reduced-motion:reduce), (max-height:360px), print {.sp-intro{display:none}}
      `}</style>
      <canvas aria-hidden="true" ref={canvas} />
      <span className="brand" aria-hidden="true">
        SHAHAD.OS
      </span>
      <button ref={skip} onClick={() => setFinished(true)} type="button">
        Skip intro
      </button>
    </div>
  )
}
