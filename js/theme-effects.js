import {
  MOTION_STORAGE_KEY,
  isReducedMotionPreferred,
  query,
  queryAll,
  readStoredPreference,
  writeStoredPreference,
} from "./utils.js";

let motionEnabled = true;

export function isMotionEnabled() {
  return motionEnabled;
}

function announceMotionChange(enabled) {
  globalThis.dispatchEvent?.(
    new CustomEvent("funisp:motionchange", { detail: { enabled } }),
  );
}

function updateMotionControls(enabled) {
  queryAll("[data-motion-toggle]").forEach((button) => {
    button.setAttribute("aria-pressed", String(enabled));
    button.setAttribute(
      "aria-label",
      enabled ? "Turn off ambient motion" : "Turn on ambient motion",
    );
    const label = query(".motion-toggle__label", button);
    if (label) label.textContent = enabled ? "Motion on" : "Motion off";
  });
}

export function setMotionEnabled(enabled, { persist = false } = {}) {
  motionEnabled = Boolean(enabled);
  document.documentElement.dataset.motion = motionEnabled ? "on" : "off";
  document.documentElement.classList.toggle("reduced-motion", !motionEnabled);
  updateMotionControls(motionEnabled);
  if (persist) {
    writeStoredPreference(MOTION_STORAGE_KEY, motionEnabled ? "on" : "off");
  }
  announceMotionChange(motionEnabled);
}

function initRevealEffects() {
  const revealNodes = queryAll("[data-reveal]");
  if (!revealNodes.length) return;

  if (!("IntersectionObserver" in globalThis) || !motionEnabled) {
    revealNodes.forEach((node) => node.classList.add("is-revealed"));
    return;
  }

  document.documentElement.classList.add("reveal-ready");
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  revealNodes.forEach((node) => observer.observe(node));
  globalThis.addEventListener("funisp:motionchange", (event) => {
    if (!event.detail.enabled) {
      revealNodes.forEach((node) => node.classList.add("is-revealed"));
      observer.disconnect();
    }
  });
}

function initHeaderState() {
  const header = query("[data-site-header]");
  if (!header) return;
  let scheduled = false;
  const update = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 16);
    scheduled = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();
}

export function initThemeEffects() {
  queryAll("[data-current-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  const stored = readStoredPreference(MOTION_STORAGE_KEY, ["on", "off"]);
  setMotionEnabled(
    stored ? stored === "on" : !isReducedMotionPreferred(),
    { persist: false },
  );
  queryAll("[data-motion-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      setMotionEnabled(!motionEnabled, { persist: true });
    });
  });

  const mediaQuery = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
  mediaQuery?.addEventListener?.("change", (event) => {
    if (!readStoredPreference(MOTION_STORAGE_KEY, ["on", "off"])) {
      setMotionEnabled(!event.matches);
    }
  });

  initRevealEffects();
  initHeaderState();
}
