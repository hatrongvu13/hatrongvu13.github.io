import { CONFIG } from "./config.js";
import { dateParts, guestName, renderPage } from "./ui.js";
import { startRain } from "./rain.js";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const parts = dateParts(CONFIG);
const guest = guestName();

renderPage(CONFIG, parts, guest);
startRain(document.getElementById("rain"), { reduced });

const hero = document.getElementById("hero");
const canvas = document.getElementById("stage");
const btn = document.getElementById("btn-open");

// Three.js và texture chỉ được tải sau khi phần chữ đã hiện, để trang lên nhanh.
(async () => {
  try {
    const [tex, scene] = await Promise.all([import("./textures.js"), import("./scene.js")]);
    await tex.ready();
    const ctl = scene.createScene(
      canvas,
      {
        front: tex.drawFront(CONFIG, parts),
        story: tex.drawStory(CONFIG),
        invite: tex.drawInvite(CONFIG, parts, guest),
      },
      { reduced }
    );
    hero.classList.add("is-3d");

    const sync = (isOpen) => {
      btn.textContent = isOpen ? "Gấp thiệp lại" : "Mở thiệp";
      btn.setAttribute("aria-pressed", String(isOpen));
    };
    ctl.onChange(sync);
    btn.addEventListener("click", () => ctl.toggle());
    canvas.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        ctl.toggle();
      }
    });
  } catch (err) {
    console.warn("Không dựng được cảnh 3D, chuyển sang thiệp phẳng.", err);
    hero.classList.add("no-webgl");
    btn.hidden = true;
  }
})();
