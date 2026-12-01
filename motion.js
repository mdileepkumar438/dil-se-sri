(() => {
  const root = document.documentElement;
  const dialog = document.querySelector("#welcome-card");
  // The invitation owner selected automatic motion on every device.
  window.InvitationMotion = Object.freeze({ enabled: true });
  root.classList.add("motion-enabled");
  let frameId = 0, last = 0, elapsed = 0;
  let width = innerWidth, height = innerHeight, lastScroll = scrollY;
  const ambient = document.createElement("div");
  ambient.className = "ambient";
  ambient.setAttribute("aria-hidden", "true");
  ambient.inert = true;
  document.body.append(ambient);
  const butterflies = [], petals = [];
  const random = (lo, hi) => lo + Math.random() * (hi - lo);
  const small = () => width < 700 || height < 500;
  function target(b) {
    const margin = small() ? .13 : .22;
    const edge = random(.045, margin);
    b.tx = (b.side ? 1 - edge : edge) * width;
    b.ty = random(70, Math.max(90, height - 105));
    b.perch = Math.random() < .45;
  }
  function seedPetal(p, anywhere) {
    Object.assign(p, {
      x: random(0, width), y: anywhere ? random(0, height) : random(-150, -40),
      s: random(.55, 1.4), speed: random(26, 66), amp: random(18, 46),
      phase: random(0, 6.28), rx: random(0, 360), ry: random(0, 360),
      rz: random(0, 360), vr: random(40, 125)
    });
  }
  function populate() {
    ambient.replaceChildren(); butterflies.length = petals.length = 0;
    const count = small() ? 3 : 5;
    for (let i = 0; i < count; i++) {
      const el = document.createElement("div");
      el.className = "bf";
      // Wings resolve relative to the shared stylesheet, including /bride/.
      if (i % 2) el.classList.add("bf-gold");
      el.innerHTML = '<div class="tilt"><i class="wing wl"></i><i class="wing wr"></i></div>';
      ambient.append(el);
      const b = { el, left: el.querySelector(".wl"), right: el.querySelector(".wr"),
        side: i % 2, x: width * (i % 2 ? .9 : .1), y: random(70, height * .75),
        vx: 0, vy: 0, scale: random(small() ? .55 : .7, small() ? .8 : 1.05),
        phase: random(0, 6), rate: random(15, 21), rest: 0, heading: 0 };
      target(b); butterflies.push(b);
    }
    for (let i = 0; i < (small() ? 24 : 38); i++) {
      const el = document.createElement("div");
      el.className = "petal";
      el.innerHTML = '<svg viewBox="0 0 24 28"><path d="M12 27C5 25 1.2 19 1.6 12.5 2 6.5 5.5 2.2 9.6 1.2c1.2-.3 1.8.6 2.4 1.6.6-1 1.2-1.9 2.4-1.6 4.1 1 7.6 5.3 8 11.3.4 6.5-3.4 12.5-10.4 14.5Z"/><path d="M12 26C9 20 8.6 12 12 4" fill="none" stroke="#fff" stroke-opacity=".5"/></svg>';
      el.style.color = ["#dca68b", "#ebc6b5", "#c98f79"][i % 3];
      ambient.append(el);
      const p = { el }; seedPetal(p, true); petals.push(p);
    }
  }
  const cover = document.querySelector(".cover");
  let pointerX = 0, pointerY = 0, depthX = 0, depthY = 0;
  addEventListener("pointermove", e => {
    if (e.pointerType === "mouse") {
      pointerX = e.clientX / width - .5; pointerY = e.clientY / height - .5;
    }
  }, { passive: true });
  function frame(now) {
    frameId = 0;
    if (document.hidden) return;
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
    last = now; elapsed += dt;
    const scrollDelta = scrollY - lastScroll; lastScroll = scrollY;
    for (const p of petals) {
      p.y += p.speed * dt - scrollDelta * .18 * p.s;
      p.x += Math.cos(elapsed * .6 + p.phase) * p.amp * dt;
      p.rx += p.vr * dt; p.ry += p.vr * .7 * dt; p.rz += 18 * dt;
      if (p.y > height + 50 || p.y < -170) seedPetal(p, false);
      if (p.x < -40) p.x = width + 20;
      if (p.x > width + 40) p.x = -20;
      p.el.style.transform = `translate3d(${p.x}px,${p.y}px,0) rotateX(${p.rx}deg) rotateY(${p.ry}deg) rotateZ(${p.rz}deg) scale(${p.s})`;
    }
    for (const b of butterflies) {
      const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy);
      let flap;
      if (b.rest > 0) {
        b.rest -= dt;
        flap = 8 + 34 * (.5 + .5 * Math.sin(elapsed * 1.6 + b.phase));
        if (b.rest <= 0) target(b);
      } else {
        b.vx += (dx / (d || 1) * 120 - b.vx) * 1.6 * dt;
        b.vy += (dy / (d || 1) * 120 - b.vy) * 1.6 * dt;
        b.vy += Math.sin(elapsed * 7 + b.phase) * 60 * dt;
        b.x += b.vx * dt; b.y += b.vy * dt; b.phase += dt * b.rate;
        flap = 10 + 56 * (.5 + .5 * Math.sin(b.phase));
        if (d < 26) {
          if (b.perch) { b.rest = random(2, 5); b.vx = b.vy = 0; } else target(b);
        }
        const diff = Math.atan2(b.vy, b.vx) - b.heading;
        b.heading += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, dt * 4);
      }
      b.el.style.transform = `translate3d(${b.x - 32}px,${b.y - 22}px,0) rotateZ(${b.heading * 180 / Math.PI + 90}deg) scale(${b.scale})`;
      b.left.style.transform = `rotateY(${flap}deg)`;
      b.right.style.transform = `rotateY(${-flap}deg)`;
    }
    const scene = dialog.open ? dialog.querySelector(".courtyard") : cover;
    const inScene = dialog.open || scrollY < cover.offsetTop + cover.offsetHeight;
    if (inScene) {
      depthX += (pointerX * 8 - depthX) * .06;
      depthY += (pointerY * 5 + (dialog.open ? 0 : Math.min(scrollY, 400) * .015) - depthY) * .06;
      scene.style.setProperty("--depth-x", depthX + "px");
      scene.style.setProperty("--depth-y", depthY + "px");
    }
    frameId = requestAnimationFrame(frame);
  }
  function schedule() {
    cancelAnimationFrame(frameId); frameId = 0; last = 0; lastScroll = scrollY;
    if (!document.hidden) frameId = requestAnimationFrame(frame);
  }
  new MutationObserver(() => {
    const host = dialog.open ? dialog : document.body;
    if (ambient.parentElement !== host) host.append(ambient);
  }).observe(dialog, { attributes: true, attributeFilter: ["open"] });
  addEventListener("resize", () => {
    width = innerWidth; height = innerHeight;
    populate(); schedule();
  }, { passive: true });
  document.addEventListener("visibilitychange", schedule);
  addEventListener("pagehide", () => cancelAnimationFrame(frameId));
  addEventListener("pageshow", schedule);
  populate(); schedule();

  // Contents are never hidden waiting for JavaScript: reveal only when entering view.
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting || dialog.open) return;
      entry.target.classList.add("arrive"); io.unobserve(entry.target);
    }), { threshold: .14 });
    const observe = () => document.querySelectorAll(".reveal").forEach(el => {
      el.classList.add("reveal-ready");
      io.observe(el);
    });
    if (typeof dialog.showModal === "function") dialog.addEventListener("close", observe, { once: true });
    else observe();
  }
})();
