export const SUPPORT_EMAIL = "support@funisp.com";
export const MOTION_STORAGE_KEY = "funisp-motion";

const FALLBACK_SVG = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#0b1020"/>
        <stop offset="1" stop-color="#15102b"/>
      </linearGradient>
    </defs>
    <rect width="800" height="1000" fill="url(#g)"/>
    <g fill="none" stroke="#34f5ff" stroke-width="8" opacity=".72">
      <path d="M170 500h145l85-145 85 145h145"/>
      <circle cx="400" cy="500" r="205" stroke-dasharray="18 22"/>
      <path d="M400 230v80M400 690v80M130 500h80M590 500h80"/>
    </g>
    <text x="400" y="825" fill="#f5f7ff" font-family="system-ui,sans-serif"
      font-size="34" text-anchor="middle" letter-spacing="8">SIGNAL LOST</text>
  </svg>`;

export const IMAGE_FALLBACK_DATA_URI =
  `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(FALLBACK_SVG)}`;

export function clamp(value, minimum, maximum) {
  return Math.min(Math.max(Number(value) || minimum, minimum), maximum);
}

export function toArray(value) {
  return Array.isArray(value) ? value : [];
}

export function normalizeText(value = "") {
  return String(value)
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

export function uniqueSorted(values, locale = "en") {
  const unique = new Map();
  for (const value of values) {
    const label = String(value ?? "").trim();
    if (!label) continue;
    const key = normalizeText(label);
    if (!unique.has(key)) unique.set(key, label);
  }
  return [...unique.values()].sort((a, b) =>
    a.localeCompare(b, locale, { sensitivity: "base", numeric: true }),
  );
}

export function debounce(callback, delay = 180) {
  let timeoutId;
  function debounced(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => callback.apply(this, args), delay);
  }
  debounced.cancel = () => clearTimeout(timeoutId);
  debounced.flush = (...args) => {
    clearTimeout(timeoutId);
    return callback(...args);
  };
  return debounced;
}

export function formatDate(value, fallback = "Date to be announced") {
  if (!value) return fallback;
  const source = /^\d{4}-\d{2}-\d{2}$/.test(String(value))
    ? `${value}T12:00:00Z`
    : value;
  const date = new Date(source);
  if (Number.isNaN(date.getTime())) return fallback;
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function getDateTimestamp(value) {
  if (!value) return null;
  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

export function safeExternalUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

export function safeAssetPath(value) {
  if (typeof value !== "string") return "";
  const path = value.trim();
  if (
    !path ||
    path.startsWith("//") ||
    path.includes("\\") ||
    /^[a-z][a-z\d+.-]*:/i.test(path)
  ) {
    return "";
  }
  const normalized = path.replace(/^\/+/, "").replace(/^\.\/+/, "");
  if (normalized.split("/").includes("..")) return "";
  return normalized;
}

export function gameDetailUrl(game) {
  const identifier = game?.slug || game?.id || "";
  return `game.html?id=${encodeURIComponent(identifier)}`;
}

export function query(selector, root = globalThis.document) {
  return root?.querySelector?.(selector) ?? null;
}

export function queryAll(selector, root = globalThis.document) {
  return [...(root?.querySelectorAll?.(selector) ?? [])];
}

export function element(tagName, options = {}, children = []) {
  if (!globalThis.document) return null;
  const node = document.createElement(tagName);
  const {
    className,
    text,
    attrs = {},
    dataset = {},
    properties = {},
  } = options;

  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  for (const [name, value] of Object.entries(attrs)) {
    if (value !== false && value !== null && value !== undefined) {
      node.setAttribute(name, value === true ? "" : String(value));
    }
  }
  for (const [name, value] of Object.entries(dataset)) {
    if (value !== null && value !== undefined) node.dataset[name] = String(value);
  }
  Object.assign(node, properties);

  const normalizedChildren = Array.isArray(children) ? children : [children];
  for (const child of normalizedChildren.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    node.append(
      typeof child === "string" || typeof child === "number"
        ? document.createTextNode(String(child))
        : child,
    );
  }
  return node;
}

export function replaceChildren(node, ...children) {
  if (!node) return;
  node.replaceChildren(...children.flat(Infinity).filter(Boolean));
}

export function createImage({
  src,
  alt = "",
  className = "",
  width,
  height,
  loading = "lazy",
  decoding = "async",
} = {}) {
  const image = element("img", {
    className,
    attrs: {
      src: safeAssetPath(src) || IMAGE_FALLBACK_DATA_URI,
      alt,
      width,
      height,
      loading,
      decoding,
    },
  });
  image?.addEventListener("error", () => applyImageFallback(image), {
    once: true,
  });
  return image;
}

export function applyImageFallback(image) {
  if (!image || image.dataset.fallbackApplied === "true") return;
  image.dataset.fallbackApplied = "true";
  image.classList.add("image-fallback");
  image.src = IMAGE_FALLBACK_DATA_URI;
}

export function installImageFallbacks(root = globalThis.document) {
  if (!root?.addEventListener) return;
  root.addEventListener(
    "error",
    (event) => {
      if (event.target instanceof HTMLImageElement) {
        applyImageFallback(event.target);
      }
    },
    true,
  );
}

export function setLiveMessage(node, message, state = "") {
  if (!node) return;
  node.textContent = message;
  if (state) node.dataset.state = state;
  else delete node.dataset.state;
}

export function setMetaContent(selector, content) {
  const meta = query(selector);
  if (meta && content) meta.setAttribute("content", content);
}

export function getCurrentPage(pathname = globalThis.location?.pathname ?? "") {
  const file = pathname.split("/").filter(Boolean).pop() || "index.html";
  return file.includes(".") ? file : "index.html";
}

export function isReducedMotionPreferred() {
  return Boolean(
    globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,
  );
}

export function readStoredPreference(key, allowedValues = []) {
  try {
    const value = localStorage.getItem(key);
    return allowedValues.includes(value) ? value : null;
  } catch {
    return null;
  }
}

export function writeStoredPreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage may be unavailable in privacy modes; the current session still works.
  }
}

export function onDocumentReady(callback) {
  if (!globalThis.document) return;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", callback, { once: true });
  } else {
    callback();
  }
}
