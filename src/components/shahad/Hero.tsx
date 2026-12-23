import { useEffect, useRef, useState } from "react";
import { FileText, Github, Linkedin, Mail, Terminal, X } from "lucide-react";
import { profile } from "@/data/profile";
import { navItems } from "@/data/navigation";
import { trackEvent } from "@/lib/analytics";
import { ParticleArt } from "./ParticleArt";

const choices = [
  { label: "Home", href: "#top" },
  ...navItems.map(({ label, href }) => ({
    label,
    href: href.startsWith("/#") ? href.slice(1) : href,
  })),
  { label: "Resume", href: "#resume" },
];

// This shortcut belongs to the hero. It only navigates existing homepage sections.
function HeroShortcut() {
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const matches = choices.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase().trim()),
  );
  function open() {
    const menu = dialog.current;
    if (
      !menu ||
      menu.open ||
      document.querySelector('dialog[open], [role="dialog"][data-state="open"]')
    )
      return;
    setQuery("");
    setSelected(0);
    menu.showModal();
    search.current?.focus();
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.repeat ||
        e.altKey ||
        !(e.ctrlKey || e.metaKey) ||
        e.key.toLowerCase() !== "k"
      )
        return;
      if (dialog.current?.open) {
        e.preventDefault();
        dialog.current.close();
        return;
      }
      if (
        e.target instanceof Element &&
        e.target.closest("input, textarea, select, [contenteditable=true]")
      )
        return;
      if (
        document.querySelector(
          'dialog[open], [role="dialog"][data-state="open"]',
        )
      )
        return;
      e.preventDefault();
      open();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  return (
    <>
      <button
        type="button"
        aria-label="Open section shortcuts"
        aria-keyshortcuts="Control+k Meta+k"
        onClick={open}
      >
        <Terminal aria-hidden="true" />
        <kbd>Ctrl K</kbd>
      </button>
      <dialog
        ref={dialog}
        className="sp-dialog"
        aria-label="Section shortcuts"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="sp-dialog-body">
          <div className="sp-search">
            <input
              ref={search}
              placeholder="Find a section…"
              aria-label="Find a section"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelected(0);
              }}
              onKeyDown={(e) => {
                if (!matches.length) return;
                if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  e.preventDefault();
                  const next =
                    (selected +
                      (e.key === "ArrowDown" ? 1 : -1) +
                      matches.length) %
                    matches.length;
                  setSelected(next);
                  dialog.current
                    ?.querySelectorAll("a")
                    [next]?.scrollIntoView({ block: "nearest" });
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  dialog.current?.querySelectorAll("a")[selected]?.click();
                }
              }}
            />
            <button
              type="button"
              aria-label="Close shortcuts"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          {matches.length === 0 && <p>No matching sections</p>}
          {matches.map((item, i) => (
            <a
              key={item.href}
              href={item.href}
              className={selected === i ? "sp-selected" : ""}
              onClick={() => dialog.current?.close()}
            >
              {item.label}
            </a>
          ))}
        </div>
      </dialog>
    </>
  );
}

export function Hero() {
  return (
    <section id="top" className="sp-hero" aria-label={profile.name}>
      <div className="sp-layout">
        <div className="sp-lead">
          <div className="sp-available">
            <span aria-hidden="true" />
            Available for internships
          </div>
          {/* This route already has one accessible H1 with the full name. */}
          <p className="sp-name">
            Shahad
            <br />
            <span>Pathan.</span>
          </p>
          <p className="sp-role">
            AI &amp; Data Science <span>/</span> GTU ’
            {profile.graduationYear.slice(-2)}
          </p>
          <p className="sp-copy">
            I’m a computer engineering student building tools that predict
            project delays, edit images and analyze video.
          </p>
          <div className="sp-actions">
            <a href="#projects" className="sp-primary">
              View projects
            </a>
            <a
              href={profile.resumeAvailable ? profile.resumePath : "#resume"}
              download={profile.resumeAvailable ? "" : undefined}
              onClick={() => {
                if (profile.resumeAvailable) trackEvent("resume_download", { source: "hero" });
              }}
            >
              <FileText aria-hidden="true" />
              Download resume
            </a>
          </div>
          <div className="sp-social">
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("github_click", { location: "hero" })}
              title="GitHub"
              aria-label="GitHub"
            >
              <Github />
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("linkedin_click", { location: "hero" })}
              title="LinkedIn"
              aria-label="LinkedIn"
            >
              <Linkedin />
            </a>
            <a
              href={"mailto:" + profile.email}
              onClick={() => trackEvent("email_click", { location: "hero" })}
              title="Email Shahad"
              aria-label="Email Shahad"
            >
              <Mail />
            </a>
            <span className="sp-rule" aria-hidden="true" />
            <HeroShortcut />
          </div>
        </div>
        <ParticleArt />
      </div>
    </section>
  );
}
