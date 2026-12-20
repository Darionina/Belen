/* =========================================================
   CONFIGURACIÓN PRINCIPAL
   ========================================================= */
const DEFAULT_START_ISO = '2026-07-20T00:00:00-05:00'; // 20 jul 2026, hora Perú
const STORAGE_DATE_KEY = 'aniv5m_start_date_v2';
const STORAGE_ROT_KEY = 'aniv5m_photo_rotations_v1';

// Rutas con extensión .jpeg (foto-1.jpeg sin espacio)
const GALLERY_DATA = [
  { src: 'img/foto-1.jpeg', caption: 'Mi corazón es tuyo', tag: 'Recuerdo 01', tilt: -2.2 },
  { src: 'img/foto-2.jpeg', caption: 'Tu mirada que me encanta', tag: 'Recuerdo 02', tilt: 1.8 },
  { src: 'img/foto-3.jpeg', caption: 'Belleza sin esfuerzo', tag: 'Recuerdo 03', tilt: -1.6 },
  { src: 'img/foto-4.jpeg', caption: 'Mi lugar favorito', tag: 'Recuerdo 04', tilt: 2.3 },
  { src: 'img/foto-5.jpeg', caption: 'Con la luz más bonita', tag: 'Recuerdo 05', tilt: -1.9 },
  { src: 'img/foto-6.jpeg', caption: 'Esa chispa desde chiquita', tag: 'Recuerdo 06', tilt: 1.5 },
  { src: 'img/foto-7.jpeg', caption: 'Tan tú, tan especial', tag: 'Recuerdo 07', tilt: -2.1 },
  { src: 'img/foto-8.jpeg', caption: 'Simplemente mi osita', tag: 'Recuerdo 08', tilt: 2.0 },
];

let photos = GALLERY_DATA.map((item) => ({ ...item }));
let rotations = loadRotations();
let currentLbIndex = 0;

/* =========================================================
   UTILIDADES
   ========================================================= */
function pad2(n) {
  return String(Math.max(0, n)).padStart(2, '0');
}

function createPlaceholderDataUri(text) {
  const safe = text.replace(/[<>&"]/g, '');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="500" height="500">
      <rect width="100%" height="100%" fill="#efe6d8"/>
      <rect x="20" y="20" width="460" height="460" fill="none" stroke="#c6a15b" stroke-width="2" stroke-dasharray="8 6"/>
      <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="#6b1d2f" font-family="Georgia, serif" font-size="30">${safe}</text>
      <text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" fill="#6c595c" font-family="sans-serif" font-size="16">Revisa el nombre en /img/</text>
    </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

function applyImageFallback(imgEl, label) {
  imgEl.onerror = () => {
    imgEl.onerror = null;
    imgEl.src = createPlaceholderDataUri(label);
  };
}

function loadRotations() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_ROT_KEY));
    if (Array.isArray(parsed) && parsed.length === GALLERY_DATA.length) return parsed;
  } catch {
    // ignorar error de almacenamiento
  }
  return new Array(GALLERY_DATA.length).fill(0);
}

function saveRotations() {
  try {
    localStorage.setItem(STORAGE_ROT_KEY, JSON.stringify(rotations));
  } catch {
    // ignorar si está bloqueado
  }
}

/* =========================================================
   NAVBAR + PROGRESO + SCROLL REVEAL
   ========================================================= */
const navbar = document.getElementById('navbar');
const scrollProgress = document.getElementById('scrollProgress');

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  navbar.classList.toggle('scrolled', y > 24);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = max > 0 ? (y / max) * 100 : 0;
  scrollProgress.style.width = `${pct}%`;
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

/* =========================================================
   CONTADOR EN TIEMPO REAL
   ========================================================= */
const cMonths = document.getElementById('cMonths');
const cDays = document.getElementById('cDays');
const cHours = document.getElementById('cHours');
const cMinutes = document.getElementById('cMinutes');
const cSeconds = document.getElementById('cSeconds');
const totalSummary = document.getElementById('totalSummary');
const nextMilestone = document.getElementById('nextMilestone');

function getStartDate() {
  const saved = localStorage.getItem(STORAGE_DATE_KEY);
  const d = new Date(saved || DEFAULT_START_ISO);
  return Number.isNaN(d.getTime()) ? new Date(DEFAULT_START_ISO) : d;
}

