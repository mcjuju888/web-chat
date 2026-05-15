import React from "react";
import { createRoot } from "react-dom/client";
import { ChatWidget } from "./ChatWidget";

function getSessionId(clientId: string): string {
  const key = `zeno_session_${clientId}`;
  const existing = localStorage.getItem(key);
  if (existing) return existing;
  const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  localStorage.setItem(key, id);
  return id;
}

function init() {
  // Find the script tag that loaded this file
  const scripts = document.querySelectorAll<HTMLScriptElement>("script[data-client-id]");
  const scriptTag = scripts[scripts.length - 1];

  if (!scriptTag) {
    console.warn("[Zeno] No script tag with data-client-id found.");
    return;
  }

  const clientId = scriptTag.getAttribute("data-client-id");
  if (!clientId) {
    console.warn("[Zeno] data-client-id is empty.");
    return;
  }

  const position =
    (scriptTag.getAttribute("data-position") as "bottom-right" | "bottom-left") ?? "bottom-right";
  const brandColorOverride = scriptTag.getAttribute("data-brand-color") ?? "";
  const greetingOverride = scriptTag.getAttribute("data-greeting") ?? "";

  const sessionId = getSessionId(clientId);

  // Create a host element and attach shadow DOM
  const host = document.createElement("div");
  host.id = "zeno-widget-host";
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: "open" });
  const mountPoint = document.createElement("div");
  shadow.appendChild(mountPoint);

  // Resolve brand color — use override if provided, else fall back to default
  const brandColor = brandColorOverride || "#6366f1";
  const greeting = greetingOverride || "Hi! How can I help you today?";

  createRoot(mountPoint).render(
    <React.StrictMode>
      <ChatWidget
        clientId={clientId}
        sessionId={sessionId}
        brandColor={brandColor}
        greeting={greeting}
        position={position}
      />
    </React.StrictMode>
  );
}

// Run after DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
