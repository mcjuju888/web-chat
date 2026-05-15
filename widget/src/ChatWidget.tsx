import React, { useState, useEffect, useRef, useCallback } from "react";
import { sendMessage } from "./api";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface Props {
  clientId: string;
  sessionId: string;
  brandColor: string;
  greeting: string;
  position: "bottom-right" | "bottom-left";
}

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function ChatWidget({ clientId, sessionId, brandColor, greeting, position }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [greeted, setGreeted] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const positionStyle: React.CSSProperties =
    position === "bottom-left"
      ? { bottom: 24, left: 24 }
      : { bottom: 24, right: 24 };

  // Show greeting when panel opens for first time
  useEffect(() => {
    if (open && !greeted) {
      setMessages([{ role: "assistant", content: greeting }]);
      setGreeted(true);
    }
  }, [open, greeted, greeting]);

  // Scroll to bottom on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Focus input when panel opens
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const submit = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);

    try {
      const reply = await sendMessage({ message: text, clientId, sessionId });
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, clientId, sessionId]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const s = {
    // Launcher button
    launcher: {
      position: "fixed" as const,
      ...positionStyle,
      width: 56,
      height: 56,
      borderRadius: "50%",
      backgroundColor: brandColor,
      border: "none",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
      zIndex: 2147483646,
      transition: "transform 0.15s ease",
    } as React.CSSProperties,

    // Chat panel
    panel: {
      position: "fixed" as const,
      ...(position === "bottom-left" ? { bottom: 92, left: 24 } : { bottom: 92, right: 24 }),
      width: 320,
      height: 480,
      borderRadius: 16,
      backgroundColor: "#ffffff",
      boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
      display: "flex",
      flexDirection: "column" as const,
      overflow: "hidden",
      zIndex: 2147483647,
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      fontSize: 14,
    } as React.CSSProperties,

    header: {
      backgroundColor: brandColor,
      color: "#fff",
      padding: "14px 16px",
      fontWeight: 600,
      fontSize: 15,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexShrink: 0,
    } as React.CSSProperties,

    messages: {
      flex: 1,
      overflowY: "auto" as const,
      padding: "12px 12px 4px",
      display: "flex",
      flexDirection: "column" as const,
      gap: 8,
    } as React.CSSProperties,

    bubble: (role: "user" | "assistant"): React.CSSProperties => ({
      maxWidth: "82%",
      padding: "8px 12px",
      borderRadius: role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
      backgroundColor: role === "user" ? brandColor : "#f3f4f6",
      color: role === "user" ? "#fff" : "#111827",
      alignSelf: role === "user" ? "flex-end" : "flex-start",
      lineHeight: 1.45,
      wordBreak: "break-word",
      whiteSpace: "pre-wrap",
    }),

    typingDot: (delay: string): React.CSSProperties => ({
      width: 7,
      height: 7,
      borderRadius: "50%",
      backgroundColor: "#9ca3af",
      animation: "zeno-bounce 1.2s infinite",
      animationDelay: delay,
    }),

    inputRow: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "10px 12px",
      borderTop: "1px solid #e5e7eb",
      flexShrink: 0,
    } as React.CSSProperties,

    input: {
      flex: 1,
      border: "1px solid #e5e7eb",
      borderRadius: 20,
      padding: "8px 14px",
      fontSize: 14,
      outline: "none",
      fontFamily: "inherit",
      resize: "none" as const,
      lineHeight: 1.4,
    } as React.CSSProperties,

    sendBtn: {
      width: 36,
      height: 36,
      borderRadius: "50%",
      backgroundColor: brandColor,
      border: "none",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      opacity: loading ? 0.6 : 1,
    } as React.CSSProperties,
  };

  const keyframes = `
    @keyframes zeno-bounce {
      0%, 80%, 100% { transform: translateY(0); }
      40% { transform: translateY(-6px); }
    }
  `;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: keyframes }} />

      {/* Launcher */}
      <button
        style={s.launcher}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat" : "Open chat"}
      >
        {open ? (
          // X icon
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          // Chat bubble icon
          <svg width="24" height="24" viewBox="0 0 24 24" fill="#fff">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
          </svg>
        )}
      </button>

      {/* Chat panel */}
      {open && (
        <div style={s.panel} role="dialog" aria-label="Chat">
          {/* Header */}
          <div style={s.header}>
            <span>Chat with us</span>
            <button
              onClick={() => setOpen(false)}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#fff", padding: 0, lineHeight: 1 }}
              aria-label="Close"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div style={s.messages}>
            {messages.map((msg, i) => (
              <div key={i} style={s.bubble(msg.role)}>
                {msg.content}
              </div>
            ))}
            {loading && (
              <div style={s.bubble("assistant")}>
                <div style={{ display: "flex", gap: 4, alignItems: "center", padding: "2px 0" }}>
                  <div style={s.typingDot("0s")} />
                  <div style={s.typingDot("0.2s")} />
                  <div style={s.typingDot("0.4s")} />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={s.inputRow}>
            <input
              ref={inputRef}
              style={s.input}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message…"
              disabled={loading}
            />
            <button style={s.sendBtn} onClick={submit} disabled={loading} aria-label="Send">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#fff">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
