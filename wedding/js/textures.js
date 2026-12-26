// Vẽ các mặt của tấm thiệp lên canvas 2D, sau đó Three.js dùng làm texture.
export const W = 1024;
export const H = 1434;

const C = {
  hi: "#ffe08a",
  mid: "#e0b94a",
  lo: "#9c7a22",
  ink: "#efe6d0",
  mute: "#9a8c6c",
  bg1: "#0f0b06",
  bg2: "#1a130a",
};
const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
const SERIF = '"Playfair Display", Georgia, serif';

export const ready = () =>
  Promise.all([
    document.fonts.load(`400 28px ${MONO}`, "abc ạềổ"),
    document.fonts.load(`700 28px ${MONO}`, "abc ạềổ"),
    document.fonts.load(`italic 600 80px ${SERIF}`, "Vũ Vân ạềổ"),
  ]).catch(() => {});

function newCanvas() {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  return [c, c.getContext("2d")];
}

function goldGradient(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, C.hi);
  g.addColorStop(0.35, C.mid);
  g.addColorStop(0.7, C.lo);
  g.addColorStop(1, C.hi);
  return g;
}

function spacing(ctx, px) {
  if ("letterSpacing" in ctx) ctx.letterSpacing = px + "px";
}

function paper(ctx) {
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, C.bg2);
  bg.addColorStop(1, C.bg1);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "rgba(224,185,74,0.055)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
    ctx.stroke();
  }

  const g = goldGradient(ctx, 0, 0, W, H);
  ctx.strokeStyle = g;
  ctx.lineWidth = 3;
  ctx.strokeRect(30, 30, W - 60, H - 60);
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1;
  ctx.strokeRect(46, 46, W - 92, H - 92);
  ctx.globalAlpha = 1;

  // Góc kiểu ngoặc vuông của editor.
  ctx.lineWidth = 8;
  ctx.strokeStyle = C.hi;
  const L = 70, o = 30;
  for (const [x, y, sx, sy] of [[o, o, 1, 1], [W - o, o, -1, 1], [o, H - o, 1, -1], [W - o, H - o, -1, -1]]) {
    ctx.beginPath();
    ctx.moveTo(x, y + sy * L);
    ctx.lineTo(x, y);
    ctx.lineTo(x + sx * L, y);
    ctx.stroke();
  }
}

