(() => {
  // =========================================================
  // 1. Space Radio-Link & Crypto Node Canvas Animation
  // =========================================================
  const canvas = document.getElementById("signalCanvas");
  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;
  let stars = [];
  let packets = [];
  let tick = 0;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    initParticles();
  }

  function initParticles() {
    const starCount = Math.min(85, Math.floor((width * height) / 17000));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.5 + 0.4,
      a: Math.random() * 0.65 + 0.2,
      speed: Math.random() * 0.015 + 0.005,
    }));

    packets = Array.from({ length: 10 }, (_, i) => ({
      t: i / 10,
      speed: 0.0028 + Math.random() * 0.0018,
      size: 2.2 + Math.random() * 1.6,
    }));
  }

  function draw() {
    tick += 1;
    ctx.clearRect(0, 0, width, height);

    // Twinkling stars
    for (const s of stars) {
      const alpha = s.a * (0.65 + 0.35 * Math.sin(tick * s.speed * 4));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(210, 240, 255, ${alpha.toFixed(3)})`;
      ctx.fill();
    }

    // Simulated orbital radio link path from main satellite dish toward relay node
    const sx = width * 0.72;
    const sy = height * 0.36;
    const ex = width * 0.42;
    const ey = height * 0.22;
    const cx = width * 0.56;
    const cy = height * 0.19;

    // Subtle dashed carrier beam
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.strokeStyle = "rgba(56, 217, 255, 0.20)";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([6, 8]);
    ctx.lineDashOffset = -tick * 0.6;
    ctx.stroke();
    ctx.restore();

    // Animated telemetry packets traveling along the radio link
    for (const p of packets) {
      p.t += p.speed;
      if (p.t > 1) p.t -= 1;
      const u = 1 - p.t;
      const x = u * u * sx + 2 * u * p.t * cx + p.t * p.t * ex;
      const y = u * u * sy + 2 * u * p.t * cy + p.t * p.t * ey;

      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(92, 225, 255, 0.9)";
      ctx.shadowColor = "rgba(56, 217, 255, 0.85)";
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  resize();
  draw();

  // =========================================================
  // 2. Radio-Wave Cursor Hover Effect Around Any Interactive Item
  // =========================================================
  const waveLayer = document.getElementById("waveLayer");

  function spawnRadioWave(el) {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const baseSize = Math.max(rect.width, rect.height) * 1.45;
    const waveSize = Math.min(Math.max(baseSize, 120), 420);

    for (let i = 0; i < 3; i += 1) {
      const wave = document.createElement("span");
      wave.className = "hover-wave";
      wave.style.left = `${cx}px`;
      wave.style.top = `${cy}px`;
      wave.style.width = `${waveSize}px`;
      wave.style.height = `${waveSize}px`;
      wave.style.animationDelay = `${i * 150}ms`;
      waveLayer.appendChild(wave);
      setTimeout(() => wave.remove(), 1450 + i * 150);
    }
  }

  document.querySelectorAll(".rw-hover").forEach((el) => {
    let lastEmit = 0;
    el.addEventListener("mouseenter", () => {
      const now = Date.now();
      if (now - lastEmit > 320) {
        lastEmit = now;
        spawnRadioWave(el);
      }
    });
  });

  // =========================================================
  // 3. Scroll-Triggered Zoom-In / Zoom-Out Transitions
  // =========================================================
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        } else {
          entry.target.classList.remove("is-visible");
        }
      });
    },
    { threshold: 0.14 }
  );

  document.querySelectorAll(".reveal-zoom").forEach((el) => observer.observe(el));

  // =========================================================
  // 4. Copy Utilities & Toast Notification
  // =========================================================
  const toast = document.getElementById("toast");
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  async function copyText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
      return true;
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(okMsg);
      return true;
    }
  }

  const copyKeyCard = document.getElementById("copyKeyCard");
  const issuerKey = document.getElementById("issuerKey").textContent.trim();
  const copyFeedback = document.getElementById("copyFeedback");

  async function handleCopyKey() {
    await copyText(issuerKey, "Issuer public key copied!");
    copyFeedback.textContent = "Copied";
    setTimeout(() => {
      copyFeedback.textContent = "Copy";
    }, 1800);
  }

  copyKeyCard.addEventListener("click", handleCopyKey);
  copyKeyCard.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleCopyKey();
    }
  });

  document.getElementById("copyTomlBtn").addEventListener("click", () => {
    const text = document.getElementById("tomlContent").textContent.trim();
    copyText(text, "stellar.toml manifest copied!");
  });

  // =========================================================
  // 5. Interactive Zoom Modal (Logo Zoom & Manifest Inspector)
  // =========================================================
  const zoomModal = document.getElementById("zoomModal");
  const modalBody = document.getElementById("modalBody");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const closeModalBackdrop = document.getElementById("closeModalBackdrop");

  function openModal(html) {
    modalBody.innerHTML = html;
    zoomModal.classList.add("open");
    zoomModal.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    zoomModal.classList.remove("open");
    zoomModal.setAttribute("aria-hidden", "true");
  }

  closeModalBtn.addEventListener("click", closeModal);
  closeModalBackdrop.addEventListener("click", closeModal);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  const zoomLogoTrigger = document.getElementById("zoomLogoTrigger");
  function openLogoModal() {
    let scale = 1;
    openModal(`
      <div class="modal-logo-view">
        <h3>XUTV Circular Token Emblem</h3>
        <img id="modalLogoImg" src="./assets/xutv-logo.png" alt="XUTV logo zoomed" />
        <p style="color:#a6bdd6;font-size:0.9rem;">1:1 circular PNG &bull; Stellar SEP-1 compliant token badge</p>
        <div class="zoom-controls">
          <button type="button" class="btn btn-ghost" id="zoomOutBtn">Zoom Out (&minus;)</button>
          <button type="button" class="btn btn-primary" id="zoomInBtn">Zoom In (+)</button>
        </div>
      </div>
    `);
    const img = document.getElementById("modalLogoImg");
    document.getElementById("zoomInBtn").addEventListener("click", () => {
      scale = Math.min(1.65, scale + 0.2);
      img.style.transform = `scale(${scale.toFixed(2)})`;
    });
    document.getElementById("zoomOutBtn").addEventListener("click", () => {
      scale = Math.max(0.7, scale - 0.2);
      img.style.transform = `scale(${scale.toFixed(2)})`;
    });
  }

  zoomLogoTrigger.addEventListener("click", openLogoModal);
  zoomLogoTrigger.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openLogoModal();
    }
  });

  document.getElementById("openManifestModal").addEventListener("click", () => {
    const toml = document.getElementById("tomlContent").textContent.trim();
    openModal(`
      <h3 style="margin-bottom:12px;">SEP-1 Manifest Preview (.well-known/stellar.toml)</h3>
      <p style="color:#a6bdd6;font-size:0.88rem;margin-bottom:14px;">
        Hosted at <code>https://xlmhqjxutv.pages.dev/.well-known/stellar.toml</code> with CORS enabled for Stellar wallets and exchanges.
      </p>
      <pre class="toml-preview">${toml.replace(/</g, "&lt;")}</pre>
    `);
  });
})();
