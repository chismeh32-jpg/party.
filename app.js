/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║  Party Games — app.js                                        ║
 * ║  Arquitectura Micro-SaaS estático                            ║
 * ║  • Carga datos desde JSON ofuscados (Base64)                 ║
 * ║  • Sistema Camaleón: AdSense online / oculto offline         ║
 * ║  • Sin base de datos. Sin backend. 100% offline-ready.       ║
 * ╚══════════════════════════════════════════════════════════════╝
 */

// ═══════════════════════════════════════════════════════════════
//  SECCIÓN 1: SISTEMA DE DESCIFRADO (Ofuscación Base64)
// ═══════════════════════════════════════════════════════════════

/**
 * Descifra un string codificado en Base64 a un objeto/array JS.
 * Los archivos JSON se suben codificados para dificultar el scraping.
 * 
 * CÓMO GENERAR TUS JSON OFUSCADOS:
 * -----------------------------------
 * En tu terminal o en la consola del navegador, ejecuta:
 *
 *   const data = ["ejemplo 1", "ejemplo 2"];
 *   const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(data))));
 *   console.log(encoded); // copia este string al archivo .json
 *
 * El archivo data/nunca.json debe contener SOLO ese string Base64, sin comillas:
 *   eyJleGFtcGxlIjogInRlc3QifQ==
 *
 * NOTA: Base64 no es encriptación fuerte — es disuasión de scraping.
 * Para mayor seguridad puedes añadir XOR con una clave antes del btoa().
 */
