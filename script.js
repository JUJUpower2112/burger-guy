/* ============================================================
   BURGER GUY — script.js
   Hero video plays forward via <video>, then captured frames
   are replayed in reverse on a canvas overlay, then forward
   again — a seamless ping-pong loop.
   ============================================================ */

const heroVideo = document.querySelector('.hero-video');

if (heroVideo) {
  const FPS  = 30;
  const STEP = 1000 / FPS;
  const MASK = 'linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)';

  // Display canvas — overlays the <video>, plays the captured frames in reverse
  const disp = document.createElement('canvas');
  Object.assign(disp.style, {
    position:        'absolute',
    top:             '0',
    left:            '0',
    width:           '100%',
    height:          '100%',
    display:         'none',
    pointerEvents:   'none',
    zIndex:          '2',
    webkitMaskImage: MASK,
    maskImage:       MASK,
  });
  heroVideo.insertAdjacentElement('afterend', disp);
  const dispCtx = disp.getContext('2d');
  dispCtx.imageSmoothingEnabled = true;
  dispCtx.imageSmoothingQuality = 'high';

  // Frames captured at the video's NATIVE resolution as ImageBitmaps —
  // GPU-backed, so memory stays sane and re-draw is sharp.
  const frames    = [];
  let captured    = false;
  let captureRaf  = null;
  let lastCapture = -Infinity;
  const supportsBitmap = typeof createImageBitmap === 'function';

  function captureTick(now) {
    if (captured) { captureRaf = null; return; }
    if (heroVideo.readyState >= 2 && !heroVideo.paused && !heroVideo.ended) {
      if (now - lastCapture >= STEP) {
        if (supportsBitmap) {
          // Reserve slot to preserve frame order even though decode is async
          const idx = frames.length;
          frames.push(null);
          createImageBitmap(heroVideo)
            .then(bmp => { frames[idx] = bmp; })
            .catch(() => { frames[idx] = undefined; });
        } else {
          // Fallback: snapshot to an off-screen canvas at native res
          const snap = document.createElement('canvas');
          snap.width  = heroVideo.videoWidth  || 1280;
          snap.height = heroVideo.videoHeight || 720;
          snap.getContext('2d').drawImage(heroVideo, 0, 0, snap.width, snap.height);
          frames.push(snap);
        }
        lastCapture = now;
      }
    }
    captureRaf = requestAnimationFrame(captureTick);
  }

  function startCapture() {
    if (captured || captureRaf) return;
    lastCapture = -Infinity;
    captureRaf  = requestAnimationFrame(captureTick);
  }

  // Kick off capture as soon as the video has data and is playing.
  // Multiple events listed because mobile browsers fire them in different orders.
  ['loadeddata', 'play', 'playing'].forEach(ev => {
    heroVideo.addEventListener(ev, startCapture);
  });
  if (heroVideo.readyState >= 2 && !heroVideo.paused) startCapture();

  function fitContain(ew, eh, nw, nh) {
    const s = Math.min(ew / nw, eh / nh);
    const w = nw * s;
    const h = nh * s;
    return { x: (ew - w) / 2, y: (eh - h) / 2, w, h };
  }

  function sizeDisp() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    disp.width  = Math.round(heroVideo.clientWidth  * dpr);
    disp.height = Math.round(heroVideo.clientHeight * dpr);
    dispCtx.imageSmoothingEnabled = true;
    dispCtx.imageSmoothingQuality = 'high';
  }

  function playForward() {
    disp.style.display         = 'none';
    heroVideo.style.visibility = 'visible';
    try { heroVideo.currentTime = 0; } catch (_) {}
    const p = heroVideo.play();
    if (p && p.catch) p.catch(() => {});
  }

  function playReverse() {
    // Drop any null/undefined slots (failed captures) before reversing
    const usable = frames.filter(Boolean);
    if (usable.length < 4) {
      playForward();
      return;
    }

    sizeDisp();
    heroVideo.style.visibility = 'hidden';
    disp.style.display         = 'block';

    let i        = usable.length - 1;
    let lastDraw = -Infinity;

    function step(now) {
      if (now - lastDraw >= STEP) {
        const f = usable[i];
        const r = fitContain(disp.width, disp.height, f.width, f.height);
        dispCtx.clearRect(0, 0, disp.width, disp.height);
        dispCtx.drawImage(f, 0, 0, f.width, f.height, r.x, r.y, r.w, r.h);
        lastDraw = now;
        i--;
      }
      if (i >= 0) {
        requestAnimationFrame(step);
      } else {
        playForward();
      }
    }
    requestAnimationFrame(step);
  }

  heroVideo.addEventListener('ended', () => {
    if (captureRaf) { cancelAnimationFrame(captureRaf); captureRaf = null; }
    captured = true;
    playReverse();
  });

  // Keep the canvas overlay sized to the video on viewport changes
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (!captured) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (disp.style.display === 'block') sizeDisp();
    }, 120);
  });
}

// ── Staggered letter reveal for hero title ────────────────
const titleEl = document.getElementById('heroTitle');
if (titleEl) {
  const chars = [...titleEl.textContent];
  titleEl.textContent = '';

  let delay = 0.22;
  chars.forEach(char => {
    if (char === ' ') {
      const sp = document.createElement('span');
      sp.className = 'space';
      titleEl.appendChild(sp);
    } else {
      const span = document.createElement('span');
      span.className = 'letter';
      span.textContent = char;
      span.style.animationDelay = delay + 's';
      titleEl.appendChild(span);
      delay += 0.065;
    }
  });
}
