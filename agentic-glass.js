/*! agentic-glass.js v2 — drop-in liquid glass for any page.
 *  Add class="agentic-glass" to anything. Components: ag-switch, ag-slider, ag-menu, ag-input, ag-chip, ag-btn, ag-pill, ag-nav.
 *  Real refraction in Chromium (Chrome/Edge/Android Chrome); frosted-glass fallback elsewhere. */
(() => {
  if (window.AgenticGlass) return;

  const CSS = `
.agentic-glass{position:relative;isolation:isolate;color:#fff;padding:var(--ag-pad,18px 20px);
  border-radius:var(--ag-radius,28px);background:var(--ag-bg,rgba(255,255,255,.06));
  -webkit-backdrop-filter:blur(14px) saturate(1.6);backdrop-filter:blur(14px) saturate(1.6);
  box-shadow:0 14px 34px rgba(0,0,0,.28),0 2px 6px rgba(0,0,0,.18),inset 0 0 22px rgba(255,255,255,.07);
  transition:transform .35s cubic-bezier(.3,1.5,.5,1)}
.agentic-glass::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.3px;pointer-events:none;z-index:2;
  background:linear-gradient(135deg,rgba(255,255,255,.95),rgba(255,255,255,.05) 32%,rgba(255,255,255,0) 62%,rgba(255,255,255,.6));
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.agentic-glass>*{position:relative;z-index:1}
.ag-pill{--ag-radius:999px}
.ag-dark{--ag-bg:rgba(0,0,0,.30)}
.ag-tint{--ag-bg:rgba(255,74,28,.26)}
.ag-chip{--ag-radius:999px;--ag-pad:6px 14px;display:inline-block;font:600 13px system-ui,sans-serif}
.ag-btn{--ag-radius:999px;--ag-pad:11px 22px;display:inline-block;cursor:pointer;border:0;font:600 15px system-ui,sans-serif;-webkit-tap-highlight-color:transparent;user-select:none}
.ag-btn:hover{transform:scale(1.04)}.ag-btn:active{transform:scale(.95)}
.ag-input{--ag-radius:999px;--ag-pad:12px 18px;border:0;outline:0;font:500 15px system-ui,sans-serif;width:100%}
.ag-input::placeholder{color:rgba(255,255,255,.7)}
.ag-input:focus{transform:scale(1.02)}
.ag-nav{--ag-radius:999px;--ag-pad:8px;display:flex;gap:6px;justify-content:space-around}
.ag-nav>*{padding:9px 16px;border-radius:999px;font:600 13px system-ui,sans-serif;cursor:pointer;transition:background .25s}
.ag-nav>.on{background:rgba(255,255,255,.28)}
.ag-switch{position:relative;display:inline-block;width:66px;height:38px;border-radius:99px;cursor:pointer;vertical-align:middle;
  background:rgba(255,255,255,.2);box-shadow:inset 0 2px 5px rgba(0,0,0,.28),inset 0 0 0 1px rgba(255,255,255,.22);transition:background .3s;-webkit-tap-highlight-color:transparent;user-select:none;touch-action:none}
.ag-switch.on{background:rgba(52,199,89,.82)}
.ag-switch .ag-thumb{position:absolute;top:50%;left:3px;width:38px;height:32px;margin-top:-16px;padding:0;--ag-radius:99px;--ag-bg:rgba(255,255,255,.34);
  transition:left .35s cubic-bezier(.3,1.5,.5,1),width .3s cubic-bezier(.3,1.5,.5,1),transform .3s}
.ag-switch.on .ag-thumb{left:25px}
.ag-switch:active .ag-thumb{width:52px;transform:scaleY(1.12)}
.ag-switch.on:active .ag-thumb{left:11px}
.ag-slider{position:relative;height:38px;touch-action:none;cursor:pointer;--v:.5;user-select:none;min-width:140px}
.ag-slider .ag-track{position:absolute;left:0;right:0;top:50%;height:10px;margin-top:-5px;border-radius:99px;background:rgba(255,255,255,.22);box-shadow:inset 0 1px 3px rgba(0,0,0,.3)}
.ag-slider .ag-fill{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:rgba(255,255,255,.85);width:calc(var(--v)*(100% - 46px) + 23px)}
.ag-slider .ag-thumb{position:absolute;top:50%;left:calc(var(--v)*(100% - 46px));width:46px;height:32px;margin-top:-16px;padding:0;--ag-radius:99px;--ag-bg:rgba(255,255,255,.34)}
.ag-slider:active .ag-thumb{transform:scale(1.25,1.15)}
.ag-menu-wrap{position:relative;display:inline-block}
.ag-menu{position:absolute;top:calc(100% + 10px);left:0;min-width:200px;--ag-radius:26px;--ag-pad:8px;transform-origin:var(--ag-origin,18px -10px);
  transform:scale(.2,.05);opacity:0;pointer-events:none;transition:transform .45s cubic-bezier(.25,1.35,.4,1),opacity .2s;z-index:50}
.ag-menu.open{transform:none;opacity:1;pointer-events:auto}
.ag-menu .ag-item{padding:11px 16px;border-radius:18px;font:500 15px system-ui,sans-serif;cursor:pointer;transition:background .2s}
.ag-menu .ag-item:hover{background:rgba(255,255,255,.24)}
`;
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);

  const ua = navigator.userAgent;
  const CAN = /Chrome\//.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
  const cfg = { strength: 1, dispersion: 0.15, blur: 0.5, magnify: 0.3 };

  const holder = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  holder.setAttribute("width", "0"); holder.setAttribute("height", "0");
  holder.style.cssText = "position:absolute;pointer-events:none;width:0;height:0";
  const mount = () => (document.body || document.documentElement).appendChild(holder);

  let uid = 0; const mapCache = new Map();
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const num = (v, d) => (v === undefined || v === "" || isNaN(+v) ? d : +v);

  function makeMap(w, h, r, bezel, mag) {
    const key = [w, h, r, bezel, mag].join("|");
    if (mapCache.has(key)) return mapCache.get(key);
    const s = w * h > 360000 ? 0.5 : 1, cw = Math.max(2, Math.round(w * s)), ch = Math.max(2, Math.round(h * s));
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
        const t = clamp(1 + sd / B, 0, 1), k = Math.pow(t * t * (3 - 2 * t), 1.6);
        vx = -nx * k - (px / hw) * mag * (1 - k);
        vy = -ny * k - (py / hh) * mag * (1 - k);
      }
      const i = (y * cw + x) * 4;
      d[i] = 128 + clamp(vx, -1, 1) * 127; d[i + 1] = 128 + clamp(vy, -1, 1) * 127; d[i + 2] = 128; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const url = cv.toDataURL(); mapCache.set(key, url);
    if (mapCache.size > 60) mapCache.delete(mapCache.keys().next().value);
    return url;
  }

  function build(el) {
    const w = el.offsetWidth, h = el.offsetHeight; // untransformed size
    if (w < 8 || h < 8) return;
    const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
    const o = el.dataset;
    const power = num(o.agStrength, cfg.strength), disp = num(o.agDispersion, cfg.dispersion),
      blur = num(o.agBlur, cfg.blur), mag = num(o.agMagnify, cfg.magnify),
      bezel = num(o.agBezel, Math.min(Math.min(w, h) * 0.32, 34));
    const key = [w, h, r, bezel, power, disp, blur, mag].join("|");
    if (el.__agKey === key) return;
    el.__agKey = key;
    if (!CAN) return;
    if (!holder.isConnected) mount();
    const id = el.__agId || (el.__agId = "ag" + ++uid);
    const S = Math.min(w, h, 90) * 0.5 * power;
    const url = makeMap(w, h, r, bezel, mag);
    const ch = (m) => `<feColorMatrix in="d${m}" type="matrix" values="${
      ["1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0", "0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0", "0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0"][m]}" result="c${m}"/>`;
    const dm = (m, sc) => `<feDisplacementMap in="b" in2="map" scale="${sc.toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="d${m}"/>`;
    const html = `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">
      <feImage href="${url}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>
      <feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="b"/>
      ${dm(0, S * (1 + disp * .6))}${dm(1, S)}${dm(2, S * (1 - disp * .6))}${ch(0)}${ch(1)}${ch(2)}
      <feBlend in="c0" in2="c1" mode="screen" result="rg"/><feBlend in="rg" in2="c2" mode="screen"/></filter>`;
    const old = holder.querySelector("#" + id); if (old) old.remove();
    holder.insertAdjacentHTML("beforeend", html);
    const f = `url(#${id}) saturate(1.6) brightness(1.05)`;
    el.style.webkitBackdropFilter = f; el.style.backdropFilter = f;
  }

  const ro = new ResizeObserver((es) => es.forEach((e) => requestAnimationFrame(() => build(e.target))));

  const thumb = () => { const t = document.createElement("i"); t.className = "agentic-glass ag-thumb"; return t; };
  function initSwitch(el) {
    if (el.__agInit) return; el.__agInit = 1;
    el.setAttribute("role", "switch"); el.tabIndex = 0; el.appendChild(thumb());
    el.setAttribute("aria-checked", el.classList.contains("on"));
    const flip = () => {
      el.classList.toggle("on"); el.setAttribute("aria-checked", el.classList.contains("on"));
      el.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { checked: el.classList.contains("on") } }));
    };
    el.addEventListener("click", flip);
    el.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); } });
  }
  function initSlider(el) {
    if (el.__agInit) return; el.__agInit = 1;
    el.innerHTML = '<div class="ag-track"><div class="ag-fill"></div></div>'; el.appendChild(thumb());
    el.setAttribute("role", "slider"); el.tabIndex = 0;
    const min = num(el.dataset.min, 0), max = num(el.dataset.max, 100);
    const set = (v, fire) => {
      v = clamp(v, 0, 1); el.style.setProperty("--v", v); el.value = min + v * (max - min);
      el.setAttribute("aria-valuenow", el.value);
      if (fire) el.dispatchEvent(new CustomEvent("input", { bubbles: true, detail: { value: +el.value } }));
    };
    set((num(el.dataset.value, (min + max) / 2) - min) / (max - min));
    const mv = (e) => { const r = el.getBoundingClientRect(); set((e.clientX - r.left - 23) / (r.width - 46), true); };
    el.addEventListener("pointerdown", (e) => { el.setPointerCapture(e.pointerId); el.__d = 1; mv(e); });
    el.addEventListener("pointermove", (e) => el.__d && mv(e));
    el.addEventListener("pointerup", () => (el.__d = 0));
    el.addEventListener("keydown", (e) => {
      const v = (el.value - min) / (max - min);
      if (e.key === "ArrowRight") set(v + .05, true); if (e.key === "ArrowLeft") set(v - .05, true);
    });
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest?.("[data-ag-toggle]");
    const target = t && document.querySelector(t.dataset.agToggle);
    document.querySelectorAll(".ag-menu.open").forEach((m) => { if (m !== target) m.classList.remove("open"); });
    if (target) target.classList.toggle("open");
  });

  function scan(root) {
    const q = (s) => (root.matches?.(s) ? [root] : []).concat([...(root.querySelectorAll?.(s) || [])]);
    q(".ag-switch").forEach(initSwitch); q(".ag-slider").forEach(initSlider);
    q(".agentic-glass").forEach((el) => { if (!el.__agSeen) { el.__agSeen = true; ro.observe(el); } build(el); });
  }
  const mo = new MutationObserver((ms) => ms.forEach((m) => {
    m.addedNodes.forEach((n) => n.nodeType === 1 && scan(n));
    if (m.type === "attributes") scan(m.target);
  }));
  const start = () => { mount(); scan(document); mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] }); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();

  window.AgenticGlass = {
    supported: CAN, config: cfg,
    refresh: () => scan(document),
    set(o) { Object.assign(cfg, o); document.querySelectorAll(".agentic-glass").forEach((el) => { el.__agKey = null; build(el); }); },
  };
})();
