// Each original point-cloud render has matching projected motion paths.
// Raster detail stays on the image layer. Only the traveling highlights need repainting.
export function attachParticles(stage, canvas, index) {
  const c = canvas.getContext("2d");
  if (!c) return () => {};
  let visible = true,
    disposed = false,
    inside = false,
    paths = [];
  let mx = 0,
    my = 0,
    dx = 0,
    dy = 0,
    prev = 0,
    time = 0,
    raf = 0;
  const abort = new AbortController();
  fetch("/shahad/art" + index + ".json", { signal: abort.signal })
    .then((r) => (r.ok ? r.json() : []))
    .then((rows) => {
      if (!disposed && Array.isArray(rows)) paths = rows;
    })
    .catch(() => {}); // A missing path file still leaves the complete, visible sculpture.

  function paint(now) {
    raf = 0;
    if (disposed || !visible || document.hidden) return;
    raf = requestAnimationFrame(paint);
    if (now - prev < 30) return;
    time += Math.min(60, now - prev) * 0.001;
    prev = now;
    dx += (mx - dx) * 0.12;
    dy += (my - dy) * 0.12;
    stage.style.transform =
      "translate(-50%,-50%) perspective(850px) rotateX(" +
      -dy * 10 +
      "deg) rotateY(" +
      dx * 12 +
      "deg) rotateZ(" +
      2 * Math.sin(time * 0.42) +
      "deg)";
    c.setTransform(1.5, 0, 0, 1.5, 0, 0);
    c.clearRect(0, 0, 768, 768);
    c.globalCompositeOperation = "lighter";
    paths.forEach((p, i) => {
      const len = p.length / 3,
        loc = (time * (3.8 + (i % 6)) + i * 13) % len;
      for (let j = 0; j < 12; j++) {
        const u = (loc - j * 0.19 + len) % len,
          a = Math.floor(u) * 3,
          b = (a + 3) % p.length,
          f = u % 1;
        const x = p[a] + (p[b] - p[a]) * f,
          y = p[a + 1] + (p[b + 1] - p[a + 1]) * f;
        const r =
          (j === 0 ? 1.65 : 0.79) * (p[a + 2] / 54 + 0.68) * (1 - j / 16);
        c.fillStyle = j ? "#ff751c" : "#ffde9f";
        c.globalAlpha = (1 - j / 12) * 0.78;
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }
    });
    if (inside) {
      c.globalAlpha = 1;
      const x = 384 + dx * 768,
        y = 384 + dy * 768,
        g = c.createRadialGradient(x, y, 0, x, y, 104);
      g.addColorStop(0, "#ffa06042");
      g.addColorStop(1, "#fd712000");
      c.fillStyle = g;
      c.fillRect(0, 0, 768, 768);
      c.strokeStyle = "#ffc18c95";
      c.lineWidth = 1;
      for (let i = 0; i < 9; i++) {
        const a = time * 0.26 + i * 2.4,
          r = 40 + 26 * Math.sin(time * 1.5 + i * 2);
        const px = x + r * Math.cos(a),
          py = y + r * Math.sin(a);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(px, py);
        c.stroke();
        c.fillStyle = "#ffc48c";
        c.beginPath();
        c.arc(px, py, 2.3, 0, Math.PI * 2);
        c.fill();
      }
    }
  }
  function run() {
    if (!raf && !disposed && visible && !document.hidden)
      raf = requestAnimationFrame(paint);
  }
  function move(e) {
    const rect = stage.getBoundingClientRect();
    mx = (e.clientX - rect.left) / rect.width - 0.5;
    my = (e.clientY - rect.top) / rect.height - 0.5;
    inside = true;
  }
  function leave() {
    mx = my = 0;
    inside = false;
  }
  stage.addEventListener("pointermove", move);
  stage.addEventListener("pointerleave", leave);
  stage.addEventListener("pointercancel", leave);
  const observer =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(([e]) => {
          visible = e.isIntersecting;
          run();
        });
  observer?.observe(stage);
  document.addEventListener("visibilitychange", run);
  run();
  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    abort.abort();
    observer?.disconnect();
    document.removeEventListener("visibilitychange", run);
    stage.removeEventListener("pointermove", move);
    stage.removeEventListener("pointerleave", leave);
    stage.removeEventListener("pointercancel", leave);
    stage.style.removeProperty("transform");
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
  };
}