function tokens(ctx, x, y, parts, size = 30, weight = 400) {
  ctx.font = `${weight} ${size}px ${MONO}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  spacing(ctx, 0);
  let cx = x;
  for (const [text, color] of parts) {
    ctx.fillStyle = color;
    ctx.fillText(text, cx, y);
    cx += ctx.measureText(text).width;
  }
}

function centered(ctx, text, y, font, fill, glow = 0, ls = 0, maxW = W - 180) {
  ctx.font = font;
  // Tự thu nhỏ cỡ chữ cho tên dài vừa khung.
  let size = parseFloat(font.match(/(\d+(?:\.\d+)?)px/)[1]);
  spacing(ctx, ls);
  while (ctx.measureText(text).width > maxW && size > 12) {
    size -= 2;
    ctx.font = font.replace(/\d+(?:\.\d+)?px/, size + "px");
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  spacing(ctx, ls);
  ctx.fillStyle = fill;
  if (glow) {
    ctx.shadowColor = "rgba(255,200,80,0.75)";
    ctx.shadowBlur = glow;
  }
  ctx.fillText(text, W / 2 + ls / 2, y);
  ctx.shadowBlur = 0;
  spacing(ctx, 0);
}

function centeredAt(ctx, text, x, y, font, fill, ls = 0, maxW = 400) {
  ctx.font = font;
  let size = parseFloat(font.match(/(\d+(?:\.\d+)?)px/)[1]);
  spacing(ctx, ls);
  while (ctx.measureText(text).width > maxW && size > 12) {
    size -= 2;
    ctx.font = font.replace(/\d+(?:\.\d+)?px/, size + "px");
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = fill;
  ctx.fillText(text, x + ls / 2, y);
  spacing(ctx, 0);
}

function divider(ctx, y) {
  const g = ctx.createLinearGradient(110, 0, W - 110, 0);
  g.addColorStop(0, "rgba(224,185,74,0)");
  g.addColorStop(0.5, C.mid);
  g.addColorStop(1, "rgba(224,185,74,0)");
  ctx.fillStyle = g;
  ctx.fillRect(110, y, W - 220, 2);
}

function wrap(ctx, text, maxW) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

/* ---------- mặt ngoài ---------- */
export function drawFront(cfg, parts) {
  const [cv, ctx] = newCanvas();
  paper(ctx);
  tokens(ctx, 92, 128, [["// ", C.lo], ["le-thanh-hon.js", C.mute]], 26);
  tokens(ctx, 92, 176, [["import ", C.lo], ["{ tinhYeu }", C.mid], [" from ", C.lo], ['"trai-tim"', C.hi], [";", C.mute]], 26);

  const gold = goldGradient(ctx, 0, 380, 0, 900);
  centered(ctx, cfg.groom.name, 520, `italic 600 200px ${SERIF}`, gold, 38);
  centered(ctx, "&", 650, `italic 600 110px ${SERIF}`, C.hi, 30);
  centered(ctx, cfg.bride.name, 820, `italic 600 200px ${SERIF}`, gold, 38);

  divider(ctx, 900);
  centered(ctx, parts.dotDate, 985, `700 52px ${MONO}`, C.hi, 14, 8);
  centered(ctx, parts.weekdayTime.toUpperCase(), 1040, `400 24px ${MONO}`, C.mute, 0, 6);

  tokens(ctx, 92, 1190, [["const ", C.lo], ["trangThai", C.mid], [" = ", C.mute], ['"đang chờ bạn"', C.hi], [";", C.mute]], 28);
  tokens(ctx, 92, 1240, [["if", C.lo], [" (yeu) ", C.mute], ["return ", C.lo], ["commit", C.mid], ['("mãi mãi")', C.hi], [";", C.mute]], 28);
  tokens(ctx, 92, 1330, [["> ", C.hi], ["chạm để mở thiệp", C.ink], ["█", C.hi]], 30, 700);
  return cv;
}

/* ---------- trang trong bên trái: hai họ + git log ---------- */
export function drawStory(cfg) {
  const [cv, ctx] = newCanvas();
  paper(ctx);
  tokens(ctx, 92, 140, [["$ ", C.hi], ["cat hai-ho.txt", C.ink]], 32, 700);

  const col = (x, title, p) => {
    centeredAt(ctx, title, x, 250, `700 26px ${MONO}`, C.hi, 8, 380);
    centeredAt(ctx, "Ông " + p.father, x, 330, `italic 600 42px ${SERIF}`, C.ink, 0, 390);
    centeredAt(ctx, "Bà " + p.mother, x, 392, `italic 600 42px ${SERIF}`, C.ink, 0, 390);
    ctx.font = `400 21px ${MONO}`;
    wrap(ctx, p.address, 360).forEach((l, i) => centeredAt(ctx, l, x, 452 + i * 32, `400 21px ${MONO}`, C.mute, 0, 380));
  };
  col(W * 0.28, "NHÀ TRAI", cfg.groom);
  col(W * 0.72, "NHÀ GÁI", cfg.bride);
  ctx.fillStyle = "rgba(224,185,74,0.3)";
  ctx.fillRect(W / 2 - 1, 220, 2, 300);
  divider(ctx, 600);

  tokens(ctx, 92, 700, [["$ ", C.hi], ["git log --graph --oneline", C.ink]], 30, 700);
  const items = cfg.story.slice(0, 4);
  let y = 790;
  items.forEach((s, i) => {
    const last = i === items.length - 1;
    tokens(ctx, 100, y, [["* ", last ? C.hi : C.mid], [s.hash, last ? C.hi : C.lo], ["  " + s.date, C.mute]], 28, last ? 700 : 400);
    if (last) tokens(ctx, 470, y, [["(HEAD → main)", C.hi]], 22, 700);
    tokens(ctx, 100, y + 46, [["| ", C.lo], [s.msg, C.ink]], 28);
    y += 116;
  });

  tokens(ctx, 92, 1330, [["// ", C.lo], ["merge thành công, 0 conflict", C.mute]], 26);
  return cv;
}

/* ---------- trang trong bên phải: lời mời ---------- */
export function drawInvite(cfg, parts, guest) {
  const [cv, ctx] = newCanvas();
  paper(ctx);
  centered(ctx, "TRÂN TRỌNG KÍNH MỜI", 150, `400 26px ${MONO}`, C.mute, 0, 8);
  const gold = goldGradient(ctx, 0, 190, 0, 300);
  centered(ctx, guest || "Quý khách", 270, `italic 600 88px ${SERIF}`, gold, 18);
  centered(ctx, "đến dự lễ thành hôn của", 340, `400 28px ${MONO}`, C.ink);
  centered(ctx, cfg.groom.full, 420, `italic 600 66px ${SERIF}`, C.hi, 16);
  centered(ctx, "&", 475, `italic 600 44px ${SERIF}`, C.mid);
  centered(ctx, cfg.bride.full, 540, `italic 600 66px ${SERIF}`, C.hi, 16);
  divider(ctx, 585);

  centered(ctx, parts.dotDate.replaceAll(".", " · "), 680, `700 64px ${MONO}`, C.hi, 14);
  centered(ctx, parts.weekday.toUpperCase() + " · " + parts.time, 740, `400 28px ${MONO}`, C.ink, 0, 6);
  centered(ctx, `(${cfg.lunar})`, 800, `italic 600 32px ${SERIF}`, C.mute);

  divider(ctx, 850);
  centered(ctx, cfg.venue.name, 960, `italic 600 58px ${SERIF}`, C.hi, 14);
  ctx.font = `400 28px ${MONO}`;
  const lines = wrap(ctx, cfg.venue.address, 760);
  lines.forEach((l, i) => centered(ctx, l, 1030 + i * 44, `400 28px ${MONO}`, C.ink));

  tokens(ctx, 92, 1260, [["rsvp", C.mid], [".truoc(", C.mute], [`"${cfg.rsvp.deadlineLabel}"`, C.hi], [");", C.mute]], 28);
  tokens(ctx, 92, 1330, [["// ", C.lo], [cfg.hashtag, C.mute]], 26);
  return cv;
}
