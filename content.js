// Netflix Speeder: speed picker + always-visible indicator.
// Grid of presets plus a slider for any speed in between.
// Keys: D = next preset up, S = next preset down, R = 1x.
const PRESETS = [0.25, 0.5, 0.75, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 3.5, 4, 5];

const MIN = 0.25;
const MAX = 5;
const STEP = 0.05;
const valid = (s) => typeof s === "number" && s >= MIN && s <= MAX;

let speed = 1;
chrome.storage.local.get("speed", (r) => {
  if (valid(r.speed)) speed = r.speed;
  render();
  apply();
});

const getVideo = () => document.querySelector("video");
const fmt = (s) => s + "x";

// The real work happens in inject.js (page world), which overrides Netflix's own
// playbackRate writes. We just tell it the target speed.
function apply() {
  window.postMessage({ __speeder: true, speed }, "*");
}
const hook = apply; // re-send periodically in case the page script loaded late

// ---- UI ----
let root, pill, menu, slider, readout, hideTimer;
const buttons = [];
let menuOpen = false;

function build() {
  root = document.createElement("div");
  Object.assign(root.style, {
    position: "fixed", top: "24px", right: "24px", zIndex: 2147483647,
    font: "600 16px/1 sans-serif", color: "#fff", userSelect: "none",
    transition: "opacity .25s", opacity: "0", pointerEvents: "none",
    display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px",
  });

  pill = document.createElement("button");
  Object.assign(pill.style, {
    all: "unset", cursor: "pointer", padding: "8px 14px", borderRadius: "6px",
    background: "rgba(0,0,0,.75)", border: "1px solid rgba(255,255,255,.35)",
    font: "inherit", color: "#fff",
  });
  pill.title = "Playback speed";
  pill.addEventListener("click", () => {
    menuOpen = !menuOpen;
    render();
  });

  menu = document.createElement("div");
  Object.assign(menu.style, {
    display: "none", gridTemplateColumns: "repeat(4, 58px)", gap: "4px", padding: "8px",
    background: "rgba(0,0,0,.9)", border: "1px solid rgba(255,255,255,.35)", borderRadius: "8px",
    maxHeight: "calc(100vh - 110px)", overflowY: "auto",
  });

  PRESETS.forEach((p) => {
    const b = document.createElement("button");
    b.dataset.speed = p;
    b.textContent = fmt(p);
    Object.assign(b.style, {
      all: "unset", cursor: "pointer", padding: "10px 0", font: "inherit", fontSize: "14px",
      color: "#fff", textAlign: "center", borderRadius: "5px", background: "rgba(255,255,255,.08)",
    });
    b.addEventListener("mouseenter", () => { if (p !== speed) b.style.background = "rgba(255,255,255,.2)"; });
    b.addEventListener("mouseleave", () => { if (p !== speed) b.style.background = "rgba(255,255,255,.08)"; });
    b.addEventListener("click", () => {
      setSpeed(p);
      menuOpen = false;
      render();
    });
    menu.appendChild(b);
    buttons.push(b);
  });

  // Custom speed: applies while dragging, saves when released.
  const custom = document.createElement("label");
  Object.assign(custom.style, {
    gridColumn: "1 / -1", display: "flex", alignItems: "center", gap: "8px", padding: "6px 2px 0",
    fontSize: "13px",
  });
  slider = document.createElement("input");
  Object.assign(slider, { type: "range", min: MIN, max: MAX, step: STEP, value: speed });
  slider.setAttribute("aria-label", "Custom speed");
  Object.assign(slider.style, { flex: "1", minWidth: "0", accentColor: "#e50914", cursor: "pointer" });
  slider.addEventListener("input", () => {
    speed = Number(slider.value);
    apply();
    render();
  });
  slider.addEventListener("change", () => setSpeed(Number(slider.value)));
  readout = document.createElement("span");
  Object.assign(readout.style, { minWidth: "44px", textAlign: "right" });
  custom.append(slider, readout);
  menu.appendChild(custom);

  root.append(pill, menu);
  // Keep clicks from reaching Netflix (it would pause/seek).
  ["click", "dblclick", "mousedown", "mouseup", "pointerdown", "pointerup", "keyup"].forEach((t) =>
    root.addEventListener(t, (e) => e.stopPropagation())
  );
  root.addEventListener("mouseenter", () => { root.__hover = true; reveal(); });
  root.addEventListener("mouseleave", () => { root.__hover = false; reveal(); });
}

function render() {
  if (!root) return;
  pill.textContent = fmt(speed) + (menuOpen ? " ▴" : " ▾");
  menu.style.display = menuOpen ? "grid" : "none";
  if (Number(slider.value) !== speed) slider.value = speed;
  readout.textContent = fmt(speed);
  for (const b of buttons) {
    const on = Number(b.dataset.speed) === speed;
    b.style.background = on ? "#e50914" : "rgba(255,255,255,.08)";
    b.style.fontWeight = on ? "800" : "600";
  }
}

// Show with mouse activity (like Netflix's own controls); stay while hovered/open.
function reveal() {
  if (!root) return;
  const host = document.fullscreenElement || document.body;
  if (root.parentNode !== host) host.appendChild(root);
  root.style.opacity = "1";
  root.style.pointerEvents = "auto";
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    if (root.__hover || menuOpen) return reveal();
    root.style.opacity = "0";
    root.style.pointerEvents = "none";
  }, 3000);
}

function setSpeed(s) {
  speed = s;
  chrome.storage.local.set({ speed });
  apply();
  render();
  reveal();
}

function step(dir) {
  // A custom speed sits between presets, so look for the nearest one in that direction.
  const next = dir > 0 ? PRESETS.find((p) => p > speed) : PRESETS.findLast((p) => p < speed);
  if (next !== undefined) setSpeed(next);
}

// Speed changed from the toolbar popup (or another tab).
chrome.storage.onChanged.addListener((changes) => {
  const s = changes.speed && changes.speed.newValue;
  if (valid(s) && s !== speed) {
    speed = s;
    apply();
    render();
    reveal();
  }
});

build();
render();

setInterval(() => {
  const v = getVideo();
  if (v) hook(v);
}, 1000);

document.addEventListener("mousemove", () => { if (getVideo()) reveal(); }, { passive: true });
document.addEventListener("fullscreenchange", () => { if (root.style.opacity === "1") reveal(); });

document.addEventListener(
  "keydown",
  (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && t !== slider)) return;
    if (!getVideo()) return;
    const k = e.key.toLowerCase();
    if (k === "d") step(1);
    else if (k === "s") step(-1);
    else if (k === "r") setSpeed(1);
    else return;
    e.stopPropagation();
  },
  true
);
