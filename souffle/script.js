/* =====================================================
   SOUFFLE ANDALOUS — Animation Blender dans .about-img-frame
   ===================================================== */
(function () {
  "use strict";

  const CONFIG = {
    frameDir:    "rend/",
    framePrefix: "effectTry0100",
    frameStart:  39,
    frameEnd:    58,
    frameExt:    ".png",
    fps:         18,
  };

  function buildPaths() {
    const out = [];
    for (let i = CONFIG.frameStart; i <= CONFIG.frameEnd; i++)
      out.push(`${CONFIG.frameDir}${CONFIG.framePrefix}${i}${CONFIG.frameExt}`);
    return out;
  }

  function preload(paths) {
    return Promise.all(paths.map(src =>
      new Promise(resolve => {
        const img = new Image();
        img.onload  = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      })
    ));
  }

  function mountCanvas(frames) {
    const imgFrame = document.querySelector(".about-img-frame");
    if (!imgFrame) { console.warn("[SA] .about-img-frame introuvable"); return; }

    // Cacher l'image originale
    const existingImg = imgFrame.querySelector("img");
    if (existingImg) existingImg.style.display = "none";

    // Créer le canvas
    const canvas = document.createElement("canvas");
    canvas.id = "about-anim-canvas";

    // Le cadre est déjà position:absolute inset:0 overflow:hidden
    // Le canvas doit occuper 100% width/height en px réels
    function setSize() {
      // On prend les dimensions du PARENT (.about-image) qui a height:420px
      const parent = imgFrame.parentElement;
      const w = parent ? parent.offsetWidth  : imgFrame.offsetWidth;
      const h = parent ? parent.offsetHeight : imgFrame.offsetHeight;
      canvas.width  = w || 500;
      canvas.height = h || 420;
      canvas.style.width  = "100%";
      canvas.style.height = "100%";
      canvas.style.display = "block";
      canvas.style.position = "absolute";
      canvas.style.inset = "0";
    }
    setSize();
    window.addEventListener("resize", () => { setSize(); });

    imgFrame.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    const total = frames.length;
    let idx = 0, last = 0;
    const interval = 1000 / CONFIG.fps;

    function draw() {
      const img = frames[idx];
      if (!img) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
      const w = img.naturalWidth  * scale;
      const h = img.naturalHeight * scale;
      ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    }

    function loop(ts) {
      if (ts - last >= interval) {
        draw();
        idx = (idx + 1) % total;
        last = ts;
      }
      requestAnimationFrame(loop);
    }

    draw();
    requestAnimationFrame(loop);
    console.log(`[SA] ${total} frames en boucle ✓`);
  }

  async function init() {
    const frames = (await preload(buildPaths())).filter(Boolean);
    if (!frames.length) { console.warn("[SA] Aucune frame dans rend/"); return; }
    mountCanvas(frames);
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init);
  else
    init();
})();