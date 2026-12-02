'use strict';
/* ===== 24 días de magia para Nina ===== */
const $ = s => document.querySelector(s);
const KEY = 'nina24';
let st = { open: [], test: false, wish: '' };
try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

/* ---------- Nieve (canvas) ---------- */
const cv = $('#snow'), cx = cv.getContext('2d');
let flakes = [];
function sizeSnow() { cv.width = innerWidth; cv.height = innerHeight; }
sizeSnow(); addEventListener('resize', sizeSnow);
for (let i = 0; i < 90; i++) flakes.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 1 + Math.random() * 3, v: .4 + Math.random() * 1.1, d: Math.random() * 6 });
(function snow() {
  cx.clearRect(0, 0, cv.width, cv.height); cx.fillStyle = 'rgba(255,255,255,.85)';
  flakes.forEach(f => {
    f.y += f.v; f.d += .01; f.x += Math.sin(f.d) * .5;
    if (f.y > cv.height) { f.y = -5; f.x = Math.random() * cv.width; }
    cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 7); cx.fill();
  });
  requestAnimationFrame(snow);
})();

/* ---------- Audio (Web Audio, melodía original) ---------- */
let ac, master, musicOn = false, timer, stepN = 0;
const MEL = [659, 784, 880, 784, 659, 587, 523, 587, 659, 784, 988, 880, 784, 659, 587, 0];
const BASS = [131, 131, 196, 196, 175, 175, 196, 196];
function bell(f, t, dur = 1.6, g = .25) {
  [1, 2.01].forEach((m, i) => {
    const o = ac.createOscillator(), a = ac.createGain();
    o.type = 'sine'; o.frequency.value = f * m;
    a.gain.setValueAtTime(g / (i + 1), t); a.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(a); a.connect(master); o.start(t); o.stop(t + dur);
  });
}
function startAudio() {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = +$('#vol').value; master.connect(ac.destination); }
  if (ac.state === 'suspended') ac.resume();
}
function setMusic(on) {
  musicOn = on; $('#mbtn').className = on ? 'on' : 'off';
  clearInterval(timer);
  if (on) timer = setInterval(() => {
    const f = MEL[stepN % MEL.length]; if (f) bell(f, ac.currentTime);
    if (stepN % 2 === 0) bell(BASS[(stepN / 2) % BASS.length], ac.currentTime, 2, .18);
    stepN++;
  }, 480);
}
function sfx(big) { // sonido corto al abrir; especial para el día 24
  if (!ac || !musicOn) return;
  const n = big ? [523, 659, 784, 1047, 1319, 1568] : [988, 1319, 1568];
  n.forEach((f, i) => bell(f, ac.currentTime + i * (big ? .22 : .09), big ? 2.5 : 1));
}
$('#vol').oninput = e => { if (master) master.gain.value = +e.target.value; };
$('#mbtn').onclick = () => { startAudio(); setMusic(!musicOn); };

/* ---------- Utilidades ---------- */
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2800); }
function burst(x, y, n = 8, set = ['💖', '💗', '✨', '🌷']) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span'); s.className = 'fly'; s.textContent = set[i % set.length];
    s.style.left = x + (Math.random() - .5) * 120 + 'px'; s.style.top = y + 'px'; s.style.fontSize = 14 + Math.random() * 18 + 'px';
    document.body.appendChild(s); setTimeout(() => s.remove(), 1900);
  }
}
const el = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };

