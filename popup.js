const PRESETS = [0.25, 0.5, 0.75, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 3.5, 4, 5];
const grid = document.getElementById("grid");
const cur = document.getElementById("cur");
const MIN = 0.25;
const MAX = 5;
const STEP = 0.05;
const valid = (s) => typeof s === "number" && s >= MIN && s <= MAX;
const slider = document.getElementById("slider");
let speed = 1;

function render() {
  cur.textContent = speed + "x";
  if (Number(slider.value) !== speed) slider.value = speed;
  for (const b of grid.children) b.classList.toggle("on", Number(b.dataset.speed) === speed);
}

Object.assign(slider, { min: MIN, max: MAX, step: STEP });
slider.addEventListener("input", () => {
  speed = Number(slider.value);
  chrome.storage.local.set({ speed });
  render();
});

PRESETS.forEach((p) => {
  const b = document.createElement("button");
  b.dataset.speed = p;
  b.textContent = p + "x";
  b.addEventListener("click", () => {
    speed = p;
    chrome.storage.local.set({ speed });
    render();
  });
  grid.appendChild(b);
});

chrome.storage.local.get("speed", (r) => {
  if (valid(r.speed)) speed = r.speed;
  render();
});
