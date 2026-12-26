// Phần giao diện HTML: ngày giờ, khối code chi tiết, đếm ngược, lịch trình, RSVP.
const $ = (id) => document.getElementById(id);

export function dateParts(cfg) {
  const d = new Date(cfg.date);
  const tz = cfg.timezone;
  const f = new Intl.DateTimeFormat("vi-VN", { timeZone: tz, day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(d);
  const get = (t) => f.find((p) => p.type === t).value;
  const weekday = new Intl.DateTimeFormat("vi-VN", { timeZone: tz, weekday: "long" }).format(d);
  const time = new Intl.DateTimeFormat("vi-VN", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);
  return {
    date: d,
    day: get("day"),
    month: get("month"),
    year: get("year"),
    dotDate: `${get("day")}.${get("month")}.${get("year")}`,
    weekday,
    time,
    weekdayTime: `${weekday} · ${time}`,
    long: `${weekday}, ngày ${get("day")} tháng ${get("month")} năm ${get("year")}`,
  };
}

export function guestName() {
  const raw = new URLSearchParams(location.search).get("to") || "";
  return raw.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 40);
}

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function renderCode(cfg, parts) {
  const data = [
    ["su_kien", "Lễ Thành Hôn"],
    ["chu_re", cfg.groom.full],
    ["co_dau", cfg.bride.full],
    ["ngay", parts.dotDate],
    ["thu", parts.weekday],
    ["gio", parts.time],
    ["am_lich", cfg.lunar],
    ["dia_diem", cfg.venue.name],
    ["dia_chi", cfg.venue.address],
    ["trang_phuc", cfg.venue.dresscode],
    ["xac_nhan_truoc", cfg.rsvp.deadlineLabel],
  ];
  const pre = $("code");
  pre.textContent = "";
  const line = (...nodes) => {
    const l = el("span", "ln");
    nodes.forEach((n) => l.append(n));
    pre.append(l);
  };
  line(el("span", "p", "{"));
  data.forEach(([k, v], i) => {
    line(el("span", "p", "  "), el("span", "k", `"${k}"`), el("span", "p", ": "), el("span", "s", `"${v}"`), el("span", "p", i < data.length - 1 ? "," : ""));
  });
  line(el("span", "p", "}"));
}

function renderSchedule(cfg) {
  const ul = $("log");
  ul.textContent = "";
  cfg.schedule.forEach((s, i) => {
    const li = el("li");
    li.append(el("span", "star", "*"), el("time", "hash", s.time), el("span", "msg", s.title));
    if (i === cfg.schedule.length - 1) li.append(el("span", "head", "(HEAD)"));
    ul.append(li);
  });
}

function startCountdown(date) {
  const target = date.getTime();
  const out = { d: $("cd-d"), h: $("cd-h"), m: $("cd-m"), s: $("cd-s") };
  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    const diff = target - Date.now();
    if (diff <= 0) {
      $("cd-note").textContent = Date.now() - target < 864e5 ? "Hôm nay là ngày cưới!" : "Lễ cưới đã diễn ra. Cảm ơn bạn đã đồng hành cùng chúng mình.";
      Object.values(out).forEach((n) => (n.textContent = "00"));
      return;
    }
    const s = Math.floor(diff / 1000);
    out.d.textContent = String(Math.floor(s / 86400));
    out.h.textContent = pad(Math.floor((s % 86400) / 3600));
    out.m.textContent = pad(Math.floor((s % 3600) / 60));
    out.s.textContent = pad(s % 60);
  };
  tick();
  setInterval(tick, 1000);
}

function setupRsvp(cfg, guest) {
  const form = $("rsvp");
  const status = $("rsvp-status");
  const name = $("f-name");
  if (guest) name.value = guest;

  const message = () => {
    const attend = form.elements.attend.value === "yes";
    return [
      `Xác nhận tham dự lễ cưới ${cfg.groom.full} & ${cfg.bride.full}`,
      `Họ tên: ${name.value.trim()}`,
      `Tham dự: ${attend ? "Có" : "Không"}`,
      attend ? `Số người: ${form.elements.guests.value}` : "",
      $("f-note").value.trim() ? `Lời nhắn: ${$("f-note").value.trim()}` : "",
    ].filter(Boolean).join("\n");
  };
  const say = (t) => (status.textContent = t);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message());
      return true;
    } catch {
      return false;
    }
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!name.value.trim()) {
      say("Hãy nhập họ tên để chúng mình biết ai gửi nhé.");
      name.focus();
      return;
    }
    const subject = `Xác nhận tham dự: ${name.value.trim()}`;
    const href = `mailto:${cfg.rsvp.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message())}`;
    say("Đã mở ứng dụng email. Bạn hãy bấm Gửi trong email để hoàn tất.");
    location.href = href;
  });

  $("btn-copy").addEventListener("click", async () => {
    if (!name.value.trim()) {
      say("Hãy nhập họ tên trước khi sao chép.");
      name.focus();
      return;
    }
    say((await copy()) ? "Đã sao chép lời nhắn. Bạn dán vào Zalo hoặc tin nhắn để gửi." : "Trình duyệt không cho sao chép tự động, hãy chọn và chép nội dung thủ công.");
  });

  const extra = $("rsvp-extra");
  if (cfg.rsvp.zaloPhone) {
    const a = el("a", "btn ghost", "Mở Zalo");
    a.href = `https://zalo.me/${cfg.rsvp.zaloPhone.replace(/\D/g, "")}`;
    a.target = "_blank";
    a.rel = "noopener";
    extra.append(a);
  }
  if (cfg.rsvp.formUrl) {
    const a = el("a", "btn ghost", "Mở biểu mẫu");
    a.href = cfg.rsvp.formUrl;
    a.target = "_blank";
    a.rel = "noopener";
    extra.append(a);
  }
}

export function renderPage(cfg, parts, guest) {
  const names = `${cfg.groom.full} & ${cfg.bride.full}`;
  document.title = `Thiệp cưới ${names}`;
  $("hud-cmd").textContent = guest ? `./moi --khach="${guest}"` : "./moi --khach=\"Quý khách\"";
  $("greet-guest").textContent = guest || "Quý khách";
  $("greet-names").textContent = names;
  $("greet-date").textContent = parts.long;
  $("flat-names").textContent = `${cfg.groom.name} & ${cfg.bride.name}`;
  $("flat-date").textContent = parts.dotDate;
  $("venue-name").textContent = cfg.venue.name;
  $("venue-addr").textContent = cfg.venue.address;
  $("map-link").href = cfg.venue.mapUrl;
  $("rsvp-deadline").textContent = cfg.rsvp.deadlineLabel;
  $("closing").textContent = cfg.closing;
  $("hashtag").textContent = cfg.hashtag;
  for (const [side, p] of [["g", cfg.groom], ["b", cfg.bride]]) {
    $(`fa-${side}`).textContent = `Ông ${p.father}`;
    $(`mo-${side}`).textContent = `Bà ${p.mother}`;
    $(`ad-${side}`).textContent = p.address;
    $(`ch-${side}`).textContent = p.full;
  }
  $("greet-lunar").textContent = `(${cfg.lunar})`;
  $("when-time").setAttribute("datetime", cfg.date);

  renderCode(cfg, parts);
  renderSchedule(cfg);
  startCountdown(parts.date);
  setupRsvp(cfg, guest);
}
