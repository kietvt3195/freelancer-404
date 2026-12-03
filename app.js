(() => {
  const params = new URLSearchParams(window.location.search);
  const trolley = document.getElementById('trolleyGroup');
  const cable = document.getElementById('cableLine');
  const payload = document.getElementById('payloadGroup');
  const card = document.getElementById('pageCard');
  const spark = document.getElementById('sparkGroup');
  const hardHat = document.getElementById('hardHat');
  const logoImg = document.getElementById('flLogoImg');

  let darkMode = params.get('theme') === 'dark';
  let reducedMotion =
    params.get('motion') === 'off' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let fixedT = params.has('t') ? Math.max(0, Math.min(1, parseFloat(params.get('t')) || 0)) : null;

  function applyTheme() {
    document.body.classList.toggle('theme-dark', darkMode);
    logoImg.src = darkMode ? 'assets/FLN_LOGO_WEB_INVERSE.png' : 'assets/FLN_LOGO_WEB.png';
    const btn = document.getElementById('toggleThemeBtn');
    if (btn) btn.textContent = darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode';
  }

  function lerp(a, b, p) {
    return a + (b - a) * p;
  }

  function easeInOut(p) {
    return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  }

  // Timeline t in [0, 1] over 6.0s loop
  // 0.00-0.28: Crane lowers webpage card into dotted slot
  // 0.28-0.46: Card touches slot briefly & bounces with cheer sparkles (almost built!)
  // 0.46-0.74: Hook catches top edge and hoists the card playfully back out with tilt!
  // 0.74-1.00: Crane holds suspended webpage card swinging lightly above the empty dotted lot
  function renderFrame(t) {
    let tx = 333;
    let cableLen = 58;
    let tiltDeg = 0;
    let sparkOp = 0;
    let hatRot = -6;

    if (t < 0.28) {
      const p = easeInOut(t / 0.28);
      tx = lerp(310, 333, p);
      cableLen = lerp(42, 134, p);
      tiltDeg = lerp(-4, 0, p);
      hatRot = lerp(-10, 0, p);
    } else if (t < 0.46) {
      const p = (t - 0.28) / 0.18;
      tx = 333;
      const bounce = Math.sin(p * Math.PI) * -8;
      cableLen = 134 + bounce;
      tiltDeg = Math.sin(p * Math.PI * 2) * 1.5;
      sparkOp = Math.sin(p * Math.PI);
      hatRot = Math.sin(p * Math.PI) * 5;
    } else if (t < 0.74) {
      const p = easeInOut((t - 0.46) / 0.28);
      tx = lerp(333, 326, p);
      cableLen = lerp(134, 48, p);
      tiltDeg = lerp(0, 8.5, Math.sin(p * Math.PI * 0.8));
      hatRot = lerp(0, -12, p);
    } else {
      const p = (t - 0.74) / 0.26;
      tx = lerp(326, 310, easeInOut(p));
      cableLen = lerp(48, 42, p);
      tiltDeg = Math.cos(p * Math.PI * 2) * 4.5 + 3;
      hatRot = lerp(-12, -10, p);
    }

    trolley.setAttribute('transform', `translate(${tx.toFixed(1)}, 90)`);
    cable.setAttribute('y2', cableLen.toFixed(1));
    payload.setAttribute('transform', `translate(0, ${cableLen.toFixed(1)})`);
    card.setAttribute('transform', `translate(-88, 16) rotate(${tiltDeg.toFixed(2)}, 88, 0)`);
    spark.setAttribute('opacity', sparkOp.toFixed(2));
    hardHat.setAttribute('transform', `translate(414, 344) rotate(${hatRot.toFixed(1)}, 20, 22)`);
  }

  function applyMotionState() {
    const btn = document.getElementById('toggleMotionBtn');
    if (btn) btn.textContent = reducedMotion ? 'Reduced Motion: On (Still)' : 'Reduced Motion: Off';
  }

  if (params.get('clean') === '1') {
    document.getElementById('demoControls').classList.add('hidden');
  }

  document.getElementById('toggleThemeBtn').addEventListener('click', () => {
    darkMode = !darkMode;
    applyTheme();
  });

  document.getElementById('toggleMotionBtn').addEventListener('click', () => {
    reducedMotion = !reducedMotion;
    applyMotionState();
    if (reducedMotion) renderFrame(0.82);
  });

  applyTheme();
  applyMotionState();

  if (fixedT !== null) {
    renderFrame(fixedT);
    return;
  }
  if (reducedMotion) {
    renderFrame(0.82);
    return;
  }

  let startTs = null;
  const DURATION_MS = 6000;
  function tick(ts) {
    if (startTs === null) startTs = ts;
    if (!reducedMotion) {
      const t = ((ts - startTs) % DURATION_MS) / DURATION_MS;
      renderFrame(t);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
