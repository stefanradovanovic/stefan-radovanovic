// Keep the original image intact. Each moving grain owns a small patch of its
// pixels, so the halftone and the transparent silhouette survive reassembly.
export function sandField(source, width, size, brushRadius, random = Math.random) {
  const height = source.length / width;
  // Reuse the same buffers over repeated passes. Only step grains in the wake.
  const cols = Math.ceil(width / size);
  const count = cols * Math.ceil(height / size);
  const moving = new Uint32Array(count);
  const home = new Uint32Array(count);
  const offsetX = new Float32Array(count);
  const offsetY = new Float32Array(count);
  const vx = new Float32Array(count);
  const vy = new Float32Array(count);
  const mobility = new Float32Array(count);
  const slip = new Float32Array(count);
  const strength = new Float32Array(count);
  const age = new Float32Array(count);
  const release = new Float32Array(count);
  let active = 0;

  function scatter(from, to, radius = brushRadius) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.hypot(dx, dy);
    const seconds = Math.min(0.08, Math.max(1 / 144, (to.time - from.time) / 1000 || 1 / 60));
    // Keep some extra range for flicks without throwing the whole print off
    // the canvas. A slow stroke still parts the grains at the point of contact.
    const speed = radius * 16 * (1 - Math.exp(-length / (seconds * radius * 16)));
    // Ease out of a hold. Tiny changes in position shouldn't launch a fresh
    // burst of sand with the force of an initial impact.
    const impact = length ? 0.18 + 0.82 * Math.min(1, speed / (radius * 5)) : 1;
    const ux = length ? dx / length : 0;
    const uy = length ? dy / length : 0;
    const left = Math.min(from.x, to.x) - radius;
    const right = Math.max(from.x, to.x) + radius;
    const top = Math.min(from.y, to.y) - radius;
    const bottom = Math.max(from.y, to.y) + radius;

    function push(k, x, y, i) {
      // Sweep a circular brush along the stroke. Contact is with the displaced
      // grain, so a reverse pass can catch sand that is already in flight.
      const along = (x - from.x) * ux + (y - from.y) * uy;
      const t = Math.max(0, Math.min(length, along));
      const rx = x - from.x - ux * t;
      const ry = y - from.y - uy * t;
      const d2 = rx * rx + ry * ry;
      if (d2 >= radius * radius) return;
      const distance = Math.sqrt(d2);
      const depth = 1 - distance / radius;
      const pressure = depth * depth * (3 - 2 * depth);
      if (pressure < 0.018) return;
      if (!strength[k]) {
        moving[active++] = k;
        home[k] = i;
        mobility[k] = 0.60 + random() * 0.62;
        slip[k] = (random() - 0.5) * 0.72;
        release[k] = 0.10 + random() * 0.19;
      }
      // A rounded leading edge carries the center forward and deflects the
      // flanks. Sampling only the nearest point would split a flick in two.
      const lead = Math.min(t, radius * 0.36);
      const ax = rx + ux * lead;
      const ay = ry + uy * lead;
      const norm = Math.sqrt(ax * ax + ay * ay);
      const nx = norm ? ax / norm : length ? ux : Math.cos(slip[k] * 9);
      const ny = norm ? ay / norm : length ? uy : Math.sin(slip[k] * 9);
      const closing = Math.max(0, speed * (ux * nx + uy * ny));
      const target = (closing + radius * 4.3 * depth * impact) * mobility[k];
      const impulse = Math.max(0, target - vx[k] * nx - vy[k] * ny) * pressure;
      // Friction carries some sideways momentum around the moving edge.
      const shear = (speed * uy - vy[k]) * nx - (speed * ux - vx[k]) * ny;
      const slide = slip[k] * impulse + shear * pressure * 0.24;
      vx[k] += nx * impulse - ny * slide;
      vy[k] += ny * impulse + nx * slide;
      strength[k] = Math.max(strength[k], pressure);
      age[k] = 0;
    }

    // Test moving grains in world coordinates before waking new ones.
    for (let n = 0; n < active; n++) {
      const k = moving[n];
      const i = home[k];
      const x = i % width + offsetX[k];
      const y = Math.floor(i / width) + offsetY[k];
      if (x >= left && x <= right && y >= top && y <= bottom) push(k, x, y, i);
    }
    const x0 = Math.max(0, Math.ceil(left / size) * size);
    const y0 = Math.max(0, Math.ceil(top / size) * size);
    for (let y = y0; y <= Math.min(bottom, height - size); y += size) {
      for (let x = x0; x <= Math.min(right, width - size); x += size) {
        const i = y * width + x;
        const k = (y / size) * cols + x / size;
        if (source[i] && !strength[k]) push(k, x, y, i);
      }
    }
  }

  function draw(pixels, seconds, pointer = null, radius = brushRadius) {
    pixels.set(source);
    const drag = Math.exp(-8 * seconds);
    const drift = (1 - drag) / 8;
    const spring = Math.exp(-11 * seconds);
    const repel = 1 - Math.exp(-32 * seconds);
    let remaining = 0;
    for (let n = 0; n < active; n++) {
      const k = moving[n];
      age[k] += seconds;
      const i = home[k];
      if (age[k] <= release[k]) {
        // Air resistance slows the brush impulse while gravity pulls down.
        const fall = radius * 1.04 * strength[k];
        offsetX[k] += vx[k] * drift;
        offsetY[k] += (vy[k] - fall) * drift + fall * seconds;
        vx[k] *= drag;
        vy[k] = (vy[k] - fall) * drag + fall;
      } else {
        // A critically damped spring preserves momentum as the print reforms.
        const sx = (vx[k] + 11 * offsetX[k]) * seconds;
        const sy = (vy[k] + 11 * offsetY[k]) * seconds;
        offsetX[k] = (offsetX[k] + sx) * spring;
        offsetY[k] = (offsetY[k] + sy) * spring;
        vx[k] = (vx[k] - 11 * sx) * spring;
        vy[k] = (vy[k] - 11 * sy) * spring;
      }
      // Maintain a soft exclusion zone even when the pointer is motionless.
      // Remove only inward velocity. Grains can still roll around the rim.
      if (pointer) {
        const dx = i % width + offsetX[k] - pointer.x;
        const dy = Math.floor(i / width) + offsetY[k] - pointer.y;
        const d2 = dx * dx + dy * dy;
        const rim = radius * (0.11 + mobility[k] * 0.39);
        if (d2 < rim * rim) {
          const distance = Math.sqrt(d2);
          const nx = distance ? dx / distance : Math.cos(slip[k] * 9);
          const ny = distance ? dy / distance : Math.sin(slip[k] * 9);
          const push = (rim - distance) * repel;
          const inward = Math.min(0, vx[k] * nx + vy[k] * ny);
          offsetX[k] += nx * push;
          offsetY[k] += ny * push;
          vx[k] -= nx * inward;
          vy[k] -= ny * inward;
          // Keep these grains ready to spring home as soon as contact ends.
          age[k] = Math.min(age[k], release[k]);
        }
      }
      if (age[k] > release[k] && (
        age[k] >= release[k] + 0.84 ||
        (Math.abs(offsetX[k]) + Math.abs(offsetY[k]) < 0.45 && Math.abs(vx[k]) + Math.abs(vy[k]) < 6)
      )) {
        offsetX[k] = offsetY[k] = vx[k] = vy[k] = strength[k] = 0;
        continue;
      }
      moving[remaining++] = k;
      for (let row = i; row < i + width * size; row += width) {
        for (let j = 0; j < size; j++) pixels[row + j] = 0;
      }
    }
    // Vacate all starting positions before drawing grains on top of each other.
    active = remaining;
    for (let n = 0; n < active; n++) {
      const k = moving[n];
      const i = home[k];
      const x = i % width + Math.round(offsetX[k]);
      const y = Math.floor(i / width) + Math.round(offsetY[k]);
      if (x < 0 || y < 0 || x + size > width || y + size > height) continue;
      for (let row = 0; row < size; row++) {
        const dest = (y + row) * width + x;
        const src = i + row * width;
        for (let j = 0; j < size; j++) {
          if (source[src + j]) pixels[dest + j] = source[src + j];
        }
      }
    }
    return active;
  }

  return { scatter, draw };
}