/* ---------- Contenido de los 24 días ---------- */
const DAYS = [
 { t: 'Una bienvenida especial', fx: 'plain', x: 'Mi Nina:\n\nBienvenida a tu Navidad mágica. Durante 24 días vas a encontrar pequeñas sorpresas hechas con mucho cariño, una por una, solo para ti.\n\nNo hay prisa. Abre cada una cuando llegue su día y deja que te cuenten lo que siento.\n\nCon amor, tu mamorcito 🎄' },
 { t: 'Tu belleza', fx: 'plain', x: 'Eres hermosa, Nina. Me encanta lo que veo cuando te miro, pero lo que de verdad me detiene es cómo eres: tu manera de cuidar, de reír y de hacer que todo se sienta más suave a tu lado.\n\nTu belleza se ve por fuera, pero se queda por dentro.' },
 { t: 'Tu esfuerzo', fx: 'plain', x: 'Quiero que sepas que veo todo lo que te esfuerzas. Eres trabajadora, inteligente y perseverante, incluso cuando estás cansada.\n\nNo lo hago ver mucho, pero me llena de orgullo ser testigo de todo lo que construyes.' },
 { t: 'Un tulipán para ti', fx: 'tulip', x: 'Los tulipanes rosados me recuerdan a ti: delicados, valientes y capaces de florecer incluso en pleno invierno.\n\nEste es solo para ti, mi Nina. 🌷' },
 { t: 'Una jirafita mensajera', fx: 'giraffe', x: 'Soy la jirafita de Navidad y vengo corriendo desde muy alto, porque tu mamorcito me pidió que te entregara esto:\n\n«Eres mi lugar favorito. Contigo todo se ve mejor, hasta desde las alturas.» 🦒💌' },
 { t: 'Tu sonrisa', fx: 'plain', x: 'Tu sonrisa es mi cosa favorita en el mundo. Aparece y el día se acomoda solo.\n\nSi algún día no sabes por qué te quiero tanto, empieza por ahí.' },
 { t: 'Una pequeña poesía', fx: 'plain', x: 'Si el universo tuviera un secreto,\nlo guardaría en tus ojos,\ny cada estrella que se apaga\nse enciende de nuevo en tu nombre.\n\nNina, mi constelación. ✨' },
 { t: 'Eres única', fx: 'plain', x: 'No existe otra persona como tú. Nadie tiene tu mezcla de ternura, fuerza y humor, ni esa forma tuya de hacerme sentir en casa.\n\nCuando dicen «una en un millón», pienso en ti.' },
 { t: 'Un deseo navideño', fx: 'wish', x: 'Tu deseo ya viajó entre las estrellas. Ojalá se cumpla, y si depende de mí, haré todo lo posible por ayudarlo. 🌠' },
 { t: 'Una pequeña referencia', fx: 'plain', x: 'Orihime siempre creyó en Ichigo, incluso cuando todo parecía oscuro, y él siempre volvió a ella.\n\nYo me siento un poco así contigo: tú eres mi luz cuando las cosas pesan, y siempre voy a querer volver a ti. Nuestra historia es la mía favorita. 🧡' },
 { t: 'Una constelación', fx: 'constel', x: 'Las estrellas formaron un corazón.\n\nEse corazón es el mío, y desde hace tiempo está en tus manos. 💗' },
 { t: 'La mitad de la Navidad', fx: 'plain', x: 'Llegamos a la mitad. Gracias por estar en mi vida, por tu paciencia conmigo, por tus abrazos y por cada momento compartido.\n\nTe tengo muy presente, siempre. Y todavía faltan más sorpresas. 💝' },
 { t: 'Un regalo misterioso', fx: 'box', x: 'Sorpresa inesperada: hoy tienes derecho a un abrazo largo, de esos que no tienen prisa.\n\nCanjéalo cuando quieras. Tengo muchos guardados. 🎁' },
 { t: 'Tu lado más bonito', fx: 'plain', x: 'Tu ternura, tu manera de preocuparte por los demás, tu humor y esa terquedad bonita que te hace ser tú.\n\nMe encanta tu forma de ser, Nina, tal cual eres.' },
 { t: 'Una pequeña promesa', fx: 'plain', x: 'Prometo escucharte, apoyarte en tus metas, cuidar lo nuestro y seguir buscando formas de hacerte sonreír.\n\nPrometo ser tu compañero en lo bonito y en lo difícil.\n\nTu mamorcito 💍' },
 { t: 'Dragon Ball', fx: 'ball', x: 'Mi deseo para ti, Nina:\n\nque tengas salud, que todos tus sueños se cumplan y que siempre tengas a alguien que te quiera tanto como yo.\n\nNo necesito siete esferas: con tenerte me basta. 🐉' },
 { t: 'Un jardín para ti', fx: 'garden', x: 'Plantaste tu jardín de tulipanes rosados.\n\nAsí también haces florecer mis días: con solo estar. 🌷🌷🌷' },
 { t: 'Mis razones', fx: 'plain', x: '1. Tu sonrisa.\n2. Tu corazón enorme.\n3. Tu esfuerzo y tu constancia.\n4. La forma en que me haces sentir en casa.\n5. Porque contigo me siento mejor persona.\n\nSon cinco, pero tengo muchas más. 💗' },
 { t: 'Una canción para ti', fx: 'song', x: 'Esta melodía es solo para ti, escrita con notas suaves y campanitas.\n\nSi mi cariño fuera música, sonaría exactamente así. 🎶' },
 { t: 'Tu futuro', fx: 'plain', x: 'Todo lo que te propongas lo vas a lograr, Nina. Tienes talento, fuerza y un corazón que no se rinde.\n\nCuando dudes, recuerda que yo creo en ti, y siempre voy a estar cerca.' },
 { t: 'Una lluvia de corazones', fx: 'rain', x: 'Lluvia de corazones para ti.\n\nY si pudiera, llovería así todos los días. 💞' },
 { t: 'Una carta secreta', fx: 'env', x: 'Nina, esta carta es secreta porque dice cosas que a veces me cuesta decir en voz alta.\n\nGracias por existir en mi vida. Hay días en que el mundo pesa, y llegas tú con tu risa o un mensaje y todo se vuelve ligero.\n\nMe gusta quien soy contigo. Me gusta soñar contigo. Y cada día que pasa estoy más seguro de que eres lo mejor que me ha pasado.\n\nSigue siendo tú, que así eres perfecta para mí.\n\nTu mamorcito 💌' },
 { t: 'Casi Navidad', fx: 'plain', x: 'Shhh... ya casi llega.\n\nMañana te espera la sorpresa final. Prepárate, Nina: la escribí con todo mi corazón. 🎄✨' },
 { t: 'EL GRAN REGALO FINAL', fx: 'finale', x: '' }
];
const LETTER = `Mi Nina:

Si tuviera que describirte con una sola palabra, no sabría cuál elegir, porque eres demasiadas cosas bonitas a la vez.

Eres hermosa. Por fuera, claro, pero sobre todo por dentro: en tu ternura, en tu forma de cuidar a quienes quieres, en tu risa y en esa manera tuya de hacer que todo se sienta más cálido.

Eres trabajadora y perseverante. He visto cuánto te esfuerzas, incluso cuando estás cansada, y admiro cada paso que das. Estoy muy orgulloso de ti, de lo que has logrado y de lo que todavía vas a lograr.

Eres especial en mi vida. Contigo aprendí que el amor está en los detalles: en un mensaje, en un abrazo, en estar. Gracias por tu paciencia, por tu cariño y por tenerme tan cerca.

Estoy agradecido de tenerte. Y deseo, con todo mi corazón, seguir compartiendo momentos contigo: los grandes, los pequeños y los que todavía no imaginamos.

Feliz Navidad, mi Nina. Si pudiera pedir un regalo, no pediría estrellas, ni riquezas, ni milagros. Pediría seguir teniendo la oportunidad de hacerte sonreír.

Con muchísimo amor, tu mamorcito. ❤️`;
const COMPLI = ['Eres preciosa', 'Qué sonrisa', 'Mi lugar favorito', 'Eres brillante', 'Me haces feliz', 'Eres única', 'Mi niña bonita', 'Te admiro', 'Eres mi razón'];

