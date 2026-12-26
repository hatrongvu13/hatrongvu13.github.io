// Cảnh 3D: tấm thiệp vàng kim có bản lề, quỹ đạo, bụi vàng và ánh sáng.
import * as THREE from "three";

const CW = 1.5; // rộng một trang
const CH = 2.1; // cao
const T = 0.04; // dày
const OPEN_ANGLE = -2.95;

const smooth = (x) => x * x * (3 - 2 * x);

function radialTexture(stops, size = 128) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [o, col] of stops) grad.addColorStop(o, col);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createScene(canvas, canvases, { reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.set(0, 0, 6);

  /* ----- môi trường phản chiếu tự dựng (không cần tải file HDR) ----- */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x1a1208, side: THREE.BackSide })));
  const panel = (w, h, pos, k, color = 0xffd27a) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    envScene.add(m);
  };
  panel(9, 3, [0, 8, 4], 7);
  panel(3, 8, [-8, 0, 3], 4.5);
  panel(3, 8, [8, 1, 2], 4, 0xfff0cf);
  panel(10, 2, [0, -7, 5], 1.6);
  scene.environment = pmrem.fromScene(envScene, 0.03).texture;
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xfff0d0, 1.6);
  key.position.set(3, 4, 5);
  scene.add(key, new THREE.AmbientLight(0xffe6b0, 0.25));

  /* ----- tấm thiệp ----- */
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const tex = (cv) => {
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, aniso);
    return t;
  };
  const textures = [tex(canvases.front), tex(canvases.story), tex(canvases.invite)];
  const face = (t) => new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.34, metalness: 0.5, roughness: 0.42 });
  const edge = new THREE.MeshStandardMaterial({ color: 0xd8aa3a, metalness: 1, roughness: 0.26 });
  const back = new THREE.MeshStandardMaterial({ color: 0x1b140a, metalness: 0.85, roughness: 0.32 });

  const rig = new THREE.Group();
  const card = new THREE.Group();
  rig.add(card);
  scene.add(rig);

  const base = new THREE.Mesh(new THREE.BoxGeometry(CW, CH, T), [edge, edge, edge, edge, face(textures[2]), back]);
  base.position.x = CW / 2;
  const pivot = new THREE.Group();
  const cover = new THREE.Mesh(new THREE.BoxGeometry(CW, CH, T * 0.9), [edge, edge, edge, edge, face(textures[0]), face(textures[1])]);
  cover.position.x = CW / 2;
  pivot.add(cover);
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, CH + 0.02, 20), edge);
  card.add(base, pivot, spine);

  /* ----- quầng sáng sau thiệp ----- */
  const glowTex = radialTexture([[0, "rgba(255,210,110,0.9)"], [0.25, "rgba(255,190,70,0.35)"], [1, "rgba(255,170,40,0)"]], 256);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4 }));
  glow.position.z = -0.7;
  glow.scale.setScalar(7.5);
  scene.add(glow);

  /* ----- quỹ đạo vàng có vệ tinh ----- */
  const orbit = new THREE.Group();
  orbit.position.z = -1.9;
  scene.add(orbit);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xe0b94a, transparent: true, opacity: 0.5 });
  const satMat = new THREE.MeshBasicMaterial({ color: 0xffe08a });
  const sats = [];
  [[2.15, 0.55, 0.25, 0.35], [2.55, 0.35, -0.5, -0.22], [1.85, -0.5, 0.8, 0.5]].forEach(([r, rx, ry, spd]) => {
    const g = new THREE.Group();
    g.rotation.set(rx, ry, 0);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 160), ringMat));
    const spin = new THREE.Group();
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), satMat);
    s.position.x = r;
    spin.add(s);
    spin.rotation.z = Math.random() * 6.28;
    g.add(spin);
    orbit.add(g);
    sats.push({ spin, spd });
  });

  /* ----- bụi vàng ----- */
  const N = reduced ? 120 : 420;
  const pos = new Float32Array(N * 3);
  const vel = new Float32Array(N);
  const ph = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 9;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 7;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 5 - 0.5;
    vel[i] = 0.05 + Math.random() * 0.18;
    ph[i] = Math.random() * 6.28;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dotTex = radialTexture([[0, "rgba(255,240,190,1)"], [0.35, "rgba(255,200,90,0.6)"], [1, "rgba(255,180,60,0)"]], 64);
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.07, map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85 }));
  scene.add(dust);

  /* ----- trạng thái và tương tác ----- */
  let open = 0, openTarget = 0, burst = 0, t = 0;
  let nx = 0, ny = 0, dragYaw = 0, dragging = false, lastX = 0, moved = 0;
  let visible = true, userTouched = false;
  const listeners = new Set();
  const emit = () => listeners.forEach((f) => f(openTarget === 1));

  const setOpen = (v) => {
    const nv = v ? 1 : 0;
    if (nv === openTarget) return;
    openTarget = nv;
    if (nv) burst = 1;
    emit();
  };

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const toNdc = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    return ndc;
  };
  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    moved = 0;
    lastX = e.clientX;
    userTouched = true;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    const n = toNdc(e);
    nx = n.x;
    ny = n.y;
    if (dragging) {
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      moved += Math.abs(dx);
      dragYaw = Math.max(-1.1, Math.min(1.1, dragYaw + dx * 0.007));
    }
  });
  const end = (e) => {
    if (!dragging) return;
    dragging = false;
    if (moved < 6 && e.type === "pointerup") {
      ray.setFromCamera(toNdc(e), camera);
      if (ray.intersectObject(card, true).length) setOpen(openTarget < 0.5);
    }
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("pointerleave", () => {
    nx = ny = 0;
  });

  const resize = () => {
    const p = canvas.parentElement;
    const w = Math.max(1, p.clientWidth);
    const h = Math.max(1, p.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas.parentElement);
  resize();

  /* ----- vòng lặp ----- */
  const clock = new THREE.Clock();
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt;
    open += (openTarget - open) * (1 - Math.exp(-dt * (reduced ? 14 : 3.2)));
    const e = smooth(Math.min(1, Math.max(0, open)));

    pivot.rotation.y = OPEN_ANGLE * e;
    pivot.position.z = (T / 2 + T * 0.45) * (1 - e);
    card.position.x = (-CW / 2) * (1 - e);

    if (!dragging) dragYaw *= Math.exp(-dt * 1.6);
    const idle = reduced ? 0 : Math.sin(t * 0.5) * 0.07 * (1 - e * 0.6);
    const ty = (reduced ? 0 : nx * 0.26) + dragYaw + idle;
    const tx = reduced ? 0 : -ny * 0.14;
    const k = 1 - Math.exp(-dt * 5);
    rig.rotation.y += (ty - rig.rotation.y) * k;
    rig.rotation.x += (tx - rig.rotation.x) * k;
    rig.position.y = reduced ? 0 : Math.sin(t * 0.9) * 0.04;

    // Khung hình vừa với thiệp đóng hoặc mở, ở cả màn hình dọc lẫn ngang.
    const wNeed = (CW + CW * e) * 1.2 + CW * e * 0.35;
    const hNeed = CH * 1.42;
    const dist = Math.max(hNeed / (2 * tanHalf), wNeed / (camera.aspect * 2 * tanHalf));
    camera.position.z += (dist - camera.position.z) * k;

    burst *= Math.exp(-dt * 1.8);
    glow.material.opacity = 0.34 + 0.1 * Math.sin(t * 1.3) + burst * 0.45 + e * 0.1;
    orbit.rotation.z += dt * 0.04;
    sats.forEach((s) => (s.spin.rotation.z += dt * s.spd));

    const p = dustGeo.attributes.position;
    const boost = 1 + burst * 7;
    for (let i = 0; i < N; i++) {
      let y = p.array[i * 3 + 1] + vel[i] * dt * boost;
      if (y > 3.6) y -= 7.2;
      p.array[i * 3 + 1] = y;
      p.array[i * 3] += Math.sin(t * 0.6 + ph[i]) * dt * 0.03;
    }
    p.needsUpdate = true;

    renderer.render(scene, camera);
  }

  const loop = () => renderer.setAnimationLoop(visible && !document.hidden ? frame : null);
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    loop();
  }).observe(canvas);
  document.addEventListener("visibilitychange", loop);
  frame();
  loop();

  // Gợi ý nhẹ: hé nắp thiệp một lần để người xem biết có thể mở.
  if (!reduced) {
    setTimeout(() => {
      if (!userTouched && openTarget === 0) {
        openTarget = 0.16;
        setTimeout(() => {
          if (openTarget === 0.16) openTarget = 0;
        }, 900);
      }
    }, 1400);
  }

  return {
    toggle: () => setOpen(openTarget < 0.5),
    setOpen,
    isOpen: () => openTarget === 1,
    onChange: (f) => listeners.add(f),
  };
}