function addMonthsClamped(baseDate, monthsToAdd) {
  const result = new Date(baseDate.getTime());
  const day = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + monthsToAdd);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(day, lastDay));
  return result;
}

function updateCounter() {
  const start = getStartDate();
  const now = new Date();

  if (now < start) {
    cMonths.textContent = '00';
    cDays.textContent = '00';
    cHours.textContent = '00';
    cMinutes.textContent = '00';
    cSeconds.textContent = '00';
    totalSummary.textContent = 'Nuestra historia está por comenzar.';
    nextMilestone.textContent = '';
    return;
  }

  let months =
    (now.getFullYear() - start.getFullYear()) * 12 +
    (now.getMonth() - start.getMonth());

  let anchor = addMonthsClamped(start, months);
  if (anchor > now) {
    months -= 1;
    anchor = addMonthsClamped(start, months);
  }

  const remMs = now.getTime() - anchor.getTime();
  const days = Math.floor(remMs / 86400000);
  const hours = Math.floor((remMs % 86400000) / 3600000);
  const minutes = Math.floor((remMs % 3600000) / 60000);
  const seconds = Math.floor((remMs % 60000) / 1000);

  cMonths.textContent = pad2(months);
  cDays.textContent = pad2(days);
  cHours.textContent = pad2(hours);
  cMinutes.textContent = pad2(minutes);
  cSeconds.textContent = pad2(seconds);

  const totalMs = now.getTime() - start.getTime();
  const totalDays = Math.floor(totalMs / 86400000);
  const totalHours = Math.floor(totalMs / 3600000);
  totalSummary.textContent = `Total acumulado: ${totalDays.toLocaleString('es-PE')} días · ${totalHours.toLocaleString('es-PE')} horas juntos`;

  const nextMonthNum = months + 1;
  const nextDate = addMonthsClamped(start, nextMonthNum);
  const leftMs = Math.max(0, nextDate.getTime() - now.getTime());
  const lDays = Math.floor(leftMs / 86400000);
  const lHours = Math.floor((leftMs % 86400000) / 3600000);
  const lMins = Math.floor((leftMs % 3600000) / 60000);
  const lSecs = Math.floor((leftMs % 60000) / 1000);

  nextMilestone.textContent = `Faltan ${lDays}d ${pad2(lHours)}h ${pad2(lMins)}m ${pad2(lSecs)}s para cumplir ${nextMonthNum} ${nextMonthNum === 1 ? 'mes' : 'meses'}`;
}

updateCounter();
setInterval(updateCounter, 1000);

// Modal para ajustar fecha
const dateModal = document.getElementById('dateModal');
const startDateInput = document.getElementById('startDateInput');

