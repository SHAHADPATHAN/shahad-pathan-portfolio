import { useState, useRef, useEffect, type FormEvent } from "react";
import {
  Bot,
  X,
  Send,
  Cpu,
  Trash2,
  ArrowUpRight,
  Lightbulb,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Volume2,
  VolumeX,
  FolderKanban,
  Briefcase,
  GraduationCap,
  Award,
  Phone,
  MessageCircle,
  Mail,
  FileText,
  Github,
  Globe,
  Wrench,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { profile } from "@/data/profile";
import {
  aiInferenceEngine,
  type AIInferenceResult,
} from "@/lib/aiInferenceEngine";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  thoughtProcess?: string | undefined;
  timestamp: string;
  quickActions?: AIInferenceResult["quickActions"] | undefined;
}

const SUGGESTED_PROMPTS = [
  "What are Shahad's top AI projects?",
  "Tell me about AegisAI and PRISM",
  "What is his B.E. degree at GTU?",
  "What are his verified certifications?",
  "How can I contact or hire Shahad?",
];

function getQuickActionIcon(action: NonNullable<AIInferenceResult["quickActions"]>[number]) {
  const label = action.label.toLowerCase();
  const payload = (action.payload ?? "").toLowerCase();
  if (action.actionType === "copy_email" || label.includes("email")) return Mail;
  if (action.actionType === "download_resume" || label.includes("resume")) return FileText;
  if (payload.startsWith("tel:") || label.includes("call")) return Phone;
  if (payload.includes("wa.me") || label.includes("whatsapp")) return MessageCircle;
  if (payload.includes("github.com") || label.includes("github") || label.includes("repository") || label.includes("code")) return Github;
  if (payload.includes("http") && label.includes("live")) return Globe;
  if (payload === "projects" || label.includes("project")) return FolderKanban;
  if (payload === "experience" || label.includes("experience") || label.includes("internship")) return Briefcase;
  if (payload === "education" || label.includes("education") || label.includes("gtu")) return GraduationCap;
  if (payload === "awards" || label.includes("cert") || label.includes("award") || label.includes("isro")) return Award;
  if (payload === "skills" || label.includes("skill")) return Wrench;
  if (payload === "contact" || label.includes("contact") || label.includes("hire")) return Phone;
  return Cpu;
}

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative my-2.5 overflow-hidden rounded-xl border border-border/80 bg-background font-mono text-[11px] shadow-sm">
      <div className="flex items-center justify-between border-b border-border/60 bg-surface px-3 py-1.5 text-[10px] text-muted-foreground">
        <span className="font-medium">{language || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 rounded px-1.5 py-0.5 transition-colors hover:bg-surface-2 hover:text-foreground"
        >
          {copied ? (
            <>
              <Check className="size-3 text-availability" />
              <span className="text-foreground">Copied</span>
            </>
          ) : (
            <>
              <Copy className="size-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 text-body leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function FormattedMessageText({ text }: { text: string }) {
  const segments: { type: "code" | "text"; content: string; language?: string }[] = [];
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: "text",
        content: text.slice(lastIndex, match.index),
      });
    }
    segments.push({
      type: "code",
      language: match[1] || "text",
      content: (match[2] ?? "").trimEnd(),
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({
      type: "text",
      content: text.slice(lastIndex),
    });
  }

  return (
    <div className="space-y-1.5 text-xs">
      {segments.map((seg, segIdx) => {
        if (seg.type === "code") {
          return <CodeBlock key={segIdx} code={seg.content} language={seg.language || "python"} />;
        }

        const lines = seg.content.split("\n");
        return (
          <div key={segIdx} className="space-y-1">
            {lines.map((line, lineIdx) => {
              if (!line.trim()) return <div key={lineIdx} className="h-1" />;

              const parts = line.split(/(\*\*.*?\*\*|`.*?`|\[.*?\]\(.*?\))/g);
              return (
                <p key={lineIdx} className="leading-relaxed">
                  {parts.map((part, partIdx) => {
                    if (part.startsWith("**") && part.endsWith("**")) {
                      return (
                        <strong key={partIdx} className="font-semibold text-foreground">
                          {part.slice(2, -2)}
                        </strong>
                      );
                    }
                    if (part.startsWith("`") && part.endsWith("`")) {
                      return (
                        <code
                          key={partIdx}
                          className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] text-primary-bright border border-border/60"
                        >
                          {part.slice(1, -1)}
                        </code>
                      );
                    }
                    if (part.startsWith("[") && part.includes("](") && part.endsWith(")")) {
                      const matchLink = part.match(/\[(.*?)\]\((.*?)\)/);
                      if (matchLink) {
                        return (
                          <a
                            key={partIdx}
                            href={matchLink[2]}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="text-primary-bright underline hover:text-primary transition-colors font-medium inline-flex items-center gap-0.5"
                          >
                            {matchLink[1]}
                            <ArrowUpRight className="size-2.5 inline-block" />
                          </a>
                        );
                      }
                    }
                    return <span key={partIdx}>{part}</span>;
                  })}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export function PortfolioChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [expandedThoughtId, setExpandedThoughtId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const reduced = useReducedMotion();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-1",
      sender: "bot",
      text: `Hi! I'm **Shahad AI** — personal AI assistant for **Shahad Pathan**.\n\nI can answer any questions about Shahad's **engineering projects** (AegisAI, PRISM, Wriper, VidSnap), **technical skills**, **B.E. Computer Engineering degree at GTU (Class of 2028)**, **verified certifications & hackathons**, **internship experience**, or **how to contact and hire him**.\n\nWhat would you like to know?`,
      thoughtProcess: "Initialized portfolio intelligence engine grounded in Shahad Pathan's verified project, internship, and credential data.",
      timestamp: "Just now",
      quickActions: [
        {
          label: "Featured AI Projects",
          actionType: "send_message",
          payload: "What are Shahad's top projects?",
        },
        {
          label: "Work Experience",
          actionType: "send_message",
          payload: "Tell me about his internships and work experience",
        },
        {
          label: "Education & GTU '28",
          actionType: "send_message",
          payload: "What is his degree and education at GTU?",
        },
        {
          label: "Verified Certifications",
          actionType: "send_message",
          payload: "What certifications does he hold?",
        },
        {
          label: "Contact & Hire",
          actionType: "send_message",
          payload: "How can I contact or hire Shahad?",
        },
      ],
    },
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages, isTyping]);

  // Speech synthesis reader
  const handleSpeak = (msgId: string, text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();
    // Strip markdown characters for cleaner speech
    const cleanText = text.replace(/[*_`#]/g, "").replace(/\[(.*?)\]\(.*?\)/g, "$1");
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);

    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const handleActionClick = (action: NonNullable<AIInferenceResult["quickActions"]>[number]) => {
    switch (action.actionType) {
      case "send_message":
        if (action.payload) handleSend(action.payload);
        break;
      case "open_url":
        if (action.payload) window.open(action.payload, "_blank");
        break;
      case "scroll_section":
        if (action.payload) {
          setIsOpen(false);
          document.getElementById(action.payload)?.scrollIntoView({ behavior: "smooth" });
        }
        break;
      case "download_resume":
        window.open("/resume.pdf", "_blank");
        break;
      case "copy_email":
        navigator.clipboard.writeText(profile.email);
        break;
    }
  };

  const handleSend = (textToSend?: string) => {
    const query = textToSend ?? input;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: query.trim(),
      timestamp: "Just now",
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setIsTyping(true);

    // Fine-tuned neural inference
    setTimeout(() => {
      const inference = aiInferenceEngine.generateInference(query);
      const botMsgId = `bot-${Date.now()}`;

      const botMsg: ChatMessage = {
        id: botMsgId,
        sender: "bot",
        text: inference.text,
        thoughtProcess: inference.thoughtProcess,
        timestamp: "Just now",
        quickActions: inference.quickActions,
      };

      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 350);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSend();
  };

  const handleClearChat = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
    }

    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: "bot",
        text: `Chat cleared! Ask me anything about Shahad's projects, skills, education, internships, certifications, or contact info.`,
        thoughtProcess: "Context buffer flushed. Ready for new queries.",
        timestamp: "Just now",
        quickActions: SUGGESTED_PROMPTS.slice(0, 4).map((prompt) => ({
          label: prompt,
          actionType: "send_message",
          payload: prompt,
        })),
      },
    ]);
  };

  return (
    <>
      {/* Floating Right-Side Compact Launcher */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Close AI Assistant" : "Open AI Assistant"}
          className="group relative flex size-11 items-center justify-center rounded-full border border-border-strong bg-surface text-foreground shadow-lg backdrop-blur-xl transition-colors duration-200 hover:border-primary hover:bg-surface-2 hover:text-primary active:scale-95 sm:size-12"
          title={isOpen ? "Close AI Assistant" : "Open Shahad AI Assistant"}
        >
          <span className="absolute -top-0.5 -right-0.5 flex size-2.5">
            <span className="relative inline-flex size-2.5 rounded-full bg-availability border-2 border-background" />
          </span>

          <Bot className="size-5 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110" />
        </button>
      </div>

      {/* Floating Chat Modal Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={reduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0, scale: 1 } : { opacity: 0, scale: 0.92, y: 20 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed right-4 bottom-24 z-50 flex h-[600px] w-[calc(100vw-2rem)] sm:w-[460px] flex-col overflow-hidden rounded-3xl border border-border bg-background/95 shadow-2xl backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="relative flex size-9 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted-foreground">
                  <Bot className="size-5" />
                  <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-surface bg-availability" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-foreground flex items-center gap-1.5">
                    Shahad AI
                    <span className="rounded-md border border-border bg-surface-2 px-1.5 py-0.5 text-[10px] text-meta font-medium">
                      Portfolio Intelligence
                    </span>
                  </h3>
                  <p className="text-[11px] text-meta flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-availability" />
                    Online · Verified Knowledge Base
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleClearChat}
                  title="Clear conversation"
                  aria-label="Clear conversation"
                  className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
                >
                  <Trash2 className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close Assistant"
                  aria-label="Close Assistant"
                  className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Message Feed */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
                >
                  <div className="flex items-start gap-2 max-w-[92%]">
                    {msg.sender === "bot" ? (
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-2 text-muted-foreground mt-0.5">
                        <Bot className="size-3.5" />
                      </span>
                    ) : null}

                    <div className="flex flex-col gap-1 w-full">
                      {/* Thought Process (CoT) Accordion for Bot Messages */}
                      {msg.sender === "bot" && msg.thoughtProcess ? (
                        <div className="mb-1 rounded-xl border border-border bg-surface-2/60 p-2 text-[11px] text-meta">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedThoughtId((prev) => (prev === msg.id ? null : msg.id))
                            }
                            className="flex w-full items-center justify-between font-medium text-muted-foreground hover:text-foreground"
                          >
                            <span className="flex items-center gap-1">
                              <Cpu className="size-3 text-muted-foreground" />
                              Reasoning Engine
                            </span>
                            {expandedThoughtId === msg.id ? (
                              <ChevronUp className="size-3" />
                            ) : (
                              <ChevronDown className="size-3" />
                            )}
                          </button>

                          {expandedThoughtId === msg.id && (
                            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground border-t border-border pt-1.5">
                              {msg.thoughtProcess}
                            </p>
                          )}
                        </div>
                      ) : null}

                      {/* Message Bubble */}
                      <div
                        className={`rounded-2xl px-4 py-2.5 ${
                          msg.sender === "user"
                            ? "bg-primary text-primary-foreground font-medium rounded-br-xs"
                            : "border border-border bg-surface text-body rounded-bl-xs"
                        }`}
                      >
                        <FormattedMessageText text={msg.text} />
                      </div>

                      {/* Contextual Quick Actions (Bot only) */}
                      {msg.sender === "bot" && msg.quickActions && msg.quickActions.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {msg.quickActions.map((action, actIdx) => {
                            const ActionIcon = getQuickActionIcon(action);
                            return (
                              <button
                                key={actIdx}
                                type="button"
                                onClick={() => handleActionClick(action)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:border-primary hover:text-primary active:scale-95"
                              >
                                <ActionIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
                                <span>{action.label.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/u, "")}</span>
                                <ArrowUpRight className="size-2.5 text-muted-foreground" aria-hidden="true" />
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Bottom Meta row with timestamp & speech reader */}
                      <div className="flex items-center justify-between px-1 text-[10px] text-meta">
                        <span>{msg.timestamp}</span>

                        {msg.sender === "bot" && (
                          <button
                            type="button"
                            onClick={() => handleSpeak(msg.id, msg.text)}
                            title={speakingMsgId === msg.id ? "Stop Speaking" : "Read Aloud"}
                            className="flex items-center gap-1 hover:text-primary transition-colors"
                          >
                            {speakingMsgId === msg.id ? (
                              <>
                                <VolumeX className="size-3 text-primary" />
                                <span className="text-[10px] text-primary">Stop</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="size-3" />
                                <span className="text-[10px]">Listen</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-2 text-muted-foreground">
                    <Bot className="size-3.5" />
                  </span>
                  <div className="flex items-center gap-1 rounded-xl border border-border bg-surface px-3 py-2">
                    <span className="size-1.5 animate-bounce rounded-full bg-meta [animation-delay:-0.3s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-meta [animation-delay:-0.15s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-meta" />
                    <span className="ml-2 text-xs text-meta">Thinking...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Starter Chips */}
            {messages.length <= 2 && !isTyping && (
              <div className="border-t border-border bg-surface p-2.5">
                <p className="mb-1.5 px-1 text-[11px] font-medium text-meta flex items-center gap-1">
                  <Lightbulb className="size-3 text-muted-foreground" />
                  Suggested questions:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_PROMPTS.slice(0, 4).map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleSend(prompt)}
                      className="rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] text-muted-foreground transition-all hover:border-primary/40 hover:text-foreground active:scale-95"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chat Input Bar */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-border bg-surface/90 p-3"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about Shahad's projects, skills, experience..."
                className="flex-1 rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-all hover:bg-primary-bright hover:shadow-glow disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
              >
                <Send className="size-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
