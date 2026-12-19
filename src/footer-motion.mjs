// Fit the complete word and a short, receding trail inside the footer.
export function footerLayers(width, height, aspect, progress) {
  const face = Math.min((width - 8) / aspect, height * 0.68);
  const trail = Math.min(face * 0.75, height - face - 12);
  const count = Math.max(0, Math.min(8, Math.floor(trail / 5)));
  const layers = [];
  for (let i = count; i >= 0; i--) {
    const depth = i / (count || 1);
    layers.push({
      height: face * (0.78 + 0.22 * progress - 0.16 * depth),
      center: (height - trail) / 2 + depth * trail,
      opacity: i === 0 ? 1 : 0.7 - 0.64 * depth,
    });
  }
  return layers;
}

export function animateFooter(canvas, word) {
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let progress = 0;
  let target = 0;
  let visible = false;

  function paint() {
    frame = 0;
    progress += (target - progress) * 0.1;
    if (Math.abs(target - progress) < 0.001) progress = target;
    const { clientWidth: width, clientHeight: height } = canvas;
    ctx.clearRect(0, 0, width, height);
    const bounds = ctx.measureText(word);
    const inkWidth = bounds.actualBoundingBoxLeft + bounds.actualBoundingBoxRight;
    const inkHeight = bounds.actualBoundingBoxAscent + bounds.actualBoundingBoxDescent;
    if (!inkWidth || !inkHeight) return;

    const x = bounds.actualBoundingBoxLeft - inkWidth / 2;
    const y = bounds.actualBoundingBoxAscent - inkHeight / 2;
    for (const layer of footerLayers(width, height, inkWidth / inkHeight, progress)) {
      const scale = layer.height / inkHeight;
      ctx.save();
      ctx.translate(width / 2, layer.center);
      ctx.scale(scale, scale);
      ctx.lineWidth = (width < 600 ? 1.8 : 2.6) / scale;
      ctx.globalAlpha = layer.opacity;
      ctx.strokeText(word, x, y);
      ctx.globalAlpha = 1;
      ctx.fillText(word, x, y);
      ctx.restore();
    }
    if (progress !== target) frame = requestAnimationFrame(paint);
  }

  function update() {
    if (!visible) return;
    const rect = canvas.getBoundingClientRect();
    target = Math.max(0, Math.min(1, (innerHeight - rect.top) / rect.height));
    if (reduced.matches) progress = target = 1;
    if (!frame) frame = requestAnimationFrame(paint);
  }

  const resize = new ResizeObserver(() => {
    const ratio = window.devicePixelRatio;
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    ctx.scale(ratio, ratio);
    ctx.font = "120px sans-serif";
    ctx.letterSpacing = "-5px";
    const style = getComputedStyle(canvas);
    ctx.strokeStyle = style.color;
    ctx.fillStyle = style.backgroundColor;
    update();
  });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      window.addEventListener("scroll", update, { passive: true });
      update();
    } else {
      window.removeEventListener("scroll", update);
      cancelAnimationFrame(frame);
      frame = progress = 0;
    }
  });
  resize.observe(canvas);
  observer.observe(canvas);
  reduced.addEventListener("change", update);
  window.addEventListener("resize", update);
  return () => {
    observer.disconnect();
    resize.disconnect();
    cancelAnimationFrame(frame);
    reduced.removeEventListener("change", update);
    window.removeEventListener("resize", update);
    window.removeEventListener("scroll", update);
  };
}
