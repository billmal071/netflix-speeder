// Runs in the PAGE's own JS world at document_start, before Netflix's player loads.
// Takes over HTMLVideoElement.playbackRate: Netflix's writes are swallowed (and it is
// told its own value back), while the real rate is always the one we choose.
(() => {
  if (window.__speederInstalled) return;
  window.__speederInstalled = true;

  const proto = HTMLMediaElement.prototype;
  const desc = Object.getOwnPropertyDescriptor(proto, "playbackRate");
  if (!desc) return;

  let target = 1;
  const pageValue = new WeakMap(); // what Netflix thinks it set
  const isVideo = (el) => el instanceof HTMLVideoElement;

  Object.defineProperty(proto, "playbackRate", {
    configurable: true,
    enumerable: desc.enumerable,
    get() {
      return isVideo(this) && pageValue.has(this) ? pageValue.get(this) : desc.get.call(this);
    },
    set(v) {
      if (isVideo(this)) {
        pageValue.set(this, v);
        desc.set.call(this, target);
      } else {
        desc.set.call(this, v);
      }
    },
  });

  const applyAll = () => {
    document.querySelectorAll("video").forEach((v) => {
      if (desc.get.call(v) !== target) desc.set.call(v, target);
    });
  };

  window.addEventListener("message", (e) => {
    const d = e.data;
    if (e.source === window && d && d.__speeder === true && typeof d.speed === "number") {
      target = d.speed;
      applyAll();
    }
  });

  // Media events don't bubble, so listen in the capture phase.
  ["loadedmetadata", "loadeddata", "play", "playing", "seeked", "ratechange"].forEach((t) =>
    document.addEventListener(t, (e) => {
      if (isVideo(e.target) && desc.get.call(e.target) !== target) desc.set.call(e.target, target);
    }, true)
  );

  setInterval(applyAll, 500);
})();
