import { useState, type FormEvent } from "react";
import {
  Mail,
  PhoneCall,
  Smartphone,
  MapPin,
  Send,
  CheckCircle2,
  Copy,
  MessageCircle,
  ArrowUpRight,
  Loader2,
  AlertCircle,
  X,
  Github,
  Linkedin,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { profile } from "@/data/profile";
import { trackEvent } from "@/lib/analytics";

export function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setIsSending(true);
    setError(null);

    try {
      // Direct in-browser dispatch without opening any mail apps or redirecting
      const response = await fetch(`https://formsubmit.co/ajax/${profile.email}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          _subject: `Portfolio Inquiry from ${name}`,
          message,
          _template: "table",
          _captcha: "false",
        }),
      });

      const data = await response.json();

      if (response.ok || data.success === "true" || data.success === true) {
        trackEvent("contact_submit", { method: "form" });
        setSubmitted(true);
        setName("");
        setEmail("");
        setMessage("");
      } else {
        throw new Error(data.message || "Failed to deliver message");
      }
    } catch (err) {
      console.error(err);
      setError(
        "Network connection issue. Please feel free to email directly at sahadpathan2697@gmail.com.",
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative scroll-mt-24 bg-background py-12 lg:py-16"
    >
      <Container>
        {/* Centered Header */}
        <ScrollReveal delay={0.02}>
          <div className="mx-auto max-w-lg text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
              Let&apos;s <span className="text-primary">Connect</span>
            </h2>
            <p className="mt-2.5 text-sm leading-[1.6] text-muted-foreground sm:text-[15px]">
              Have a project in mind or just want to chat? My inbox is always open for new
              opportunities.
            </p>
          </div>
        </ScrollReveal>

        {/* Centered Form Card */}
        <ScrollReveal delay={0.05}>
          <div className="mx-auto mt-7 max-w-2xl rounded-2xl border border-border bg-surface/90 p-5 shadow-sm backdrop-blur-sm sm:p-7">
            {submitted ? (
              <div className="rounded-xl border border-border bg-surface-2 p-6 text-center">
                <div className="mx-auto flex size-12 items-center justify-center rounded-full border border-border bg-background text-availability">
                  <CheckCircle2 className="size-6" />
                </div>
                <h3 className="mt-3.5 font-display text-lg font-semibold text-foreground">
                  Message Sent Successfully!
                </h3>
                <p className="mt-1.5 text-xs leading-[1.6] text-muted-foreground sm:text-sm">
                  Thank you! Your message was delivered directly to Shahad (
                  <span className="font-medium text-foreground">{profile.email}</span>). You will
                  receive a reply soon.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 inline-flex items-center justify-center rounded-lg bg-foreground px-5 py-2.5 text-xs font-semibold text-background transition-opacity hover:opacity-90 sm:text-sm"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error ? (
                  <div className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-2.5 text-xs text-destructive">
                    <AlertCircle className="size-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                ) : null}

                {/* Name */}
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-xs font-medium text-heading-secondary"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    disabled={isSending}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-meta transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                  />
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-xs font-medium text-heading-secondary"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    disabled={isSending}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-meta transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                  />
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-xs font-medium text-heading-secondary"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    disabled={isSending}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me about your project..."
                    className="w-full resize-none rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-meta transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                  />
                </div>

                {/* Full-Width High-Contrast Submit Button */}
                <button
                  type="submit"
                  disabled={isSending}
                  className="group mt-1 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-foreground px-6 py-3 text-sm font-semibold text-background transition-all hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Sending Message...
                    </>
                  ) : (
                    <>
                      Send Message
                      <Send className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </ScrollReveal>

        {/* Bottom 4-Card Contact Tile Grid + Location Bar */}
        <ScrollReveal delay={0.08}>
          <div className="mx-auto mt-4 max-w-2xl">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
              {/* Email */}
              <a
                href={`mailto:${profile.email}`}
                onClick={() => trackEvent("email_click", { location: "contact_card" })}
                className="group flex flex-col justify-between rounded-xl border border-border bg-surface/90 p-3.5 transition-colors duration-200 hover:border-border-strong hover:bg-surface-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <Mail className="size-4 text-primary" aria-hidden="true" />
                  <ArrowUpRight
                    className="size-3.5 text-meta transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-3.5 min-w-0">
                  <p className="text-[11px] font-medium text-meta">Email</p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-primary">
                    {profile.email}
                  </p>
                </div>
              </a>

              {/* LinkedIn */}
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => trackEvent("linkedin_click", { location: "contact_card" })}
                className="group flex flex-col justify-between rounded-xl border border-border bg-surface/90 p-3.5 transition-colors duration-200 hover:border-border-strong hover:bg-surface-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <Linkedin className="size-4 text-primary" aria-hidden="true" />
                  <ArrowUpRight
                    className="size-3.5 text-meta transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-3.5 min-w-0">
                  <p className="text-[11px] font-medium text-meta">LinkedIn</p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-foreground">
                    shahad-pathan
                  </p>
                </div>
              </a>

              {/* GitHub */}
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => trackEvent("github_click", { location: "contact_card" })}
                className="group flex flex-col justify-between rounded-xl border border-border bg-surface/90 p-3.5 transition-colors duration-200 hover:border-border-strong hover:bg-surface-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <Github className="size-4 text-primary" aria-hidden="true" />
                  <ArrowUpRight
                    className="size-3.5 text-meta transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-3.5 min-w-0">
                  <p className="text-[11px] font-medium text-meta">GitHub</p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-foreground">
                    @SHAHADPATHAN
                  </p>
                </div>
              </a>

              {/* Phone & WhatsApp */}
              <button
                type="button"
                onClick={() => setIsPhoneModalOpen(true)}
                className="group flex flex-col justify-between rounded-xl border border-border bg-surface/90 p-3.5 text-left transition-colors duration-200 hover:border-border-strong hover:bg-surface-2"
              >
                <div className="flex w-full items-start justify-between gap-2">
                  <Smartphone className="size-4 text-primary" aria-hidden="true" />
                  <ArrowUpRight
                    className="size-3.5 text-meta transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-3.5 min-w-0">
                  <p className="text-[11px] font-medium text-meta">Phone &amp; WhatsApp</p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-foreground">
                    {profile.phone}
                  </p>
                </div>
              </button>
            </div>

            {/* Slim Location Bar */}
            <div className="mt-2.5 flex items-center justify-center gap-2 rounded-xl border border-border bg-surface/90 px-4 py-2.5">
              <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="font-display text-xs font-semibold text-foreground sm:text-sm">
                {profile.location}
              </span>
            </div>
          </div>
        </ScrollReveal>
      </Container>

      {/* Mobile / Device Contact Choice Modal */}
      {isPhoneModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-choice-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setIsPhoneModalOpen(false)}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-border/80 bg-surface/95 p-6 sm:p-7 shadow-2xl backdrop-blur-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Accent */}
            <div className="absolute top-0 inset-x-0 h-px bg-primary/50" />

            {/* Close Button */}
            <button
              type="button"
              onClick={() => setIsPhoneModalOpen(false)}
              aria-label="Close dialog"
              className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground active:scale-95"
            >
              <X className="size-4" />
            </button>

            {/* Modal Title & Header */}
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl border border-border bg-surface-2 text-muted-foreground">
                <Smartphone className="size-5" />
              </div>
              <div>
                <h3 id="contact-choice-title" className="font-display text-lg font-semibold text-foreground">
                  Contact Preference
                </h3>
                <p className="text-xs text-meta">
                  Shahad Pathan • {profile.phone}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-[1.6] text-muted-foreground">
              Choose your preferred communication method to connect directly with Shahad:
            </p>

            {/* Options List */}
            <div className="mt-5 space-y-3">
              {/* Option 1: WhatsApp */}
              <a
                href={profile.whatsapp}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => {
                  trackEvent("social_click", { platform: "whatsapp", location: "contact_modal" });
                  setIsPhoneModalOpen(false);
                }}
                className="group flex items-center justify-between rounded-2xl border border-border bg-background/40 p-4 transition-colors hover:border-primary hover:bg-surface-2"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted-foreground group-hover:text-primary">
                    <MessageCircle className="size-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground group-hover:text-primary">
                        Chat on WhatsApp
                      </span>
                      <span className="rounded-full border border-border bg-surface-2 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                        Recommended
                      </span>
                    </div>
                    <p className="text-xs text-meta">
                      Instant reply • {profile.phone}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-primary" />
              </a>

              {/* Option 2: Direct Phone Call */}
              <a
                href={`tel:${profile.phone}`}
                onClick={() => {
                  trackEvent("social_click", { platform: "phone", location: "contact_modal" });
                  setIsPhoneModalOpen(false);
                }}
                className="group flex items-center justify-between rounded-2xl border border-border bg-background/40 p-4 transition-colors hover:border-primary hover:bg-surface-2"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted-foreground group-hover:text-primary">
                    <PhoneCall className="size-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground group-hover:text-primary">
                        Direct Phone Call
                      </span>
                      <span className="rounded-full border border-border bg-surface-2 px-2 py-0.5 text-[10px] font-medium text-meta">
                        Voice Line
                      </span>
                    </div>
                    <p className="text-xs text-meta">
                      Standard cellular call • {profile.phone}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-primary" />
              </a>

              {/* Option 3: Copy Number */}
              <button
                type="button"
                onClick={() => handleCopy(profile.phone)}
                className="group flex w-full items-center justify-between rounded-2xl border border-border bg-background/40 p-4 text-left transition-colors hover:border-border-strong hover:bg-surface-2"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted-foreground">
                    {copiedPhone ? (
                      <CheckCircle2 className="size-5 text-availability" />
                    ) : (
                      <Copy className="size-5" />
                    )}
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-foreground">
                      {copiedPhone ? "Phone Number Copied!" : "Copy Phone Number"}
                    </span>
                    <p className="text-xs text-meta">
                      {profile.phone}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-medium text-meta group-hover:text-foreground">
                  {copiedPhone ? "Copied" : "Copy"}
                </span>
              </button>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-border pt-3 text-xs text-meta">
              <span>Available 9:00 AM – 8:00 PM IST</span>
              <button
                type="button"
                onClick={() => setIsPhoneModalOpen(false)}
                className="text-primary hover:underline font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