function toDatetimeLocalValue(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

document.getElementById('btnEditDate').addEventListener('click', () => {
  startDateInput.value = toDatetimeLocalValue(getStartDate());
  dateModal.classList.add('is-open');
  dateModal.setAttribute('aria-hidden', 'false');
});

function closeDateModal() {
  dateModal.classList.remove('is-open');
  dateModal.setAttribute('aria-hidden', 'true');
}

document.getElementById('closeDateModal').addEventListener('click', closeDateModal);
document.getElementById('dateBackdrop').addEventListener('click', closeDateModal);

document.getElementById('saveDateBtn').addEventListener('click', () => {
  if (!startDateInput.value) return;
  localStorage.setItem(STORAGE_DATE_KEY, `${startDateInput.value}:00-05:00`);
  updateCounter();
  closeDateModal();
});

document.getElementById('resetDateBtn').addEventListener('click', () => {
  localStorage.removeItem(STORAGE_DATE_KEY);
  startDateInput.value = toDatetimeLocalValue(new Date(DEFAULT_START_ISO));
  updateCounter();
  closeDateModal();
});

/* =========================================================
   FOTOS DEL HERO Y FALLBACKS
   ========================================================= */
applyImageFallback(document.getElementById('heroPhoto1'), 'Foto 1');
applyImageFallback(document.getElementById('heroPhoto2'), 'Foto 2');
applyImageFallback(document.getElementById('vinylLabelImg'), 'B&W');

/* =========================================================
   GALERÍA POLAROID + ROTACIÓN + CARGA + LIGHTBOX
   ========================================================= */
const polaroidGrid = document.getElementById('polaroidGrid');
const fileInput = document.getElementById('fileInput');
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbCaption = document.getElementById('lbCaption');
const lbCounter = document.getElementById('lbCounter');

function renderGallery() {
  polaroidGrid.innerHTML = '';

  photos.forEach((photo, idx) => {
    const angle = rotations[idx] || 0;
    const card = document.createElement('figure');
    card.className = 'polaroid';
    card.style.setProperty('--tilt', `${photo.tilt}deg`);

    card.innerHTML = `
      <div class="polaroid-photo">
        <img src="${photo.src}" alt="${photo.caption}" style="transform: rotate(${angle}deg);" />
      </div>
      <figcaption class="polaroid-caption">${photo.caption}</figcaption>
      <div class="polaroid-footer">
        <span class="polaroid-tag">${photo.tag}</span>
        <div class="rotate-group">
          <button type="button" class="btn-rotate" data-action="rot-l" title="Girar izquierda">↺</button>
          <button type="button" class="btn-rotate" data-action="rot-r" title="Girar derecha">↻</button>
        </div>
      </div>
    `;

    applyImageFallback(card.querySelector('img'), `Foto ${idx + 1}`);

    card.querySelector('[data-action="rot-l"]').addEventListener('click', (e) => {
      e.stopPropagation();
      rotatePhoto(idx, -90);
    });

    card.querySelector('[data-action="rot-r"]').addEventListener('click', (e) => {
      e.stopPropagation();
      rotatePhoto(idx, 90);
    });

    card.addEventListener('click', () => openLightbox(idx));
    polaroidGrid.appendChild(card);
  });
}

function rotatePhoto(idx, delta) {
  rotations[idx] = ((rotations[idx] || 0) + delta + 360) % 360;
  saveRotations();
  renderGallery();
  if (lightbox.classList.contains('is-open') && currentLbIndex === idx) {
    updateLightboxView();
  }
}

document.getElementById('btnUploadPhotos').addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', (e) => {
  const files = Array.from(e.target.files || []).slice(0, photos.length);
  if (!files.length) return;

  files.forEach((file, i) => {
    const url = URL.createObjectURL(file);
    photos[i].src = url;
    if (i === 0) document.getElementById('heroPhoto1').src = url;
    if (i === 1) {
      document.getElementById('heroPhoto2').src = url;
      document.getElementById('vinylLabelImg').src = url;
    }
  });
  renderGallery();
});

document.getElementById('btnResetGallery').addEventListener('click', () => {
  rotations = new Array(GALLERY_DATA.length).fill(0);
  saveRotations();
  renderGallery();
});

function openLightbox(idx) {
  currentLbIndex = idx;
  updateLightboxView();
  lightbox.classList.add('is-open');
  lightbox.setAttribute('aria-hidden', 'false');
}

function updateLightboxView() {
  const item = photos[currentLbIndex];
  lbImg.src = item.src;
  lbImg.alt = item.caption;
  lbImg.style.transform = `rotate(${rotations[currentLbIndex] || 0}deg)`;
  lbCaption.textContent = item.caption;
  lbCounter.textContent = `${currentLbIndex + 1} / ${photos.length}`;
}

function closeLightbox() {
  lightbox.classList.remove('is-open');
  lightbox.setAttribute('aria-hidden', 'true');
}

function stepLightbox(dir) {
  currentLbIndex = (currentLbIndex + dir + photos.length) % photos.length;
  updateLightboxView();
}

document.getElementById('lbClose').addEventListener('click', closeLightbox);
document.getElementById('lbBackdrop').addEventListener('click', closeLightbox);
document.getElementById('lbPrev').addEventListener('click', () => stepLightbox(-1));
document.getElementById('lbNext').addEventListener('click', () => stepLightbox(1));
document.getElementById('lbRotateLeft').addEventListener('click', () => rotatePhoto(currentLbIndex, -90));
document.getElementById('lbRotateRight').addEventListener('click', () => rotatePhoto(currentLbIndex, 90));

document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('is-open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') stepLightbox(-1);
  if (e.key === 'ArrowRight') stepLightbox(1);
});

renderGallery();

