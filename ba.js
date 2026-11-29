"use strict";
// Before and after: in each comparison the raw take and the finished edit play in step. Drag to compare.
// With sound on, what you hear follows the slider: more of the raw take, more of its sound.
(() => {
  document.querySelectorAll(".ba").forEach(box => {
    const stage = box.querySelector(".ba-stage");
    const fin = stage.querySelector(".ba-fin"), raw = stage.querySelector(".ba-raw");
    const range = stage.querySelector("input");
    const play = box.querySelector(".ba-play"), sound = box.querySelector(".ba-sound");
    let cut = Number(range.value) || 30, userPaused = false;
    function set(v) {
      cut = Math.max(0, Math.min(100, v));
      stage.style.setProperty("--cut", cut + "%");
      range.value = cut;
      if (!fin.muted) { raw.volume = 1 - cut / 100; fin.volume = cut / 100; }
    }
    // keep the two films in step by nudging the raw take's speed; only jump if they drift far apart
    function sync() {
      const d = fin.currentTime - raw.currentTime;
      if (Math.abs(d) > .6) { raw.currentTime = fin.currentTime; raw.playbackRate = 1; return; }
      raw.playbackRate = 1 + Math.max(-.08, Math.min(.08, d * .6));
    }
    function label() { if (play) play.querySelector("span").textContent = fin.paused ? "Play" : "Pause"; }
    function start() { raw.currentTime = fin.currentTime; raw.playbackRate = 1; Promise.all([fin.play(), raw.play()]).catch(() => {}); label(); }
    function stop() { fin.pause(); raw.pause(); label(); }
    box.baStart = () => { if (!userPaused) { fin.preload = raw.preload = "auto"; start(); } };
    box.baStop = stop;
    range.addEventListener("input", () => set(Number(range.value)));
    stage.addEventListener("pointermove", e => {
      if (e.pointerType === "mouse" && e.buttons !== 1) return;
      const r = stage.getBoundingClientRect();
      set((e.clientX - r.left) / r.width * 100);
    });
    if (play) play.addEventListener("click", () => { if (fin.paused) { userPaused = false; start(); } else { userPaused = true; stop(); } });
    if (sound) sound.addEventListener("click", () => {
      const on = fin.muted;
      fin.muted = raw.muted = !on;
      sound.setAttribute("aria-pressed", String(on));
      sound.querySelector("span").textContent = on ? "Turn sound off" : "Turn sound on";
      set(cut);
      if (on && fin.paused) { userPaused = false; start(); }
    });
    fin.addEventListener("timeupdate", sync);
    fin.addEventListener("ended", () => { fin.currentTime = 0; raw.currentTime = 0; start(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting && !box.closest("[hidden]")) {
          if (document.documentElement.classList.contains("travelling")) addEventListener("travel-end", box.baStart, { once: true }); else box.baStart();
        }
        if (!e.isIntersecting) stop();
      }), { threshold: .35 }).observe(stage);
    }
    set(cut);
  });
})();
