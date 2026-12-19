import { createContext, useContext, useEffect, useRef, useState } from "react";

const drawings = import.meta.glob("./assets/*.svg", { eager: true, query: "?raw", import: "default" });
export function Icon({ name, className = "" }) {
  // The only SVGs loaded here are local files bundled at build time.
  return (
    <span
      className={"icon " + name + " " + className}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: drawings["./assets/" + name + ".svg"] }}
    />
  );
}

export const ArtContext = createContext(null);
export const defaults = { velocity: 4, scale: 5, noise: 2 };
const tau = 2 * Math.PI;

// Each figure has its own parametric path. Draw in a fixed coordinate space
// and scale the backing store independently for high-density screens.
function draw(ctx, variant, time, opts, pointer, color, fit) {
  const { width: w, height: h } = ctx.canvas;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.translate(w * (0.5 + pointer.x), h * (0.5 + pointer.y));
  const scale = (fit ? Math.min(w / 300, h / 320) : w / 300) * (0.5 + opts.scale / 10);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.72;
  ctx.globalAlpha = 0.75;
  const noise = opts.noise / 10;
  const kind = (variant - 1) % 4;
  if (kind === 0) {
    // Mirror a fan of line segments around the centre, like a kaleidoscope.
    ctx.rotate(0.1 * Math.sin(time));
    for (let spoke = 0; spoke < 8; spoke++) {
      ctx.rotate(tau / 8);
      for (const sign of [-1, 1]) {
        ctx.save();
        ctx.scale(sign, 1);
        for (let j = 0; j < 25; j++) {
          const a = j / 24;
          const r = 91 + 24 * Math.cos(time * 0.87) + 14 * Math.cos(a * tau);
          const jitter = Math.sin(j * 83.23 + time * 3) * noise * 14;
          const b = (a * tau) / 16;
          const len = 29 + Math.sin(a * 6.8 + time) * 19;
          const tilt = 5 * a + time * 0.69;
          const x = r * Math.sin(b) + jitter,
            y = r * Math.cos(b) + jitter;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + len * Math.sin(tilt), y + len * Math.cos(tilt));
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  } else {
    const count = kind === 1 ? 62 : 65;
    for (let i = 0; i < count; i++) {
      const u = i / count;
      const phase = u * tau + time * 0.34;
      const wiggle = noise * Math.sin(phase * 8);
      ctx.save();
      ctx.beginPath();
      if (kind === 1) {
        ctx.translate((u - 0.5) * 430, 49 * Math.sin(phase * 1.64) + wiggle);
        ctx.rotate(phase * 2.5);
        ctx.ellipse(0, 0, 41 + 12 * Math.sin(phase * 1.8), 20 + 5 * Math.cos(phase * 2.8), 0, 0, tau);
      } else if (kind === 2) {
        ctx.translate(85 * Math.cos(phase), 57 * Math.sin(phase * 2));
        ctx.rotate(phase * 5.5 + time);
        ctx.ellipse(0, 0, 40, 12 + wiggle, 0, 0, tau);
      } else {
        ctx.rotate(phase);
        ctx.translate(66 + 24 * Math.sin(i * 23.25 + time), 0);
        ctx.rotate(0.22 * Math.sin(7 * phase));
        ctx.rect(-50, -6, 93 + wiggle * 12, 12);
      }
      ctx.restore();
      ctx.stroke();
    }
  }
}

export function GenerativeCanvas({ variant, settings, theme, paused, fit = false }) {
  const ref = useRef(null);
  const pointer = useRef({ x: 0, y: 0 });
  const elapsed = useRef(0);
  const [dragging, setDragging] = useState(false);
  const repaint = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const color = getComputedStyle(canvas).color;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame,
      last = 0,
      shown = false;
    const paint = () => draw(ctx, variant, elapsed.current, settings, pointer.current, color, fit);
    repaint.current = paint;
    function tick(now) {
      if (now - last >= 1000 / 30) {
        elapsed.current += (Math.min(now - last, 80) * settings.velocity * (dragging ? 10 : 1)) / 6500;
        last = now;
        paint();
      }
      frame = requestAnimationFrame(tick);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      if (!shown) return;
      paint();
      if (!(paused ?? motion.matches) && settings.velocity) frame = requestAnimationFrame(tick);
    }
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      refresh();
    });
    const observer = new IntersectionObserver(([entry]) => {
      shown = entry.isIntersecting;
      refresh();
    });
    resize.observe(canvas);
    observer.observe(canvas);
    motion.addEventListener("change", refresh);
    return () => {
      repaint.current = null;
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", refresh);
    };
  }, [variant, settings, dragging, theme, paused, fit]);
  return (
    <>
      <canvas
        ref={ref}
        aria-label="Animated line study. Drag to reposition and speed up."
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const bounds = e.currentTarget.getBoundingClientRect();
          const clamp = (x) => Math.min(0.42, Math.max(-0.42, x));
          pointer.current = {
            x: clamp((e.clientX - bounds.left) / bounds.width - 0.5),
            y: clamp((e.clientY - bounds.top) / bounds.height - 0.5),
          };
          repaint.current?.();
        }}
        onLostPointerCapture={() => {
          setDragging(false);
          pointer.current = { x: 0, y: 0 };
        }}
      />
      {dragging && !paused && settings.velocity > 0 && <span className="speed mono">10x</span>}
    </>
  );
}

export function Figure({ number, variant = number }) {
  const { settings, setSettings, openShell, theme } = useContext(ArtContext);
  const [edit, setEdit] = useState(false);
  return (
    <figure className="figure">
      <figcaption className="mono">
        <button aria-label="Edit in Shell" onClick={() => openShell("art")}>
          <Icon name="terminal" />
        </button>
        <span>[ Fig. {number} ]</span>
        <button aria-label="Art controls" aria-expanded={edit} onClick={() => setEdit(!edit)}>
          <Icon name={edit ? "close" : "settings"} />
        </button>
      </figcaption>
      <div className="viewport">
        <Icon name="grid" />
        <GenerativeCanvas variant={variant} settings={settings} theme={theme} />
        {edit && (
          <div className="settings-panel mono">
            {Object.keys(defaults).map((prop) => (
              <label key={prop}>
                {prop}
                <input
                  type="range"
                  aria-label={prop}
                  min={prop === "scale" ? 1 : 0}
                  max="10"
                  value={settings[prop]}
                  onChange={(e) => setSettings({ ...settings, [prop]: Number(e.target.value) })}
                />
                {settings[prop]}
              </label>
            ))}
            <button onClick={() => setSettings(defaults)}>Reset</button>
          </div>
        )}
      </div>
    </figure>
  );
}
