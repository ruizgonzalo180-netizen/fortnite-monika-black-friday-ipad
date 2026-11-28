(() => {
  "use strict";

  const base = new URL(".", document.currentScript.src);
  const url = name => new URL(name, base).href;
  let active;

  function stop() {
    if (!active) return;
    const {panel, video, controller, timeout} = active;
    active = null;
    controller.abort();
    clearTimeout(timeout);
    video.pause();
    video.removeAttribute("src");
    video.load();
    panel.remove();
  }

  function open(stage, {id, onDone, onEquip}) {
    if (id !== "monika" && id !== "miku") throw new Error("Unknown reward");
    stop();

    const panel = document.createElement("section");
    panel.className = "mk-reward";
    panel.setAttribute("aria-label", "Item acquired: Monika");
    panel.tabIndex = -1;
    const video = document.createElement("video");
    video.playsInline = true;
    video.disablePictureInPicture = true;
    video.preload = "auto";
    video.setAttribute("aria-hidden", "true");
    panel.append(video);

    const controller = new AbortController();
    const listen = {signal:controller.signal};
    const session = {panel, video, controller, timeout:0};
    active = session;
    let claiming = false;

    function finish() {
      if (active !== session) return;
      stop();
      onDone?.();
    }

    function play() {
      video.play().catch(() => {
        if (active !== session || video.muted) return;
        video.muted = true;
        video.play().catch(() => {});
      });
    }

    function fallback() {
      video.style.visibility = "hidden";
      if (!claiming) panel.classList.add("mk-reward-ready");
    }

    function collect(equip) {
      if (claiming || active !== session) return;
      claiming = true;
      if (equip) onEquip?.();
      if (active !== session) return;
      panel.classList.add("mk-reward-collected");
      panel.setAttribute("aria-label", "1 item collected");
      video.style.visibility = "";
      video.src = url("monika-collected.mp4");
      video.poster = url("monika-collected.webp");
      play();
      session.timeout = setTimeout(finish, 1650);
    }

    for (const [label, equip] of [["Equip", true], ["Claim", false]]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = equip ? "mk-reward-equip" : "mk-reward-claim";
      button.setAttribute("aria-label", label);
      button.addEventListener("click", () => collect(equip), listen);
      panel.append(button);
    }

    video.addEventListener("ended", () => {
      if (claiming) return finish();
      video.muted = true;
      video.currentTime = 1.05;
      play();
    }, listen);
    video.addEventListener("error", fallback, listen);
    video.addEventListener("timeupdate", () => {
      if (video.currentTime >= 0.49) panel.classList.add("mk-reward-ready");
    }, listen);
    panel.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        event.preventDefault();
        collect(false);
      }
    }, listen);
    stage.append(panel);
    panel.focus({preventScroll:true});
    video.poster = url("monika-start.webp");
    video.src = url("monika-reveal.mp4");
    play();
    session.timeout = setTimeout(() => {
      if (!claiming && active === session) {
        panel.classList.add("mk-reward-ready");
        if (video.readyState < 2 || video.paused) fallback();
      }
    }, 2200);
  }

  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = url("reward.css");
  document.head.append(css);
  window.MikuReward = {open, stop};
})();