async function fetchDecoded(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Error cargando ${url}: ${res.status}`);
  const encoded = await res.text();
  const clean = encoded.trim();
  const decoded = decodeURIComponent(escape(atob(clean)));
  return JSON.parse(decoded);
}

// ═══════════════════════════════════════════════════════════════
//  SECCIÓN 2: ESTADO GLOBAL DE DATOS
// ═══════════════════════════════════════════════════════════════

const DATA = {
  IMP_WORDS: [],
  ALL_NUNCA: [],
  ALL_PROB: [],
  VERDADES: [],
  RETOS: [],
  YOSINO_CARDS: [],
  loaded: false
};

// ═══════════════════════════════════════════════════════════════
//  SECCIÓN 3: CARGA DE TODOS LOS JSON EN PARALELO
// ═══════════════════════════════════════════════════════════════

async function loadAllData() {
  const loadingMsg = document.getElementById('loading-msg');
  const overlay = document.getElementById('loading-overlay');

  try {
    loadingMsg.textContent = 'Descargando mazos de cartas...';

    const [imp, nunca, prob, verdades, retos, yosino] = await Promise.all([
      fetchDecoded('data/impostor.json'),
      fetchDecoded('data/nunca.json'),
      fetchDecoded('data/probable.json'),
      fetchDecoded('data/verdades.json'),
      fetchDecoded('data/retos.json'),
      fetchDecoded('data/yosino.json'),
    ]);

    DATA.IMP_WORDS    = imp;
    DATA.ALL_NUNCA    = nunca;
    DATA.ALL_PROB     = prob;
    DATA.VERDADES     = verdades;
    DATA.RETOS        = retos;
    DATA.YOSINO_CARDS = yosino;
    DATA.loaded = true;

    loadingMsg.textContent = '¡Todo listo!';
    setTimeout(() => overlay.classList.add('hidden'), 400);

  } catch (err) {
    console.error('Error cargando datos:', err);
    loadingMsg.textContent = '❌ Error al cargar. Recarga la página.';
    // Reintentar tras 3 segundos
    setTimeout(loadAllData, 3000);
  }
}

// ═══════════════════════════════════════════════════════════════
//  SECCIÓN 4: SISTEMA CAMALEÓN — AdSense online / offline
//  Detecta conectividad y muestra/oculta el bloque de anuncios.
// ═══════════════════════════════════════════════════════════════

const adContainer    = document.getElementById('ad-container');
const offlineBanner  = document.getElementById('offline-banner');

function updateNetworkUI() {
  if (navigator.onLine) {
    // ✅ ONLINE: mostrar anuncios
    adContainer.classList.remove('offline');
    offlineBanner.classList.remove('visible');

    // Inicializar AdSense si aún no se ha hecho
    if (adContainer.dataset.adsInited !== 'true') {
      try {
        (adsbygoogle = window.adsbygoogle || []).push({});
        adContainer.dataset.adsInited = 'true';
      } catch (e) {
        // AdSense bloqueado por adblocker — silencioso
      }
    }
  } else {
    // 📴 OFFLINE: ocultar anuncios elegantemente
    adContainer.classList.add('offline');
    offlineBanner.classList.add('visible');
  }
}

window.addEventListener('online',  updateNetworkUI);
window.addEventListener('offline', updateNetworkUI);

// ═══════════════════════════════════════════════════════════════
//  SECCIÓN 5: JUGADORES GLOBALES
// ═══════════════════════════════════════════════════════════════

let globalPlayers = [];

function homeAddPlayer() {
  const inp = document.getElementById('home-input');
  const n = inp.value.trim();
  if (!n || globalPlayers.includes(n)) { inp.value = ''; return; }
  globalPlayers.push(n);
  inp.value = '';
  renderHomeTags();
}

function removeHomePlayer(n) {
  globalPlayers = globalPlayers.filter(p => p !== n);
  renderHomeTags();
}

function renderHomeTags() {
  document.getElementById('home-tags').innerHTML = globalPlayers.map(p =>
    `<div class="tag">${p}<button class="tag-x" onclick="removeHomePlayer('${p}')">×</button></div>`
  ).join('');
  document.getElementById('home-player-count').textContent = globalPlayers.length;
}

// ═══════════════════════════════════════════════════════════════
//  SECCIÓN 6: UTILIDADES
// ═══════════════════════════════════════════════════════════════

function shuffle(a) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

const exitWrap = document.getElementById('exit-wrap');

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  // Mostrar el botón de salir en todas las pantallas excepto home
  if (id === 'screen-home') {
    exitWrap.classList.remove('show');
  } else {
    exitWrap.classList.add('show');
  }
}

function goHome() {
  showScreen('screen-home');
}

// ═══════════════════════════════════════════════════════════════
//  SECCIÓN 7: ROUTER DE MODOS
// ═══════════════════════════════════════════════════════════════

function startMode(mode) {
  if (!DATA.loaded) {
    alert('Los datos aún se están cargando. Espera un momento.');
    return;
  }
  if (mode === 'impostor') {
    if (globalPlayers.length < 3) { alert('Necesitas al menos 3 jugadores para El Impostor'); return; }
    document.getElementById('imp-player-preview').innerHTML = globalPlayers.map(p =>
      `<div class="tag">${p}</div>`).join('');
    showScreen('screen-impostor-setup');
  }
  if (mode === 'nunca')    { initNunca();  showScreen('screen-nunca'); }
  if (mode === 'probable') { initProb();   showScreen('screen-probable'); }
  if (mode === 'ruleta')   { initWheel();  showScreen('screen-ruleta'); }
  if (mode === 'verdad') {
    if (globalPlayers.length < 2) { alert('Necesitas al menos 2 jugadores'); return; }
    initVerdad(); showScreen('screen-verdad');
  }
  if (mode === 'yosino') { initYosino(); showScreen('screen-yosino'); }
}

// ═══════════════════════════════════════════════════════════════
//  SECCIÓN 8: IMPOSTOR
// ═══════════════════════════════════════════════════════════════

const impState = { players:[], impostor:-1, word:'', cat:'', voted:null, scores:{}, round:1, idx:0 };
let usedImp = [];

function startImpostor() {
  impState.players = [...globalPlayers];
  impState.scores = {};
  impState.players.forEach(p => impState.scores[p] = 0);
  impState.round = 1;
  usedImp = [];
  newImpostorRound();
}

function newImpostorRound() {
  let av = DATA.IMP_WORDS.filter(w => !usedImp.includes(w.word));
  if (!av.length) { usedImp = []; av = DATA.IMP_WORDS; }
  const pick = av[Math.floor(Math.random() * av.length)];
  usedImp.push(pick.word);
  impState.word = pick.word; impState.cat = pick.cat;
  impState.impostor = Math.floor(Math.random() * impState.players.length);
  impState.voted = null; impState.idx = 0;
  document.getElementById('imp-round-num').textContent = impState.round;
  renderImpCard(); showScreen('screen-impostor-cards');
}

function renderImpCard() {
  const i = impState.idx, players = impState.players;
  document.getElementById('imp-card-container').innerHTML = `
    <p style="font-size:14px;color:var(--ink2);margin-bottom:16px;text-align:center;font-weight:500;">
      Pasa el teléfono a <strong style="color:var(--ink)">${players[i]}</strong>
    </p>
    <div class="bigcard" id="imp-flip" onclick="flipImp()" style="cursor:pointer;">
      <span class="cpill cpill-imp">Toca para ver tu carta</span>
      <div id="imp-content" style="filter:blur(10px);text-align:center;">
        <p class="improle" id="imp-role-text">Toca para ver tu carta</p>
        <p class="catbig" id="imp-main-text" style="color:var(--ink3)">• • • • •</p>
        <p class="csub" id="imp-sub-text">Categoría: ${impState.cat}</p>
      </div>
      <span class="eyebadge" id="imp-eye">👁 ver</span>
    </div>
    <button class="abtn btn-imp" id="imp-next-btn" style="opacity:0.25;" disabled onclick="nextImpPlayer()">
      ${i < players.length - 1 ? 'Siguiente jugador →' : 'Todos listos → Votar'}
    </button>`;
}

function flipImp() {
  const btn = document.getElementById('imp-next-btn');
  const eye = document.getElementById('imp-eye');
  const card = document.getElementById('imp-flip');
  const content = document.getElementById('imp-content');
  const roleEl = document.getElementById('imp-role-text');
  const mainEl = document.getElementById('imp-main-text');
  const subEl  = document.getElementById('imp-sub-text');
  const isImp  = impState.idx === impState.impostor;

  if (isImp) {
    roleEl.textContent = '⚠️ ERES EL IMPOSTOR';
    roleEl.style.color = 'var(--prob)';
    mainEl.textContent = impState.cat;
    mainEl.style.color = 'var(--imp)';
    subEl.textContent  = 'Solo sabes la categoría — ¡da pistas sin revelar que no sabes la palabra!';
  } else {
    roleEl.textContent = 'La palabra secreta es:';
    roleEl.style.color = '';
    mainEl.textContent = impState.word;
    mainEl.style.color = 'var(--nunca)';
    subEl.textContent  = 'Categoría: ' + impState.cat;
  }
  content.style.filter = 'none'; eye.textContent = '🙈 ocultar';

  card.onclick = function () {
    roleEl.textContent = 'Toca para ver tu carta';
    roleEl.style.color = '';
    mainEl.textContent = '• • • • •';
    mainEl.style.color = 'var(--muted)';
    subEl.textContent  = 'Categoría: ' + impState.cat;
    eye.textContent    = '👁 ver';
    card.onclick = flipImp; btn.disabled = false; btn.style.opacity = '1';
  };
  btn.disabled = false; btn.style.opacity = '1';
}

function nextImpPlayer() {
  impState.idx++;
  if (impState.idx >= impState.players.length) showImpVote(); else renderImpCard();
}

function showImpVote() {
  document.getElementById('imp-cat-reveal').textContent = impState.cat;
  document.getElementById('imp-vote-list').innerHTML = impState.players.map(p =>
    `<button class="votebtn" onclick="selectVote(this,'${p}')">${p}</button>`).join('');
  showScreen('screen-impostor-vote');
}

function selectVote(el, n) {
  document.querySelectorAll('#imp-vote-list .votebtn').forEach(b => b.classList.remove('sel'));
  el.classList.add('sel'); impState.voted = n;
}

function revealImpostor() {
  if (!impState.voted) return;
  const imp = impState.players[impState.impostor], ok = impState.voted === imp;
  document.getElementById('imp-result-box').innerHTML = ok
    ? `<div class="rescard res-w"><p class="restitle">¡Impostor descubierto!</p><p class="resdesc">${imp} era el impostor. ¡El grupo gana!</p></div>`
    : `<div class="rescard res-l"><p class="restitle">¡El impostor escapó!</p><p class="resdesc">${imp} era el impostor pero votasteis a ${impState.voted}.</p></div>`;
  if (ok) { impState.players.forEach(p => { if (p !== imp) impState.scores[p]++; }); }
  else    { impState.scores[imp] = (impState.scores[imp] || 0) + 2; }
  document.getElementById('imp-word-reveal').textContent = impState.word;
  const sorted = Object.entries(impState.scores).sort((a, b) => b[1] - a[1]);
  document.getElementById('imp-scores').innerHTML = `<p class="scoretitle">Puntuación</p>` +
    sorted.map(([p, s]) => `<div class="scorerow"><span>${p}${p === imp ? ' 🕵️' : ''}</span><span class="scorepts">${s} pts</span></div>`).join('');
  showScreen('screen-impostor-result');
}

function nextImpostorRound() { impState.round++; newImpostorRound(); }

// ═══════════════════════════════════════════════════════════════
//  SECCIÓN 9: YO NUNCA
// ═══════════════════════════════════════════════════════════════

const nuncaState = { deck: [], idx: 0 };

function initNunca() {
  nuncaState.deck = shuffle([...DATA.ALL_NUNCA]);
  nuncaState.idx  = 0;
  showNuncaCard();
}

function showNuncaCard() {
  const d = nuncaState.deck, i = nuncaState.idx;
  document.getElementById('nunca-count').textContent = `Carta ${i + 1} de ${d.length}`;
  document.getElementById('nunca-text').textContent  = d[i];
}

function nextNunca() {
  nuncaState.idx = (nuncaState.idx + 1) % nuncaState.deck.length;
  if (nuncaState.idx === 0) nuncaState.deck = shuffle([...DATA.ALL_NUNCA]);
  showNuncaCard();
}

// ═══════════════════════════════════════════════════════════════
//  SECCIÓN 10: ¿QUIÉN ES MÁS PROBABLE?
// ═══════════════════════════════════════════════════════════════

const probState = { deck: [], idx: 0 };

function initProb() {
  probState.deck = shuffle([...DATA.ALL_PROB]);
  probState.idx  = 0;
  showProbCard();
}

function showProbCard() {
  const d = probState.deck, i = probState.idx;
  document.getElementById('prob-count').textContent = `Carta ${i + 1} de ${d.length}`;
  document.getElementById('prob-text').textContent  = d[i];
}

function nextProb() {
  probState.idx = (probState.idx + 1) % probState.deck.length;
  if (probState.idx === 0) probState.deck = shuffle([...DATA.ALL_PROB]);
  showProbCard();
}

// ═══════════════════════════════════════════════════════════════
//  SECCIÓN 11: RULETA
// ═══════════════════════════════════════════════════════════════

const WHEEL_COLORS = ['#7c6af7','#2ecf9a','#f76a6a','#ff8c42','#f7c948','#5bc4f7','#c96af7','#6af7b8','#f76ab0','#a0f76a'];
let wheelSpinning = false;
let wheelCurrentAngle = 0;

function initWheel() {
  document.getElementById('winner-display').innerHTML = '';
  wheelCurrentAngle = 0;
  drawWheel(0);
}

function drawWheel(rotation) {
  const canvas = document.getElementById('wheel-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const players = globalPlayers.length >= 2 ? globalPlayers : ['Jugador 1', 'Jugador 2', 'Jugador 3'];
  const n = players.length;
  const R = 150, cx = 160, cy = 160;
  const arc = (2 * Math.PI) / n;
  ctx.clearRect(0, 0, 320, 320);

  for (let i = 0; i < n; i++) {
    const startAngle = rotation + i * arc;
    const endAngle   = startAngle + arc;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length]; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(startAngle + arc / 2);
    ctx.textAlign = 'right'; ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Syne, sans-serif';
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 4;
    const label = players[i].length > 10 ? players[i].slice(0, 9) + '…' : players[i];
    ctx.fillText(label, R - 10, 5); ctx.restore();
  }

  ctx.beginPath(); ctx.arc(cx, cy, 18, 0, 2 * Math.PI);
  ctx.fillStyle = '#0a0a0f'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 2; ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, cy - R - 4); ctx.lineTo(cx - 10, cy - R + 16); ctx.lineTo(cx + 10, cy - R + 16);
  ctx.closePath(); ctx.fillStyle = '#f7c948'; ctx.fill();
}

function spinWheel() {
  if (wheelSpinning) return;
  if (globalPlayers.length < 2) { alert('Añade al menos 2 jugadores'); return; }
  wheelSpinning = true;
  document.getElementById('spin-btn').disabled = true;
  document.getElementById('winner-display').innerHTML = '';

  const players = globalPlayers;
  const n       = players.length;
  const arc     = (2 * Math.PI) / n;
  const extraSpins    = (5 + Math.floor(Math.random() * 5)) * 2 * Math.PI;
  const targetOffset  = Math.random() * 2 * Math.PI;
  const totalRotation = extraSpins + targetOffset;
  const duration  = 4000;
  const start     = performance.now();
  const startAngle = wheelCurrentAngle;

  function easeOut(t) { return 1 - Math.pow(1 - t, 4); }

  function frame(now) {
    const elapsed = now - start;
    const t = Math.min(elapsed / duration, 1);
    const currentRot = startAngle + totalRotation * easeOut(t);
    drawWheel(currentRot);
    if (t < 1) {
      requestAnimationFrame(frame);
    } else {
      wheelCurrentAngle = currentRot % (2 * Math.PI);
      const pointerAngle = -Math.PI / 2;
      const normalized = (((pointerAngle - wheelCurrentAngle) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      const winnerIdx = Math.floor(normalized / arc) % n;
      const winner = players[winnerIdx];
      document.getElementById('winner-display').innerHTML =
        `<div class="winnerbox"><p class="winnerlabel">¡Le toca a...</p><p class="winnername">${winner} 🎉</p></div>`;
      wheelSpinning = false;
      document.getElementById('spin-btn').disabled = false;
    }
  }
  requestAnimationFrame(frame);
}

// ═══════════════════════════════════════════════════════════════
//  SECCIÓN 12: VERDAD O RETO
// ═══════════════════════════════════════════════════════════════

const vrState = { playerIdx: 0, verdades: [], retos: [], verdadeIdx: 0, retoIdx: 0 };

function initVerdad() {
  vrState.playerIdx  = 0;
  vrState.verdades   = shuffle([...DATA.VERDADES]);
  vrState.retos      = shuffle([...DATA.RETOS]);
  vrState.verdadeIdx = 0;
  vrState.retoIdx    = 0;
  showVrPlayer();
}

function showVrPlayer() {
  document.getElementById('vr-current-player').textContent = globalPlayers[vrState.playerIdx];
  document.getElementById('vr-choice-screen').style.display = 'block';
  document.getElementById('vr-card-screen').style.display   = 'none';
}

function vrPick(type) {
  let text, pillClass, pillText, btnClass;
  if (type === 'verdad') {
    text = vrState.verdades[vrState.verdadeIdx % vrState.verdades.length];
    vrState.verdadeIdx++;
    if (vrState.verdadeIdx >= vrState.verdades.length) vrState.verdades = shuffle([...DATA.VERDADES]);
    pillClass = 'cpill cpill-verd'; pillText = '💬 Verdad'; btnClass = 'abtn btn-verd';
  } else {
    text = vrState.retos[vrState.retoIdx % vrState.retos.length];
    vrState.retoIdx++;
    if (vrState.retoIdx >= vrState.retos.length) vrState.retos = shuffle([...DATA.RETOS]);
    pillClass = 'cpill cpill-prob'; pillText = '🔥 Reto'; btnClass = 'abtn btn-prob';
  }
  document.getElementById('vr-pill').className    = pillClass;
  document.getElementById('vr-pill').textContent  = pillText;
  document.getElementById('vr-card-text').textContent = text;
  document.getElementById('vr-next-btn').className    = btnClass;
  document.getElementById('vr-choice-screen').style.display = 'none';
  document.getElementById('vr-card-screen').style.display   = 'block';
}

function vrPass() {
  vrState.playerIdx = (vrState.playerIdx + 1) % globalPlayers.length;
  showVrPlayer();
}

function vrNext() {
  vrState.playerIdx = (vrState.playerIdx + 1) % globalPlayers.length;
  showVrPlayer();
}

// ═══════════════════════════════════════════════════════════════
//  SECCIÓN 13: YO SÍ / YO NO
// ═══════════════════════════════════════════════════════════════

const yosinoState = { deck: [], idx: 0 };

function initYosino() {
  yosinoState.deck = shuffle([...DATA.YOSINO_CARDS]);
  yosinoState.idx  = 0;
  showYosinoCard();
}

function showYosinoCard() {
  const d = yosinoState.deck, i = yosinoState.idx;
  document.getElementById('yosino-count').textContent    = `Pregunta ${i + 1} de ${d.length}`;
  document.getElementById('yosino-text').textContent     = d[i].text;
  document.getElementById('yosino-category').textContent = d[i].cat;
}

function nextYosino() {
  yosinoState.idx = (yosinoState.idx + 1) % yosinoState.deck.length;
  if (yosinoState.idx === 0) yosinoState.deck = shuffle([...DATA.YOSINO_CARDS]);
  showYosinoCard();
}

// ═══════════════════════════════════════════════════════════════
//  SECCIÓN 14: SERVICE WORKER REGISTRATION
// ═══════════════════════════════════════════════════════════════

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('✅ SW registrado:', reg.scope))
      .catch(err => console.warn('SW no disponible:', err));
  });
}

// ═══════════════════════════════════════════════════════════════
//  SECCIÓN 15: INICIALIZACIÓN
// ═══════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  renderHomeTags();     // Renderiza el panel de jugadores vacío
  updateNetworkUI();    // Inicializa el sistema Camaleón
  loadAllData();        // Carga todos los JSON ofuscados en paralelo
});
