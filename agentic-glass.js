/*! agentic-glass.js — drop-in liquid glass. Add class="agentic-glass" to any element. */
(() => {
  if (window.__agenticGlass) return;
  window.__agenticGlass = true;

  const CSS = `
.agentic-glass{position:relative;isolation:isolate;color:#fff;padding:var(--ag-pad,18px 20px);
  border-radius:var(--ag-radius,28px);background:rgba(255,255,255,.07);
  -webkit-backdrop-filter:blur(10px) saturate(1.5);backdrop-filter:blur(10px) saturate(1.5);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.6),inset 0 -1px 0 rgba(255,255,255,.15),
  inset 0 0 0 1px rgba(255,255,255,.16),0 12px 32px rgba(0,0,0,.28)}
.agentic-glass.ag-pill{border-radius:999px}
.agentic-glass.ag-dark{background:rgba(0,0,0,.28)}
.agentic-glass.ag-tint{background:rgba(255,74,28,.22)}
.agentic-glass.ag-btn{cursor:pointer;display:inline-block;font-weight:600;border:0;font:inherit;font-weight:600}
.agentic-glass.ag-btn:active{transform:scale(.97)}
.agentic-glass *{position:relative;z-index:1}
`;
  const st = document.createElement("style");
  st.textContent = CSS;
  document.head.appendChild(st);

  // Real refraction needs SVG filters inside backdrop-filter: Chromium only.
  const ua = navigator.userAgent;
  const CAN = /Chrome\//.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);

  const holder = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  holder.setAttribute("width", "0"); holder.setAttribute("height", "0");
  holder.style.cssText = "position:absolute;pointer-events:none";
  (document.body || document.documentElement).appendChild(holder);

  let uid = 0;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function makeMap(w, h, r, bezel) {
    const s = 0.5, cw = Math.max(2, Math.round(w * s)), ch = Math.max(2, Math.round(h * s));
    const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
    const ctx = cv.getContext("2d"), img = ctx.createImageData(cw, ch), d = img.data;
    const R = Math.min(r * s, cw / 2, ch / 2), B = Math.max(2, bezel * s), hw = cw / 2, hh = ch / 2;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const px = x + .5 - hw, py = y + .5 - hh;
      const dx = Math.abs(px) - (hw - R), dy = Math.abs(py) - (hh - R);
      const ox = Math.max(dx, 0), oy = Math.max(dy, 0), len = Math.hypot(ox, oy);
      const sd = len + Math.min(Math.max(dx, dy), 0) - R;
      let vx = 0, vy = 0;
      if (sd < 0) {
        let nx, ny;
        if (len > 0) { nx = Math.sign(px) * ox / len; ny = Math.sign(py) * oy / len; }
        else if (dx > dy) { nx = Math.sign(px); ny = 0; } else { nx = 0; ny = Math.sign(py); }
        const t = clamp(1 + sd / B, 0, 1), k = Math.pow(t, 2.2);
        vx = -nx * k; vy = -ny * k;
      }
      const i = (y * cw + x) * 4;
      d[i] = 128 + vx * 127; d[i + 1] = 128 + vy * 127; d[i + 2] = 128; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return cv.toDataURL();
  }

  function build(el) {
    const rect = el.getBoundingClientRect(), w = Math.round(rect.width), h = Math.round(rect.height);
    if (w < 8 || h < 8) return;
    const cs = getComputedStyle(el);
    let r = parseFloat(cs.borderTopLeftRadius) || 0;
    r = Math.min(r, w / 2, h / 2);
    const bezel = parseFloat(el.dataset.agBezel) || Math.min(Math.min(w, h) * 0.42, 38);
    const power = parseFloat(el.dataset.agStrength ?? 1);           // 0..2
    const disp = parseFloat(el.dataset.agDispersion ?? 0.15);        // 0..1
    const blur = parseFloat(el.dataset.agBlur ?? 0.6);               // px, tiny so refraction stays visible
    const S = Math.min(w, h, 90) * 0.5 * power;                          // max shift ≈ S/2 px
    const key = [w, h, r, bezel, power, disp, blur].join("|");
    if (el.__agKey === key) return;
    el.__agKey = key;
    if (!CAN) return;

    const id = el.__agId || (el.__agId = "ag" + ++uid);
    const url = makeMap(w, h, r, bezel);
    const ch = (m) => `<feColorMatrix in="d${m}" type="matrix" values="${
      m === 0 ? "1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" :
      m === 1 ? "0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" :
                "0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0"}" result="c${m}"/>`;
    const dm = (m, sc) => `<feDisplacementMap in="b" in2="map" scale="${sc.toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="d${m}"/>`;
    const html = `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">
      <feImage href="${url}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>
      <feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="b"/>
      ${dm(0, S * (1 + disp * .6))}${dm(1, S)}${dm(2, S * (1 - disp * .6))}
      ${ch(0)}${ch(1)}${ch(2)}
      <feBlend in="c0" in2="c1" mode="screen" result="rg"/>
      <feBlend in="rg" in2="c2" mode="screen"/>
    </filter>`;
    let old = holder.querySelector("#" + id); if (old) old.remove();
    holder.insertAdjacentHTML("beforeend", html);
    const f = `url(#${id}) saturate(1.5) brightness(1.04)`;
    el.style.webkitBackdropFilter = f; el.style.backdropFilter = f;
  }

  const ro = new ResizeObserver((es) => es.forEach((e) => requestAnimationFrame(() => build(e.target))));
  function scan(root) {
    (root.matches?.(".agentic-glass") ? [root] : []).concat([...(root.querySelectorAll?.(".agentic-glass") || [])])
      .forEach((el) => { if (!el.__agSeen) { el.__agSeen = true; ro.observe(el); } build(el); });
  }
  const mo = new MutationObserver((ms) => ms.forEach((m) => {
    m.addedNodes.forEach((n) => n.nodeType === 1 && scan(n));
    if (m.type === "attributes") scan(m.target);
  }));
  const start = () => { scan(document); mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] }); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
  window.AgenticGlass = { refresh: () => scan(document), supported: CAN };
})();