// Each cursor stroke has a start, a bend and a duration in milliseconds.
// Its end is the next start. A short backtrack breaks up the longer swipes.
const strokes = [
  [-0.08, 0.40, 0.42, 0.80, 1280],
  [ 0.92, 0.56, 0.38, 0.02, 1120],
  [ 0.12, 0.56, 0.14, 0.88, 750],
  [ 0.49, 0.91, 0.29, 0.90, 480],
  [ 0.22, 0.72, 0.76, 0.45, 1330],
  [ 0.42,-0.09, 0.78, 0.16, 1600],
  [ 0.84, 0.94, 0.28, 0.95, 1440],
];

export function animatePortrait(print) {
  const canvas = print.querySelector("canvas");
  const layers = [...print.querySelectorAll("img")];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 759px)");
  const context = canvas.getContext("2d");
  if (!context) return;
  const path = [];
  let field, frame, previous, lastTime, lastInput, image, pixels;
  let touch, holdTimer, hover;
  let visible = false, sweepTimer, sweep;

  function stopSweep() {
    clearTimeout(sweepTimer);
    if (sweep) previous = null; // Never connect the simulated cursor to a real finger.
    sweep = null;
  }

  function scheduleSweep() {
    stopSweep();
    if (!visible || !mobile.matches || motion.matches || document.hidden || touch || hover) return;
    sweepTimer = setTimeout(() => {
      const rect = print.getBoundingClientRect();
      if (!rect.width || !rect.height || layers.some(img => !img.naturalWidth)) return;
      if (!field) prepare(rect);
      sweep = { index: 0, radius: canvas.width / 1.3 * 0.12 };
      if (frame == null) frame = requestAnimationFrame(tick);
    }, 450);
  }

  function rest() {
    lastTime = null;
    print.classList.remove("scattering");
    canvas.hidden = true;
  }

  function prepare(rect) {
    const scale = Math.min(devicePixelRatio, 2);
    const width = Math.round(rect.width * scale);
    const height = Math.round(rect.height * scale);
    // Extra space matches the 15% bleed on each side of the canvas in CSS.
    const padX = Math.round(width * 0.15);
    const padY = Math.round(height * 0.15);
    canvas.width = width + 2 * padX;
    canvas.height = height + 2 * padY;
    for (const layer of layers) {
      context.globalAlpha = Number(getComputedStyle(layer).opacity);
      context.drawImage(layer, padX, padY, width, height);
    }
    image = context.getImageData(0, 0, canvas.width, canvas.height);
    pixels = new Uint32Array(image.data.buffer);
    const size = Math.max(1, Math.round(scale), Math.ceil(width / 515));
    field = sandField(pixels.slice(), canvas.width, size, width * 0.165);
  }

  function moveCursor(now) {
    sweep.start ??= now;
    const [x, y, bendX, bendY, duration] = strokes[sweep.index];
    const next = (sweep.index + 1) % strokes.length;
    const [endX, endY] = strokes[next];
    const progress = Math.min(1, (now - sweep.start) / duration);
    // Accelerate into each flick and slow down before reversing.
    const t = progress * progress * (3 - 2 * progress);
    const curve = (a, b, c) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t ** 2 * c;
    queuePoint(curve(x, bendX, endX), curve(y, bendY, endY), now);
    if (progress === 1) {
      sweep.index = next;
      sweep.start = Math.max(sweep.start + duration, now - 32);
    }
  }

  function tick(now) {
    frame = null;
    if (sweep) moveCursor(now);
    if (path.length) lastInput = now;
    // Retain bends and quick reversals between paints. Collapse tiny samples
    // from high-frequency mice so they don't trigger redundant full passes.
    for (let i = 0; i < path.length; i++) {
      const point = path[i];
      const next = path[i + 1];
      if (point && previous && next) {
        const dx = point.x - previous.x;
        const dy = point.y - previous.y;
        if (Math.hypot(dx, dy) < canvas.width * 0.035 &&
            dx * (next.x - point.x) + dy * (next.y - point.y) > 0) continue;
      }
      if (point) field.scatter(previous ?? point, point, sweep?.radius);
      previous = point;
    }
    path.length = 0;
    const elapsed = lastTime ? Math.min(0.064, (now - lastTime) / 1000) : 1 / 120;
    lastTime = now;
    if (!field.draw(pixels, elapsed, previous, sweep?.radius)) {
      // Keep moving through transparent parts of the silhouette.
      if (sweep) frame = requestAnimationFrame(tick);
      return rest();
    }
    context.putImageData(image, 0, 0);
    if (canvas.hidden) {
      canvas.hidden = false;
      print.classList.add("scattering");
    }
    // Keep the cleared patch on the canvas without repainting it indefinitely.
    // Release or movement wakes the same grains from their resting positions.
    if (previous && now - lastInput > 1350) lastTime = null;
    else frame = requestAnimationFrame(tick);
  }

  function sample(event, rect = print.getBoundingClientRect()) {
    if (motion.matches || layers.some((img) => !img.naturalWidth)) return;
    if (!rect.width || !rect.height) return;
    if (!field) prepare(rect);
    queuePoint((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height, event.timeStamp);
    if (frame == null) frame = requestAnimationFrame(tick);
  }

  function queuePoint(x, y, time) {
    const point = {
      time,
      x: (x + 0.15) * canvas.width / 1.3,
      y: (y + 0.15) * canvas.height / 1.3,
    };
    const last = path.length ? path.at(-1) : previous;
    if (last && Math.hypot(point.x - last.x, point.y - last.y) < (touch ? 0.8 : 0.1)) return;
    path.push(point);
  }

  function leave() {
    clearTimeout(holdTimer);
    const interacting = touch || hover;
    touch = hover = null;
    if (interacting) scheduleSweep();
    if (!(path.length ? path.at(-1) : previous)) return;
    path.push(null);
    if (frame == null) frame = requestAnimationFrame(tick);
  }

  function startTouch() {
    clearTimeout(holdTimer);
    touch.active = true;
    sample(touch.start);
  }

  function down(event) {
    if (event.pointerType !== "touch" || motion.matches) return;
    leave();
    if (!event.isPrimary) return; // Leave two-finger gestures to the browser.
    stopSweep();
    touch = { start: event, active: false };
    holdTimer = setTimeout(startTouch, 130);
  }

  function move(event) {
    if (event.pointerType !== "touch") {
      if (!touch && !motion.matches) {
        stopSweep();
        hover = { clientX: event.clientX, clientY: event.clientY };
        sample(event);
      }
      return;
    }
    if (touch?.start.pointerId !== event.pointerId) return;
    if (!touch.active) {
      const dx = Math.abs(event.clientX - touch.start.clientX);
      const dy = Math.abs(event.clientY - touch.start.clientY);
      if (Math.max(dx, dy) < 6) return;
      if (dy >= dx) return leave();
      startTouch();
    }
    sample(event);
  }

  // On a desktop wheel scroll the print can move beneath a stationary cursor.
  function scroll(event) {
    if (!hover) return;
    const rect = print.getBoundingClientRect();
    if (hover.clientY < rect.top || hover.clientY > rect.bottom) return leave();
    sample({ ...hover, timeStamp: event.timeStamp }, rect);
  }

  function end(event) {
    if (event.pointerType === "touch") {
      if (touch?.start.pointerId !== event.pointerId) return;
    } else if (touch || event.type === "pointerup" || event.type === "lostpointercapture") return;
    leave();
  }

  function invalidate() {
    stopSweep();
    clearTimeout(holdTimer);
    cancelAnimationFrame(frame);
    touch = hover = frame = previous = field = image = pixels = null;
    path.length = 0;
    rest();
  }
  function reset() {
    invalidate();
    scheduleSweep();
  }
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.5;
    if (visible) scheduleSweep();
    else if (mobile.matches) invalidate();
  }, { threshold: 0.5 });
  visibility.observe(print);
  const observer = new ResizeObserver(reset);
  observer.observe(print);
  const listeners = {
    pointerdown: down,
    pointerenter: move,
    pointermove: move,
    pointerup: end,
    pointerleave: end,
    pointercancel: end,
    lostpointercapture: end,
  };
  for (const [name, handler] of Object.entries(listeners)) {
    print.addEventListener(name, handler, { passive: true });
  }
  window.addEventListener("blur", leave);
  window.addEventListener("scroll", scroll, { passive: true });
  for (const layer of layers) layer.addEventListener("load", reset);
  mobile.addEventListener("change", reset);
  motion.addEventListener("change", reset);
  document.addEventListener("visibilitychange", reset);
  return () => {
    visibility.disconnect();
    observer.disconnect();
    for (const [name, handler] of Object.entries(listeners)) {
      print.removeEventListener(name, handler);
    }
    window.removeEventListener("blur", leave);
    window.removeEventListener("scroll", scroll);
    for (const layer of layers) layer.removeEventListener("load", reset);
    mobile.removeEventListener("change", reset);
    motion.removeEventListener("change", reset);
    document.removeEventListener("visibilitychange", reset);
    invalidate();
  };
}
