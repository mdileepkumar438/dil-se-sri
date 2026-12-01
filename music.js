(() => {
  const audio = document.querySelector("#wedding-music");
  const button = document.querySelector(".music-toggle");
  const source = document.body.dataset.music;
  if (!source) return;
  let opened = false, manualPause = false, failed = false, starting = false;
  let context, gain;
  audio.src = source;
  audio.volume = .3;
  function render() {
    button.hidden = !opened || failed;
    button.textContent = audio.paused ? "Play music" : "Pause music";
    button.setAttribute("aria-pressed", String(!audio.paused));
  }
  async function play() {
    if (starting || failed) return;
    starting = true;
    try {
      // Construct only in a user gesture. Gain provides a smooth ramp on iOS too.
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext && !context) {
        try {
          context = new AudioContext();
          gain = context.createGain(); gain.gain.value = 0;
          context.createMediaElementSource(audio).connect(gain).connect(context.destination);
          audio.volume = 1;
        } catch {
          context = null; gain = null; audio.volume = .3;
        }
      }
      // Both requests start inside the activation gesture, before awaiting either.
      await Promise.all([context ? context.resume() : Promise.resolve(), audio.play()]);
      if (gain) {
        gain.gain.cancelScheduledValues(context.currentTime);
        gain.gain.setValueAtTime(0, context.currentTime);
        gain.gain.linearRampToValueAtTime(.3, context.currentTime + 1.5);
      }
      manualPause = false;
    } catch {
      // Browser autoplay policy: leave a real Play button for a second gesture.
      audio.pause();
    } finally { starting = false; render(); }
  }
  window.InvitationMusic = {
    open() {
      if (opened) return;
      opened = true; render();
      if (!manualPause) void play();
    }
  };
  button.addEventListener("click", () => {
    if (audio.paused) void play();
    else { manualPause = true; audio.pause(); render(); }
  });
  for (const event of ["play", "pause", "ended"]) audio.addEventListener(event, render);
  audio.addEventListener("error", () => { failed = true; audio.pause(); render(); });
  addEventListener("pagehide", () => audio.pause());
})();
