/**
 * EL UNIVERSO DE LESLIE - App
 * Sistema solar interactivo, mensajes, música, PWA offline.
 */
(() => {
  'use strict';

  // Marca que JavaScript está activo (activa la experiencia completa y
  // desactiva los modales de respaldo sin JS)
  document.documentElement.classList.add('js');

  // --------------------------------------------------
  // DATOS DE LOS PLANETAS
  // --------------------------------------------------
  const PLANETS = [
    {
      id: 'aurora',
      name: 'Aurora',
      theme: 'Dios te creó con amor',
      message: 'Dios te creó con una delicadeza única. No hay nadie en este universo como tú, y cada detalle de tu vida tiene un propósito hermoso en Sus manos.',
      verse: '«Eres obra maravillosa de Dios.» — Inspirado en Salmo 139:14',
      // posición en % (left, top) dentro del sistema
      pos: { x: 50, y: 18 },
      floatDelay: 0
    },
    {
      id: 'serenidad',
      name: 'Serenidad',
      theme: 'Paz para tu corazón',
      message: 'Cuando el mundo se sienta pesado, recuerda que la paz de Dios puede abrazar tu corazón. Respira, confía: no caminas sola.',
      verse: '«La paz de Dios guardará tu corazón.» — Filipenses 4:7',
      pos: { x: 78, y: 32 },
      floatDelay: 0.6
    },
    {
      id: 'esencia',
      name: 'Esencia',
      theme: 'Tu valor es infinito',
      message: 'Tu valor no depende de lo que digan los días difíciles. Eres valiosa, amada y suficiente, exactamente como eres.',
      verse: '«Vales mucho más de lo que imaginas.» — Inspirado en Mateo 10:31',
      pos: { x: 82, y: 58 },
      floatDelay: 1.2
    },
    {
      id: 'luminosa',
      name: 'Luminosa',
      theme: 'Brilla con tu luz',
      message: 'Tu luz puede iluminar lugares que ni imaginas. Nunca dejes de brillar, porque tu forma de ser hace el mundo más bonito.',
      verse: '«Que tu luz brille delante de todos.» — Mateo 5:16',
      pos: { x: 62, y: 78 },
      floatDelay: 1.8
    },
    {
      id: 'esperanza',
      name: 'Esperanza',
      theme: 'Los mejores días vienen',
      message: 'Incluso en las noches más oscuras, Dios sigue escribiendo cosas hermosas para ti. La esperanza es una semillita que siempre vuelve a florecer.',
      verse: '«Porque yo sé los planes que tengo para ti.» — Jeremías 29:11',
      pos: { x: 38, y: 78 },
      floatDelay: 2.4
    },
    {
      id: 'fe',
      name: 'Fe',
      theme: 'Confía en Dios',
      message: 'La fe no es tener todas las respuestas, es confiar en que Dios va delante de ti abriendo caminos, incluso cuando aún no puedes verlos.',
      verse: '«Camina por fe, no por vista.» — 2 Corintios 5:7',
      pos: { x: 18, y: 58 },
      floatDelay: 3.0
    },
    {
      id: 'amor',
      name: 'Amor',
      theme: 'Amada por siempre',
      message: 'El amor de Dios por ti no tiene fin. En tus alegrías y en tus silencios, Él te sostiene con un amor que nunca se cansa.',
      verse: '«Con amor eterno te he amado.» — Jeremías 31:3',
      pos: { x: 22, y: 32 },
      floatDelay: 3.6
    }
  ];

  const SECRET_PLANET = {
    id: 'secreto',
    name: 'Milagro',
    theme: 'Tu sueño también importa',
    message: 'Este planeta secreto guarda una verdad hermosa: tus sueños también le importan a Dios. Lo que hoy parece lejano, mañana puede florecer con Su bendición. Sigue creyendo, sigue soñando, sigue caminando con fe.',
    verse: '«Pon tu confianza en Dios, y Él hará.» — Inspirado en Salmo 37:5'
  };

  const FINAL_MESSAGE = '«Entre tantos millones de estrellas, Dios creó un universo lleno de maravillas… y algunas tienen una forma muy bonita de hacer sonreír a los demás. Nunca dejes de brillar, Leslie».';

  // --------------------------------------------------
  // ESTADO
  // --------------------------------------------------
  const STORAGE_KEY = 'universo-leslie-visited';
  let visited = new Set();
  let musicOn = false;
  let audioCtx = null;
  let musicNodes = null;
  let secretUnlocked = false;
  let finalShown = false;

  // --------------------------------------------------
  // ELEMENTOS
  // --------------------------------------------------
  const introScreen = document.getElementById('introScreen');
  const solarScreen = document.getElementById('solarScreen');
  const planetsLayer = document.getElementById('planetsLayer');
  const progressFill = document.getElementById('progressFill');
  const progressText = document.getElementById('progressText');
  const secretPlanet = document.getElementById('secretPlanet');
  const secretHint = document.getElementById('secretHint');
  const solarInstruction = document.getElementById('solarInstruction');

  // Modal planeta
  const messageModal = document.getElementById('messageModal');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalClose = document.getElementById('modalClose');
  const modalContinue = document.getElementById('modalContinue');
  const modalTitle = document.getElementById('modalTitle');
  const modalMessage = document.getElementById('modalMessage');
  const modalVerse = document.getElementById('modalVerse');
  const modalKicker = document.getElementById('modalKicker');
  const modalPlanetSphere = document.getElementById('modalPlanetSphere');

  // Modal final
  const finalModal = document.getElementById('finalModal');
  const finalBackdrop = document.getElementById('finalBackdrop');
  const finalReplay = document.getElementById('finalReplay');
  const finalHome = document.getElementById('finalHome');

  // Botones
  const btnStart = document.getElementById('btnStart');
  const btnHome = document.getElementById('btnHome');
  const btnMusic = document.getElementById('btnMusic');
  const musicLabel = document.getElementById('musicLabel');

  // --------------------------------------------------
  // UTILIDADES
  // --------------------------------------------------
  function safeLoadVisited() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return new Set();
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return new Set();
      const valid = new Set(PLANETS.map(p => p.id));
      return new Set(arr.filter(id => valid.has(id)));
    } catch (e) {
      return new Set();
    }
  }

  function safeSaveVisited() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(visited)));
    } catch (e) {
      // sin problema, funciona sin persistencia
    }
  }

  function showScreen(name) {
    const isIntro = name === 'intro';
    introScreen.classList.toggle('screen-active', isIntro);
    solarScreen.classList.toggle('screen-active', !isIntro);
    introScreen.setAttribute('aria-hidden', isIntro ? 'false' : 'true');
    solarScreen.setAttribute('aria-hidden', isIntro ? 'true' : 'false');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showToast(text) {
    let toast = document.querySelector('.unlock-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'unlock-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    // reiniciar animación
    toast.classList.remove('show');
    void toast.offsetWidth;
    toast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3800);
  }

  // --------------------------------------------------
  // RENDERIZADO DE PLANETAS
  // --------------------------------------------------
  function buildPlanets() {
    // Los 7 planetas ya están en el HTML (para funcionar incluso sin JS).
    // Aquí solo conectamos los eventos.
    PLANETS.forEach((p) => {
      const btn = getPlanetButton(p.id);
      if (!btn) return;
      btn.setAttribute('aria-label', `Abrir planeta ${p.name}: ${p.theme}`);
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        onPlanetClick(p.id);
      });
    });

    // marcar visitados existentes
    syncVisitedUI();
  }

  function getPlanetButton(id) {
    return planetsLayer.querySelector(`.planet[data-id="${id}"]`);
  }

  function syncVisitedUI() {
    PLANETS.forEach(p => {
      const btn = getPlanetButton(p.id);
      if (btn) btn.classList.toggle('visited', visited.has(p.id));
    });
    updateProgress();
    updateSecretState();
  }

  function updateProgress() {
    const count = visited.size;
    const total = PLANETS.length;
    progressFill.style.width = ((count / total) * 100) + '%';
    progressText.textContent = `${count} / ${total}`;
    const bar = document.querySelector('.progress-bar');
    if (bar) bar.setAttribute('aria-valuenow', String(count));
  }

  // --------------------------------------------------
  // PLANETA SECRETO
  // --------------------------------------------------
  function updateSecretState() {
    const allVisited = PLANETS.every(p => visited.has(p.id));
    if (allVisited && !secretUnlocked) {
      unlockSecret(true);
    } else if (allVisited && secretUnlocked) {
      applySecretUnlockedUI();
    }
  }

  function unlockSecret(announce) {
    secretUnlocked = true;
    applySecretUnlockedUI();
    if (announce) {
      showToast('✨ Has visitado los 7 planetas. ¡El planeta secreto se ha desbloqueado!');
      secretHint.innerHTML = '<span class="footnote-gem">✦</span> ¡El planeta secreto está listo! Tócalo para descubrir su mensaje.';
      secretHint.classList.add('revealed');
      // pequeño brillo al desbloquear
      secretPlanet.style.transition = 'transform 0.5s ease';
      secretPlanet.style.transform = 'translate(-50%, -50%) scale(1.2)';
      setTimeout(() => { secretPlanet.style.transform = ''; }, 500);
    }
  }

  function applySecretUnlockedUI() {
    secretPlanet.classList.remove('locked');
    secretPlanet.classList.add('unlocked');
    secretPlanet.dataset.locked = 'false';
    secretPlanet.setAttribute('aria-disabled', 'false');
    secretPlanet.setAttribute('aria-label', 'Abrir planeta secreto: Milagro');
    secretHint.innerHTML = '<span class="footnote-gem">✦</span> ¡El planeta secreto está listo! Tócalo para descubrir su mensaje.';
    secretHint.classList.add('revealed');
  }

  function onSecretClick(e) {
    if (e) e.preventDefault();
    if (!secretUnlocked) {
      const remaining = PLANETS.length - visited.size;
      if (remaining > 0) {
        showToast(`Aún te falt${remaining === 1 ? 'a' : 'an'} ${remaining} planeta${remaining === 1 ? '' : 's'} por visitar para revelar el secreto.`);
      }
      return;
    }
    openPlanetModal(SECRET_PLANET, true);
  }

  // --------------------------------------------------
  // MODAL DE MENSAJES
  // --------------------------------------------------
  let lastFocusedBeforeModal = null;
  let modalIsSecret = false;

  function openPlanetModal(planet, isSecret) {
    modalIsSecret = !!isSecret;
    lastFocusedBeforeModal = document.activeElement;

    modalKicker.textContent = isSecret ? 'Has descubierto el planeta secreto' : 'Mensaje del universo';
    modalTitle.textContent = planet.name;
    modalMessage.textContent = planet.message;
    modalVerse.textContent = planet.verse || '';

    // Render del planeta en el modal
    modalPlanetSphere.innerHTML = '<div class="planet-surface"></div><div class="planet-shine"></div>';
    // Aplicar el estilo del planeta copiando la clase
    modalPlanetSphere.className = 'modal-planet-sphere planet-' + planet.id;
    // Para el secreto usamos su propio estilo
    if (isSecret) {
      modalPlanetSphere.className = 'modal-planet-sphere';
      const surface = modalPlanetSphere.querySelector('.planet-surface');
      surface.style.background = 'radial-gradient(circle at 32% 30%, #fff8ef 0%, #f6d4b8 18%, #d4a0f0 45%, #7a5ad8 70%, #2f1f6a 100%)';
      surface.style.boxShadow = 'inset -10px -12px 22px rgba(20,10,50,0.45), 0 0 35px rgba(220,170,255,0.8), 0 0 70px rgba(255,180,220,0.45)';
      // anillo
      const ring = document.createElement('div');
      ring.style.cssText = 'position:absolute;width:170%;height:55%;top:28%;left:-35%;border:3px solid rgba(255,225,245,0.7);border-radius:50%;transform:rotate(-18deg);box-shadow:0 0 18px rgba(255,200,230,0.5);';
      modalPlanetSphere.appendChild(ring);
    }

    messageModal.classList.add('show');
    messageModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // foco
    requestAnimationFrame(() => modalContinue.focus({ preventScroll: true }));
  }

  function closePlanetModal() {
    messageModal.classList.remove('show');
    messageModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus({ preventScroll: true });
    }

    // Si era el planeta secreto y ya se visitaron todos, mostrar dedicatoria final
    if (modalIsSecret && !finalShown) {
      finalShown = true;
      // pequeña pausa para que se sienta especial
      setTimeout(() => openFinalModal(), 450);
    }
  }

  function onPlanetClick(id) {
    const planet = PLANETS.find(p => p.id === id);
    if (!planet) return;
    visited.add(id);
    safeSaveVisited();
    syncVisitedUI();
    openPlanetModal(planet, false);
  }

  // --------------------------------------------------
  // MODAL FINAL
  // --------------------------------------------------
  function openFinalModal() {
    finalModal.classList.add('show');
    finalModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => finalReplay.focus({ preventScroll: true }));
  }

  function closeFinalModal() {
    finalModal.classList.remove('show');
    finalModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // --------------------------------------------------
  // MÚSICA ROMÁNTICA (Web Audio API, sin archivos externos)
  // --------------------------------------------------
  function ensureAudioContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtx) audioCtx = new AudioCtx();
    return audioCtx;
  }

  function createMusic() {
    const ctx = ensureAudioContext();
    if (!ctx) return null;

    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    // Filtro suave para un sonido cálido y romántico
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2800;
    filter.Q.value = 0.35;
    filter.connect(master);

    // Eco suave (sensación de espacio)
    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.34;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.26;
    const delayGain = ctx.createGain();
    delayGain.gain.value = 0.18;
    filter.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(delayGain);
    delayGain.connect(master);

    // Pad romántico (acorde suave de fondo)
    const padA = ctx.createOscillator();
    padA.type = 'sine';
    padA.frequency.value = 196.00; // G3
    const padAGain = ctx.createGain();
    padAGain.gain.value = 0.028;
    padA.connect(padAGain);
    padAGain.connect(filter);

    const padB = ctx.createOscillator();
    padB.type = 'sine';
    padB.frequency.value = 293.66; // D4
    const padBGain = ctx.createGain();
    padBGain.gain.value = 0.022;
    padB.connect(padBGain);
    padBGain.connect(filter);

    const padC = ctx.createOscillator();
    padC.type = 'triangle';
    padC.frequency.value = 392.00; // G4
    const padCGain = ctx.createGain();
    padCGain.gain.value = 0.008;
    padC.connect(padCGain);
    padCGain.connect(filter);

    const now = ctx.currentTime;
    padA.start(now);
    padB.start(now);
    padC.start(now);

    // Melodía romántica suave (tipo cajita musical / balada)
    const melody = [
      392.00, 493.88, 587.33, 659.25, 587.33, 493.88,
      440.00, 523.25, 659.25, 587.33, 523.25, 440.00,
      392.00, 493.88, 587.33, 783.99, 659.25, 587.33,
      523.25, 493.88, 440.00, 392.00, 440.00, 493.88
    ];
    let step = 0;
    const activeNotes = new Set();

    function playNote(freq) {
      if (!musicNodes || !audioCtx) return;
      const t = audioCtx.currentTime;

      // Nota principal
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.085, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.7);
      osc.connect(g);
      g.connect(filter);
      osc.start(t);
      osc.stop(t + 1.75);
      activeNotes.add(osc);
      osc.onended = () => activeNotes.delete(osc);

      // Armónico suave para darle brillo romántico
      const osc2 = audioCtx.createOscillator();
      const g2 = audioCtx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, t);
      g2.gain.setValueAtTime(0.0001, t);
      g2.gain.exponentialRampToValueAtTime(0.012, t + 0.06);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      osc2.connect(g2);
      g2.connect(filter);
      osc2.start(t);
      osc2.stop(t + 1.15);
      activeNotes.add(osc2);
      osc2.onended = () => activeNotes.delete(osc2);
    }

    // Primera nota
    playNote(melody[0]);

    // Cambio de base armónica para que se sienta más romántica
    const padProgression = [
      { a: 196.00, b: 293.66 }, // G
      { a: 220.00, b: 329.63 }, // Am
      { a: 174.61, b: 261.63 }, // F
      { a: 196.00, b: 293.66 }  // G
    ];

    const interval = setInterval(() => {
      if (!musicNodes || !audioCtx) return;
      step = (step + 1) % melody.length;
      playNote(melody[step]);

      if (step % 6 === 0) {
        const chord = padProgression[Math.floor(step / 6) % padProgression.length];
        const t = audioCtx.currentTime;
        padA.frequency.setTargetAtTime(chord.a, t, 1.4);
        padB.frequency.setTargetAtTime(chord.b, t, 1.8);
        padC.frequency.setTargetAtTime(chord.b * 4 / 3, t, 1.8);
      }
    }, 900);

    return {
      master, filter, delay, feedback, delayGain,
      padA, padB, padC, padAGain, padBGain, padCGain,
      interval, activeNotes
    };
  }

  function stopMusicNodes() {
    if (!musicNodes) return;
    try { clearInterval(musicNodes.interval); } catch (e) {}

    const stopOsc = (osc) => {
      try { osc.stop(); } catch (e) {}
      try { osc.disconnect(); } catch (e) {}
    };

    ['padA', 'padB', 'padC'].forEach(k => { if (musicNodes[k]) stopOsc(musicNodes[k]); });
    if (musicNodes.activeNotes) {
      musicNodes.activeNotes.forEach(stopOsc);
      musicNodes.activeNotes.clear();
    }
    musicNodes = null;
  }

  async function toggleMusic() {
    const ctx = ensureAudioContext();
    if (!ctx) {
      showToast('La música no está disponible en este navegador.');
      return;
    }

    if (ctx.state === 'suspended') {
      try { await ctx.resume(); } catch (e) { /* ignore */ }
    }

    if (!musicOn) {
      // Encender
      if (!musicNodes) {
        musicNodes = createMusic();
      }
      if (!musicNodes) return;
      const t = ctx.currentTime;
      musicNodes.master.gain.cancelScheduledValues(t);
      musicNodes.master.gain.setValueAtTime(Math.max(musicNodes.master.gain.value, 0.0001), t);
      musicNodes.master.gain.exponentialRampToValueAtTime(0.55, t + 1.2);
      musicOn = true;
      btnMusic.classList.add('active');
      btnMusic.setAttribute('aria-pressed', 'true');
      btnMusic.setAttribute('aria-label', 'Desactivar música');
      musicLabel.textContent = 'Sonando';
    } else {
      // Apagar suave
      const nodes = musicNodes;
      const t = ctx.currentTime;
      nodes.master.gain.cancelScheduledValues(t);
      nodes.master.gain.setValueAtTime(Math.max(nodes.master.gain.value, 0.0001), t);
      nodes.master.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      musicOn = false;
      btnMusic.classList.remove('active');
      btnMusic.setAttribute('aria-pressed', 'false');
      btnMusic.setAttribute('aria-label', 'Activar música');
      musicLabel.textContent = 'Música';
      // detener nodos después del fade para que no queden sonando en silencio
      setTimeout(() => {
        if (!musicOn && musicNodes === nodes) {
          stopMusicNodes();
        }
      }, 700);
    }
  }

  function stopMusicHard() {
    if (musicNodes && audioCtx) {
      try {
        const t = audioCtx.currentTime;
        musicNodes.master.gain.cancelScheduledValues(t);
        musicNodes.master.gain.setValueAtTime(0.0001, t);
      } catch (e) {}
    }
    stopMusicNodes();
    musicOn = false;
    btnMusic.classList.remove('active');
    btnMusic.setAttribute('aria-pressed', 'false');
    btnMusic.setAttribute('aria-label', 'Activar música');
    musicLabel.textContent = 'Música';
  }

  // --------------------------------------------------
  // FONDO DE ESTRELLAS (canvas)
  // --------------------------------------------------
  function initStarfield() {
    const canvas = document.getElementById('starfield');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let stars = [];
    let w = 0, h = 0, dpr = 1;
    let raf = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createStars();
    }

    function createStars() {
      const count = Math.min(260, Math.floor((w * h) / 2500));
      stars = [];
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.8 + 0.2,
          a: Math.random() * 0.6 + 0.2,
          tw: Math.random() * Math.PI * 2,
          speed: 0.004 + Math.random() * 0.012,
          color: pickStarColor()
        });
      }
      // algunas estrellas más grandes y brillantes
      for (let i = 0; i < 18; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 2.2 + 1.2,
          a: Math.random() * 0.4 + 0.5,
          tw: Math.random() * Math.PI * 2,
          speed: 0.003 + Math.random() * 0.008,
          color: pickStarColor()
        });
      }
    }

    function pickStarColor() {
      const colors = [
        '255,255,255',
        '255,235,245',
        '235,225,255',
        '220,235,255',
        '255,245,220'
      ];
      return colors[Math.floor(Math.random() * colors.length)];
    }

    let frame = 0;
    function draw() {
      frame++;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.tw += s.speed;
        const twinkle = (Math.sin(s.tw) + 1) / 2; // 0..1
        const alpha = s.a * (0.55 + twinkle * 0.45);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.color}, ${alpha.toFixed(3)})`;
        ctx.fill();

        // brillo suave para estrellas grandes
        if (s.r > 1.8) {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 3.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${s.color}, ${(alpha * 0.08).toFixed(3)})`;
          ctx.fill();
        }
      }

      // una estrella fugaz ocasional
      if (frame % 900 === 0) {
        shootStar();
      }

      raf = requestAnimationFrame(draw);
    }

    function shootStar() {
      const startX = Math.random() * w * 0.7;
      const startY = Math.random() * h * 0.4;
      const len = 120 + Math.random() * 120;
      const duration = 900;
      const start = performance.now();

      function anim(now) {
        const t = Math.min((now - start) / duration, 1);
        const ease = t * t;
        const x = startX + ease * len * 1.8;
        const y = startY + ease * len * 0.6;
        const alpha = (1 - t) * 0.8;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 245, 255, ${alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 60 * (1 - t * 0.3), y - 20 * (1 - t * 0.3));
        ctx.stroke();
        ctx.restore();
        if (t < 1) requestAnimationFrame(anim);
      }
      requestAnimationFrame(anim);
    }

    window.addEventListener('resize', () => {
      // debounce simple
      clearTimeout(resize._t);
      resize._t = setTimeout(resize, 150);
    });

    resize();
    draw();
  }

  // --------------------------------------------------
  // NAVEGACIÓN Y EVENTOS
  // --------------------------------------------------
  function goHome() {
    closePlanetModal();
    closeFinalModal();
    showScreen('intro');
  }

  function replayAdventure() {
    closeFinalModal();
    // reiniciar progreso para volver a vivirlo (opcional, pero bonito)
    visited = new Set();
    safeSaveVisited();
    finalShown = false;
    secretUnlocked = false;
    secretPlanet.classList.add('locked');
    secretPlanet.classList.remove('unlocked');
    secretPlanet.dataset.locked = 'true';
    secretPlanet.setAttribute('aria-disabled', 'true');
    secretPlanet.setAttribute('aria-label', 'Planeta secreto bloqueado');
    secretHint.innerHTML = '<span class="footnote-gem">✧</span> Un planeta secreto se revelará cuando visites los 7 mundos...';
    secretHint.classList.remove('revealed');
    syncVisitedUI();
    showScreen('solar');
  }

  function bindEvents() {
    btnStart.addEventListener('click', (e) => {
      e.preventDefault();
      showScreen('solar');
    });

    btnHome.addEventListener('click', goHome);

    btnMusic.addEventListener('click', toggleMusic);

    // Modal planeta
    modalBackdrop.addEventListener('click', closePlanetModal);
    modalClose.addEventListener('click', closePlanetModal);
    modalContinue.addEventListener('click', closePlanetModal);

    // Modal final
    finalBackdrop.addEventListener('click', closeFinalModal);
    finalReplay.addEventListener('click', replayAdventure);
    finalHome.addEventListener('click', goHome);

    // Planeta secreto
    secretPlanet.addEventListener('click', onSecretClick);

    // Teclado
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (finalModal.classList.contains('show')) {
          closeFinalModal();
          return;
        }
        if (messageModal.classList.contains('show')) {
          closePlanetModal();
        }
      }
    });

    // Evitar que el gesto de doble tap haga zoom raro en iOS (suave)
    let lastTouchEnd = 0;
    document.addEventListener('touchend', (e) => {
      const now = Date.now();
      if (now - lastTouchEnd <= 300) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    }, { passive: false });
  }

  // --------------------------------------------------
  // PWA (Service Worker)
  // --------------------------------------------------
  function registerServiceWorker() {
    // Los service workers solo funcionan en http/https (o localhost).
    // Al abrir el archivo directamente (file://) en iPhone/PC, la página funciona igual sin SW.
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'http:' && location.protocol !== 'https:') return;

    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {
        // sin problema, la página igual funciona
      });
    });
  }

  // --------------------------------------------------
  // INICIO
  // --------------------------------------------------
  function init() {
    // Limpiar posibles anclas de la navegación sin JS
    if (window.location.hash && window.history && window.history.replaceState) {
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (e) { /* file:// puede restringirlo, sin problema */ }
    }
    visited = safeLoadVisited();
    buildPlanets();
    bindEvents();
    initStarfield();
    registerServiceWorker();

    // Si ya visitó todos antes, asegurar estado del secreto
    if (PLANETS.every(p => visited.has(p.id))) {
      secretUnlocked = true;
      applySecretUnlockedUI();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