/* ---------- Efectos interactivos ---------- */
const FX = {
  plain: (box, done) => done(),
  tulip(box, done) { const t = el('<div class="tulip">🌷</div>'); box.append(t); setTimeout(() => { t.classList.add('bloom'); setTimeout(done, 1500); }, 400); },
  giraffe(box, done) { box.append(el('<div class="giraffe">🦒</div>')); done(); },
  wish(box, done) {
    box.innerHTML = '<p>Cierra los ojos y pide un deseo ✨</p><input type="text" id="w" placeholder="Escribe tu deseo..."><button class="btn">Lanzar deseo</button>';
    box.querySelector('button').onclick = () => { st.wish = box.querySelector('input').value; save(); box.append(el('<span class="wishstar">🌠</span>')); setTimeout(done, 1300); };
  },
  constel(box, done) {
    const c = el('<div class="constel"></div>'); let n = 0; box.append(c, el('<span class="hint">Toca las estrellas</span>'));
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 2 * Math.PI, X = 16 * Math.sin(a) ** 3, Y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
      const s = el('<button class="star">⭐</button>'); s.style.left = 50 + X * 2.6 + '%'; s.style.top = 45 - Y * 2.6 + '%';
      s.onclick = () => { if (!s.classList.contains('lit')) { s.classList.add('lit'); sfx(); if (++n === 12) { c.innerHTML += '<div style="font-size:5rem;padding-top:60px">💗</div>'; setTimeout(done, 700); } } };
      c.append(s);
    }
  },
  box(box, done) { const b = el('<div class="box">🎁</div>'); box.append(b, el('<span class="hint">Tócala</span>')); b.onclick = () => { b.textContent = '💝'; b.classList.add('open'); done(); }; },
  ball(box, done) { const b = el('<div class="ball">★★★★</div>'); box.append(b, el('<span class="hint">Toca la esfera</span>')); b.onclick = () => { b.classList.add('glow'); setTimeout(done, 900); }; },
  garden(box, done) {
    const g = el('<div class="garden"></div>'); let n = 0; box.append(g, el('<span class="hint">Toca para plantar 5 tulipanes</span>'));
    g.onclick = e => { const r = g.getBoundingClientRect(), s = el('<span>🌷</span>'); s.style.left = e.clientX - r.left - 14 + 'px'; s.style.top = e.clientY - r.top - 20 + 'px'; g.append(s); sfx(); if (++n === 5) done(); };
  },
  song(box, done) {
    const b = el('<button class="btn">▶ Escuchar</button>'); box.append(b); done();
    b.onclick = () => { startAudio(); [523, 659, 784, 659, 523, 587, 659, 784, 988, 784].forEach((f, i) => bell(f, ac.currentTime + i * .4, 1.8, .3)); b.textContent = '♪ Sonando...'; };
  },
  rain(box, done) {
    const b = el('<button class="btn">Hacer llover 💞</button>'); box.append(b);
    b.onclick = () => { for (let i = 0; i < 14; i++) setTimeout(() => { const h = el('<span class="hrt">💗 ' + COMPLI[i % COMPLI.length] + '</span>'); h.style.left = 5 + Math.random() * 60 + '%'; h.style.top = 20 + Math.random() * 60 + '%'; box.append(h); sfx(); }, i * 250); setTimeout(done, 3500); };
  },
  env(box, done) { const e = el('<div class="env">✉️</div>'); box.append(e, el('<span class="hint">Abre el sobre</span>')); e.onclick = () => { e.textContent = '💌'; e.classList.add('open'); done(); }; }
};

