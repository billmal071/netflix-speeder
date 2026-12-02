// Netflix Speeder: speed picker + always-visible indicator.
// Keys: D = next preset, S = previous preset, R = 1x.
const PRESETS = [0.25, 0.5, 0.75, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 3.5, 4, 5];

let speed = 1;
chrome.storage.local.get("speed", (r) => {
  if (PRESETS.includes(r.speed)) speed = r.speed;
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
let root, pill, menu, hideTimer;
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
    display: "none", flexDirection: "column", background: "rgba(0,0,0,.85)", maxHeight: "calc(100vh - 110px)", overflowY: "auto",
    border: "1px solid rgba(255,255,255,.35)", borderRadius: "6px", overflow: "hidden",
  });

  PRESETS.forEach((p) => {
    const b = document.createElement("button");
    b.dataset.speed = p;
    b.textContent = fmt(p);
    Object.assign(b.style, {
      all: "unset", cursor: "pointer", padding: "8px 22px", font: "inherit",
      color: "#fff", textAlign: "center",
    });
    b.addEventListener("mouseenter", () => { if (p !== speed) b.style.background = "rgba(255,255,255,.15)"; });
    b.addEventListener("mouseleave", () => { if (p !== speed) b.style.background = ""; });
    b.addEventListener("click", () => {
      setSpeed(p);
      menuOpen = false;
      render();
    });
    menu.appendChild(b);
  });

  root.append(pill, menu);
  // Keep clicks from reaching Netflix (it would pause/seek).
  ["click", "dblclick", "mousedown", "mouseup", "pointerdown", "pointerup"].forEach((t) =>
    root.addEventListener(t, (e) => e.stopPropagation())
  );
  root.addEventListener("mouseenter", () => { root.__hover = true; reveal(); });
  root.addEventListener("mouseleave", () => { root.__hover = false; reveal(); });
}

function render() {
  if (!root) return;
  pill.textContent = fmt(speed) + (menuOpen ? " ▴" : " ▾");
  menu.style.display = menuOpen ? "flex" : "none";
  for (const b of menu.children) {
    const on = Number(b.dataset.speed) === speed;
    b.style.background = on ? "#e50914" : "";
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
  const i = PRESETS.indexOf(speed);
  const next = PRESETS[Math.min(PRESETS.length - 1, Math.max(0, i + dir))];
  setSpeed(next);
}

// Speed changed from the toolbar popup (or another tab).
chrome.storage.onChanged.addListener((changes) => {
  const s = changes.speed && changes.speed.newValue;
  if (PRESETS.includes(s) && s !== speed) {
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
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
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
