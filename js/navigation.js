import { query, queryAll } from "./utils.js";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

export function initNavigation() {
  const toggle = query("[data-nav-toggle]");
  const panel = query("[data-nav-panel]");
  if (!toggle || !panel) return;

  const header = toggle.closest("[data-site-header], header");
  const toggleLabel = query(".sr-only", toggle);
  let open = false;

  function setOpen(nextOpen, { returnFocus = false } = {}) {
    open = Boolean(nextOpen);
    toggle.setAttribute("aria-expanded", String(open));
    panel.classList.toggle("is-open", open);
    header?.classList.toggle("nav-is-open", open);
    document.body.classList.toggle("nav-is-open", open);
    if (toggleLabel) {
      toggleLabel.textContent = open ? "Close navigation" : "Open navigation";
    }
    if (open) {
      requestAnimationFrame(() => {
        query(FOCUSABLE_SELECTOR, panel)?.focus();
      });
    } else if (returnFocus) {
      toggle.focus();
    }
  }

  toggle.addEventListener("click", () => setOpen(!open, { returnFocus: open }));
  panel.addEventListener("click", (event) => {
    if (event.target.closest("a[href]")) setOpen(false);
  });

  document.addEventListener("pointerdown", (event) => {
    if (open && header && !header.contains(event.target)) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (!open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false, { returnFocus: true });
      return;
    }
    if (event.key !== "Tab") return;

    const focusable = queryAll(
      FOCUSABLE_SELECTOR,
      header ?? panel,
    ).filter((node) => node.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const desktopQuery = globalThis.matchMedia?.("(min-width: 52rem)");
  desktopQuery?.addEventListener?.("change", (event) => {
    if (event.matches && open) setOpen(false);
  });
}