/* ---------- Calendario ---------- */
function today() { const d = new Date(); return d.getMonth() === 11 ? d.getDate() : d.getMonth() < 11 ? 0 : 31; }
const unlocked = n => st.test || n <= today();
function render() {
  const g = $('#grid'); g.innerHTML = '';
  DAYS.forEach((d, i) => {
    const n = i + 1, b = el('<button class="day">' + n + '</button>');
    b.classList.add(st.open.includes(n) ? 'opened' : unlocked(n) ? 'ready' : 'locked');
    if (!unlocked(n)) b.setAttribute('aria-disabled', 'true');
    b.onclick = e => {
      if (!unlocked(n)) { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); toast('Aún no 💗 se abre el ' + n + ' de diciembre'); return; }
      openDay(n, e);
    };
    g.append(b);
  });
  $('#bar').style.width = st.open.length / 24 * 100 + '%';
  $('#count').textContent = st.open.length + ' de 24 sorpresas descubiertas';
}
function openDay(n, e) {
  startAudio(); sfx(n === 24); burst(e.clientX, e.clientY);
  const d = DAYS[n - 1];
  if (d.fx === 'finale') return finale(n);
  const mc = $('#mc'); mc.innerHTML = '<h3>Día ' + n + ' · ' + d.t + '</h3><div class="fx"></div>';
  const fx = mc.querySelector('.fx');
  FX[d.fx](fx, () => {
    if (mc.querySelector('.txt')) return;
    const t = el('<p class="txt"></p>'); t.textContent = d.x; mc.append(t); burst(innerWidth / 2, innerHeight / 2, 10);
    mark(n);
  });
  $('#modal').classList.remove('hidden');
}
function mark(n) {
  if (!st.open.includes(n)) { st.open.push(n); save(); }
  render();
  if (st.open.length === 24) setTimeout(() => { toast('¡Descubriste los 24 días! Te amo, Nina 💖'); burst(innerWidth / 2, innerHeight, 30); }, 600);
}
$('#close').onclick = () => $('#modal').classList.add('hidden');
$('#modal').onclick = e => { if (e.target.id === 'modal') $('#modal').classList.add('hidden'); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#modal').classList.add('hidden'); });

/* ---------- Día 24: final cinematográfico ---------- */
function finale(n) {
  const f = $('#finale'); f.innerHTML = ''; f.classList.remove('hidden');
  for (let i = 0; i < 70; i++) { const s = el('<i class="fstar"></i>'); s.style.left = Math.random() * 100 + '%'; s.style.top = Math.random() * 70 + '%'; s.style.animationDelay = Math.random() * 2 + 's'; f.append(s); }
  const msg = el('<div class="fmsg">Algo mágico está llegando...</div>'), tree = el('<div class="ftree">🎄</div>'), gift = el('<div class="fgift">🦒🎁</div>');
  f.append(msg, tree, gift);
  setTimeout(() => f.classList.add('dark'), 50);
  setTimeout(() => { msg.style.opacity = 1; }, 2500);
  setTimeout(() => { tree.classList.add('lit'); sfx(true); }, 5000);
  setTimeout(() => { gift.classList.add('in'); msg.textContent = 'Toca tu regalo, Nina'; }, 6500);
  gift.onclick = () => {
    sfx(true); burst(innerWidth / 2, innerHeight / 2, 24);
    f.innerHTML = '<div class="card" style="max-height:92vh"><button id="fc" style="position:absolute;top:10px;right:12px;border:0;background:none;font-size:1.3rem;color:#c8283c;cursor:pointer">✕</button><h3>Para ti, mi Nina 🎁</h3><p class="txt" style="text-align:left"></p></div>';
    f.querySelector('.txt').textContent = LETTER; f.style.justifyContent = 'center';
    f.querySelector('#fc').onclick = () => { f.classList.add('hidden'); f.classList.remove('dark'); f.style.justifyContent = ''; mark(n); };
    mark(n);
  };
}

/* ---------- Entrada, pruebas y reinicio ---------- */
$('#enter').onclick = () => {
  startAudio(); setMusic(true); sfx();
  $('#intro').style.transition = 'opacity 1.2s'; $('#intro').style.opacity = 0;
  setTimeout(() => { $('#intro').classList.add('hidden'); $('#cal').classList.remove('hidden'); $('#music').classList.remove('hidden'); render(); toast('Bienvenida, Nina 💖'); }, 1200);
};
$('#testmode').checked = st.test;
$('#testmode').onchange = e => { st.test = e.target.checked; save(); render(); };
$('#reset').onclick = () => { if (confirm('¿Reiniciar el progreso de las sorpresas?')) { st.open = []; save(); render(); } };
