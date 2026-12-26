// Mưa mã vàng ở nền trang, vẽ bằng canvas 2D, dừng khi tab bị ẩn.
export function startRain(canvas, { reduced = false } = {}) {
  const ctx = canvas.getContext("2d");
  const chars = "01{}<>/=;()[]$#&+*".split("");
  const size = 16;
  let w = 0, h = 0, dpr = 1, cols = 0, drops = [];

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `${size}px "JetBrains Mono", ui-monospace, monospace`;
    cols = Math.ceil(w / size);
    drops = Array.from({ length: cols }, () => Math.random() * -40);
  };

  const step = () => {
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    for (let i = 0; i < cols; i++) {
      const y = drops[i] * size;
      if (y > 0) {
        ctx.fillStyle = "#ffe08a";
        ctx.fillText(chars[(Math.random() * chars.length) | 0], i * size, y);
        ctx.fillStyle = "rgba(224,185,74,0.55)";
        ctx.fillText(chars[(Math.random() * chars.length) | 0], i * size, y - size);
      }
      if (y > h && Math.random() > 0.975) drops[i] = Math.random() * -20;
      drops[i] += 0.5 + (i % 5) * 0.08;
    }
  };

  resize();
  window.addEventListener("resize", resize);

  if (reduced) {
    for (let i = 0; i < 40; i++) step();
    return;
  }

  let last = 0;
  const loop = (now) => {
    if (!document.hidden && now - last > 50) {
      last = now;
      step();
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
