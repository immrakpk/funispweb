import { isMotionEnabled } from "./theme-effects.js";
import { queryAll } from "./utils.js";

function createParticle(width, height) {
  const depth = 0.25 + Math.random() * 0.75;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    depth,
    radius: 0.45 + depth * 1.25,
    speed: 4 + depth * 11,
    alpha: 0.2 + depth * 0.45,
    hue: Math.random() > 0.86 ? 273 : 184,
  };
}

export function initParticleCanvas(canvas) {
  const context = canvas?.getContext?.("2d", { alpha: true });
  if (!canvas || !context) return () => {};

  let width = 0;
  let height = 0;
  let devicePixelRatio = 1;
  let particles = [];
  let frameId = 0;
  let lastTime = 0;
  let visible = true;
  let enabled = isMotionEnabled();

  const lowPower =
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 4);

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(bounds.width));
    height = Math.max(1, Math.round(bounds.height));
    devicePixelRatio = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.5);
    canvas.width = Math.round(width * devicePixelRatio);
    canvas.height = Math.round(height * devicePixelRatio);
    context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    const densityDivisor = lowPower || width < 600 ? 34_000 : 25_000;
    const maximum = lowPower || width < 600 ? 28 : 64;
    const count = Math.min(
      maximum,
      Math.max(12, Math.round((width * height) / densityDivisor)),
    );
    particles = Array.from({ length: count }, () =>
      createParticle(width, height),
    );
    draw(0);
  }

  function draw(deltaSeconds) {
    context.clearRect(0, 0, width, height);
    for (const particle of particles) {
      particle.y -= particle.speed * deltaSeconds;
      particle.x += Math.sin(particle.y * 0.006 + particle.depth) * deltaSeconds * 2;
      if (particle.y < -8) {
        particle.y = height + 8;
        particle.x = Math.random() * width;
      }
      context.beginPath();
      context.fillStyle = `hsla(${particle.hue} 95% 68% / ${particle.alpha})`;
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  function schedule() {
    if (!frameId && enabled && visible && !document.hidden) {
      frameId = requestAnimationFrame(tick);
    }
  }

  function tick(timestamp) {
    frameId = 0;
    if (!enabled || !visible || document.hidden) return;
    const elapsed = Math.min(0.05, Math.max(0, (timestamp - lastTime) / 1000));
    if (!lastTime || timestamp - lastTime >= 30) {
      draw(lastTime ? elapsed : 0);
      lastTime = timestamp;
    }
    schedule();
  }

  const resizeObserver =
    "ResizeObserver" in globalThis ? new ResizeObserver(resize) : null;
  resizeObserver?.observe(canvas);
  if (!resizeObserver) window.addEventListener("resize", resize, { passive: true });

  const intersectionObserver =
    "IntersectionObserver" in globalThis
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible) schedule();
        })
      : null;
  intersectionObserver?.observe(canvas);

  const visibilityHandler = () => {
    lastTime = 0;
    schedule();
  };
  const motionHandler = (event) => {
    enabled = event.detail.enabled;
    lastTime = 0;
    if (!enabled) {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0;
      context.clearRect(0, 0, width, height);
    } else {
      schedule();
    }
  };
  document.addEventListener("visibilitychange", visibilityHandler);
  globalThis.addEventListener("funisp:motionchange", motionHandler);
  resize();
  schedule();

  return () => {
    if (frameId) cancelAnimationFrame(frameId);
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", visibilityHandler);
    globalThis.removeEventListener("funisp:motionchange", motionHandler);
  };
}

export function initParticles() {
  return queryAll("[data-particle-canvas]").map(initParticleCanvas);
}