/* =========================================================
   SOBRE SELLADO + CARTA LARGA DESPLEGABLE
   ========================================================= */
const envelope = document.getElementById('envelope');
const btnOpenEnvelope = document.getElementById('btnOpenEnvelope');
const fullLetterWrap = document.getElementById('fullLetterWrap');
const envelopeHint = document.getElementById('envelopeHint');
let letterTimer = null;

function openLetter() {
  if (envelope.classList.contains('is-open')) return;
  clearTimeout(letterTimer);
  envelope.classList.add('is-open');
  envelopeHint.textContent = 'Aquí tienes todo lo que llevo en el pecho para ti.';

  letterTimer = setTimeout(() => {
    fullLetterWrap.classList.add('is-open');
    fullLetterWrap.setAttribute('aria-hidden', 'false');
    fullLetterWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 420);
}

function closeLetter() {
  clearTimeout(letterTimer);
  fullLetterWrap.classList.remove('is-open');
  fullLetterWrap.setAttribute('aria-hidden', 'true');
  envelopeHint.textContent = 'Haz clic en el sello dorado para romper el lacre y leerla completa.';

  letterTimer = setTimeout(() => {
    envelope.classList.remove('is-open');
    envelope.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 150);
}

btnOpenEnvelope.addEventListener('click', (e) => {
  e.stopPropagation();
  openLetter();
});

envelope.addEventListener('click', () => {
  if (!envelope.classList.contains('is-open')) openLetter();
});

envelope.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && !envelope.classList.contains('is-open')) {
    e.preventDefault();
    openLetter();
  }
});

document.getElementById('btnCloseLetterTop').addEventListener('click', closeLetter);
document.getElementById('btnCloseLetterBottom').addEventListener('click', closeLetter);

/* =========================================================
   FLIP CARDS
   ========================================================= */
document.querySelectorAll('.flip-card').forEach((card) => {
  card.addEventListener('click', () => card.classList.toggle('is-flipped'));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      card.classList.toggle('is-flipped');
    }
  });
});

/* =========================================================
   VINILO DECORATIVO (Spotify maneja su propio play/pause)
   ========================================================= */
const vinylDisc = document.getElementById('vinylDisc');
const tonearm = document.getElementById('tonearm');
const btnToggleSpin = document.getElementById('btnToggleSpin');
let spinning = false;

btnToggleSpin.addEventListener('click', () => {
  spinning = !spinning;
  vinylDisc.classList.toggle('is-spinning', spinning);
  tonearm.classList.toggle('is-on', spinning);
  btnToggleSpin.textContent = spinning ? 'Detener vinilo' : 'Girar vinilo';
});

/* =========================================================
   LLUVIA DE CORAZONES (CANVAS)
   ========================================================= */
const canvas = document.getElementById('heartsCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let rafId = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function drawHeart(x, y, size, color, alpha, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.3);
  ctx.bezierCurveTo(size * 0.5, -size * 0.35, size * 1.15, size * 0.35, 0, size);
  ctx.bezierCurveTo(-size * 1.15, size * 0.35, -size * 0.5, -size * 0.35, 0, size * 0.3);
  ctx.fill();
  ctx.restore();
}

function animateHearts() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter((p) => p.alpha > 0.02 && p.y < canvas.height + 40);

  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vrot;
    p.alpha -= p.decay;
    drawHeart(p.x, p.y, p.size, p.color, Math.max(0, p.alpha), p.rot);
  });

  if (particles.length > 0) {
    rafId = requestAnimationFrame(animateHearts);
  } else {
    rafId = null;
  }
}

document.getElementById('btnCelebrate').addEventListener('click', () => {
  const palette = ['#6b1d2f', '#c6a15b', '#d8a3a8', '#8f2d42'];
  for (let i = 0; i < 65; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: canvas.height * (0.65 + Math.random() * 0.35),
      vx: (Math.random() - 0.5) * 3.2,
      vy: -(2.5 + Math.random() * 4.5),
      size: 10 + Math.random() * 14,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 0.95,
      decay: 0.0045 + Math.random() * 0.004,
      rot: (Math.random() - 0.5) * 0.8,
      vrot: (Math.random() - 0.5) * 0.04,
    });
  }
  if (!rafId) animateHearts();
});
