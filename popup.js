const PRESETS = [0.25, 0.5, 0.75, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 3.5, 4, 5];
const grid = document.getElementById("grid");
const cur = document.getElementById("cur");
let speed = 1;

function render() {
  cur.textContent = speed + "x";
  for (const b of grid.children) b.classList.toggle("on", Number(b.dataset.speed) === speed);
}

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
  if (PRESETS.includes(r.speed)) speed = r.speed;
  render();
});
