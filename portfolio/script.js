(() => {
  const canvas = document.getElementById("particles");
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const LINK_DISTANCE = 130;
  const MOUSE_DISTANCE = 180;
  const mouse = { x: null, y: null };
  let particles = [];
  let width = 0;
  let height = 0;
  let frame = null;

  function createParticle() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 1.8 + 0.8
    };
  }

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const count = Math.min(130, Math.floor((width * height) / 11000));
    particles = Array.from({ length: count }, createParticle);
  }

  function line(x1, y1, x2, y2, alpha) {
    ctx.strokeStyle = `rgba(63, 140, 255, ${alpha})`;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 1;

    particles.forEach((p, i) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.fillStyle = "rgba(140, 185, 255, 0.85)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < LINK_DISTANCE) line(p.x, p.y, q.x, q.y, 0.28 * (1 - d / LINK_DISTANCE));
      }

      if (mouse.x !== null) {
        const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (d < MOUSE_DISTANCE) line(p.x, p.y, mouse.x, mouse.y, 0.6 * (1 - d / MOUSE_DISTANCE));
      }
    });
  }

  function animate() {
    draw();
    frame = requestAnimationFrame(animate);
  }

  function start() {
    cancelAnimationFrame(frame);
    resize();
    if (reduceMotion.matches) draw();
    else animate();
  }

  window.addEventListener("pointermove", (event) => {
    if (reduceMotion.matches) return;
    const box = canvas.getBoundingClientRect();
    mouse.x = event.clientX - box.left;
    mouse.y = event.clientY - box.top;
  });

  function clearMouse() {
    mouse.x = null;
    mouse.y = null;
  }

  document.documentElement.addEventListener("pointerleave", clearMouse);
  window.addEventListener("pointerup", (event) => {
    if (event.pointerType === "touch") clearMouse();
  });
  window.addEventListener("pointercancel", clearMouse);
  // Mobile browsers fire resize while scrolling, so only restart when the hero changes size
  window.addEventListener("resize", () => {
    if (canvas.clientWidth !== width || canvas.clientHeight !== height) start();
  });
  reduceMotion.addEventListener("change", start);

  start();
})();

// Project buttons: explain when no link has been added yet
document.querySelectorAll(".project-link[data-placeholder]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    link.nextElementSibling.textContent = "Project link coming soon.";
  });
});

// Contact form: paste a form service URL (for example from Formspree) to receive messages
(() => {
  const FORM_ENDPOINT = "";
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!FORM_ENDPOINT) {
      status.textContent = "This form isn't connected yet, so your message wasn't sent.";
      return;
    }

    const button = form.querySelector("button");
    button.disabled = true;
    status.textContent = "Sending...";
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form)
      });
      if (!response.ok) throw new Error(response.status);
      form.reset();
      status.textContent = "Message sent.";
    } catch {
      status.textContent = "Your message couldn't be sent. Please try again.";
    } finally {
      button.disabled = false;
    }
  });
})();

// Navigation: highlight the section in view, and keep the copyright year current
(() => {
  const links = [...document.querySelectorAll(".nav-links a")];
  const sections = links.map((link) => document.querySelector(link.hash));
  const nav = document.querySelector(".nav");

  function update() {
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    let current = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.4) current = i;
    });
    if (atEnd) current = sections.length - 1;

    links.forEach((link, i) => {
      if (i === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    nav.classList.toggle("is-scrolled", window.scrollY > 20);
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
  document.getElementById("year").textContent = new Date().getFullYear();
})();
