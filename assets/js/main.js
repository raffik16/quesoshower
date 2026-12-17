// Queso Shower: mirror-ball light on the walls, the ball on its string, and the release preview player.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const root = document.documentElement;
let speed = 0.012; // how fast the lights drift; faster while the music plays
let lvl = 0;       // how hard the kick is hitting right now, 0–1

// mirror-ball light on the walls
const cols = ['#ffffff', '#ffffff', '#ffffff', '#cdc8ea', '#cdc8ea', '#ffe27a', '#ff5fa2'];
const flecks = Array.from({ length: 46 }, (_, i) => {
  const el = document.createElement('div'), s = 3 + Math.random() ** 2 * 9, c = cols[i % cols.length];
  el.className = 'f';
  Object.assign(el.style, { width: s + 'px', height: s + 'px', background: c, boxShadow: `0 0 ${s * 1.8}px ${c}` });
  $('flecks').appendChild(el);
  return { el, x: Math.random(), y: Math.random(), o: 0.25 + Math.random() * 0.55, d: 0.5 + Math.random(), r: Math.random() * 40 - 20 };
});
let last = performance.now(), drift = 0;
function lights(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; drift += dt * speed;
  const w = innerWidth + 40, h = innerHeight;
  for (const f of flecks) {
    const x = ((f.x + drift * f.d) % 1) * w - 20;
    f.el.style.transform = `translate(${x}px,${f.y * h}px) rotate(${f.r + drift * 60}deg)`;
    f.el.style.opacity = Math.min(1, f.o * (1 + lvl * 1.4)); // the lights flash on the kick
  }
  if (!reduce) requestAnimationFrame(lights);
}
requestAnimationFrame(lights);

// shows that have ended since the last deploy drop off the page
document.querySelectorAll('[data-ends]').forEach(el => { if (Date.parse(el.dataset.ends) < Date.now()) el.remove(); });
const shows = document.querySelector('.shows');
if (shows && !shows.querySelector('[data-ends]')) shows.remove();

// the ball on its string: pull it (by the string or the ball) and let go, and it springs back;
// tap it and it swings away from where you touched it. Simple spring physics, only running while it moves.
const sway = document.querySelector('.sway'), ball = sway && sway.querySelector('svg');
if (sway) {
  const cord = sway.querySelector('.string'), top = sway.closest('.top');
  // the swing is a slow pendulum, the stretch a quick bounce; with reduced motion both settle without overshooting
  const K = reduce ? { a: 60, ca: 15.5, p: 400, cp: 40 } : { a: 38, ca: 2.1, p: 520, cp: 11 };
  let a = 0, w = 0, pull = 0, v = 0; // swing angle (deg) and its speed; how far the string is stretched (px) and its speed
  let drag = null, loop = 0, last = 0, cordH = cord.offsetHeight;

  const render = () => {
    sway.style.rotate = a.toFixed(2) + 'deg';
    cord.style.scale = '1 ' + ((cordH + pull) / cordH).toFixed(4);
    ball.style.translate = '0 ' + pull.toFixed(1) + 'px';
  };
  const step = t => {
    const dt = Math.min(0.032, (t - last) / 1000) || 0.016; last = t;
    if (!drag) {
      w += (-K.a * a - K.ca * w) * dt; a += w * dt;
      v += (-K.p * pull - K.cp * v) * dt; pull += v * dt;
    }
    render();
    if (drag || Math.abs(a) > 0.05 || Math.abs(w) > 0.5 || Math.abs(pull) > 0.2 || Math.abs(v) > 2) loop = requestAnimationFrame(step);
    else { a = w = pull = v = 0; render(); loop = 0; }
  };
  const run = () => { if (!loop) { last = performance.now(); loop = requestAnimationFrame(step); } };
  // where the pointer is, seen from the top of the string: angle from straight down (deg) and distance (px)
  const polar = e => {
    const r = top.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - r.top;
    return [Math.atan2(dx, dy) * 180 / Math.PI, Math.hypot(dx, dy)];
  };

  sway.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    const [phi, r] = polar(e);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, phi, r, a0: a, p0: pull, moved: false, trail: [[e.timeStamp, a]] };
    cordH = cord.offsetHeight; w = v = 0;
    sway.setPointerCapture(e.pointerId); sway.classList.add('dragging'); run();
  });
  // moves and releases are watched on the whole window, so the drag keeps working (and ends) wherever the pointer goes
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (e.pointerType === 'mouse' && e.buttons === 0) return release(e); // the button came up outside the window
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    drag.moved = true;
    const [phi, r] = polar(e), d = r - drag.r + drag.p0;
    a = Math.max(-75, Math.min(75, drag.a0 - (phi - drag.phi)));
    pull = d > 0 ? 150 * Math.tanh(d / 240) : Math.max(-24, d * 0.4); // stretchy, with a limit
    drag.trail.push([e.timeStamp, a]);
    while (drag.trail.length > 2 && e.timeStamp - drag.trail[0][0] > 80) drag.trail.shift();
  });
  // every way a drag can end counts as letting go
  function release(e) {
    if (!drag || (e && e.pointerId !== undefined && e.pointerId !== drag.id)) return;
    if (drag.moved) {
      // keep the swing speed it had, so a flick throws it
      const [t0, a0] = drag.trail[0], [t1, a1] = drag.trail[drag.trail.length - 1];
      w = t1 > t0 ? Math.max(-480, Math.min(480, (a1 - a0) / ((t1 - t0) / 1000))) : 0;
    } else if (!reduce && e && e.type === 'pointerup') {
      const r = sway.getBoundingClientRect();
      w += (e.clientX < r.left + r.width / 2 ? -1 : 1) * 95; // a tap
    }
    const id = drag.id; drag = null; sway.classList.remove('dragging');
    if (sway.hasPointerCapture(id)) sway.releasePointerCapture(id);
    run();
  }
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  sway.addEventListener('lostpointercapture', release);
  addEventListener('blur', () => release());
  document.addEventListener('visibilitychange', () => document.hidden && release());
}

// the 30-second preview: every hook on the release. While it plays, the sky follows the tracklist.
// Segments and the audio file come from the release's front matter (see layouts/_partials/player.html).
const player = $('player');
if (player) {
  const SEG = JSON.parse($('segments').textContent);
  const play = $('play'), nowT = $('nowT'), nowS = $('nowS'), tracks = $('tracks'), rays = document.querySelector('#rays i');
  const idleT = nowT.textContent, idleS = nowS.textContent, idleLabel = play.getAttribute('aria-label');
  const audio = new Audio(), bars = [...$('bar').children], rows = tracks ? [...tracks.children] : [];
  let ctx, analyser, freq, raf, shown = -1;

  const swap = el => reduce || el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
  function show(i) {
    const s = SEG[i];
    nowT.textContent = s.when; nowS.textContent = s.title + ' · ' + s.style; swap(nowT); swap(nowS);
    $('sky').style.backgroundColor = s.sky;
    rows.forEach((r, j) => r.classList.toggle('on', j === i));
  }
  const band = (a, b) => { let s = 0; for (let k = a; k <= b; k++) s += freq[k]; return s / ((b - a + 1) * 255); };
  // mastered dance music is loud all the time, so measure each band against its own running average:
  // positive on a hit, negative when it's quieter than usual.
  const avg = [0.5, 0.5, 0.5], clamp = v => Math.max(0, Math.min(1, v));
  const swing = (k, v) => (v - (avg[k] += (v - avg[k]) * 0.04)) * 5;
  function tick() {
    const t = audio.currentTime, n = SEG.findIndex(s => t < s.end), i = n < 0 ? SEG.length - 1 : n;
    if (i !== shown) { shown = i; show(i); }
    bars.forEach((b, j) => b.style.setProperty('--p', (j < i ? 100 : j > i ? 0 : 100 * (t - SEG[j].start) / (SEG[j].end - SEG[j].start)) + '%'));
    if (analyser && !reduce) {
      analyser.getByteFrequencyData(freq);
      const lo = band(1, 3), kick = swing(0, lo);
      lvl = Math.max(clamp(kick), lvl * 0.88);
      ball.style.transform = `scale(${1 + 0.07 * lo ** 2})`; // the ball feels the kick
      play.style.setProperty('--lvl', lvl.toFixed(3));
      if (rays) rays.style.setProperty('--lvl', lvl.toFixed(3));
      if (tracks) [0.35 + kick, 0.5 + swing(1, band(8, 16)), 0.4 + swing(2, band(24, 48))]
        .forEach((v, k) => tracks.style.setProperty('--e' + (k + 1), (0.15 + 0.85 * clamp(v)).toFixed(3)));
    }
    raf = requestAnimationFrame(tick);
  }
  function setPlaying(on) {
    player.classList.toggle('playing', on); root.classList.toggle('is-playing', on);
    speed = on ? 0.05 : 0.012;
    play.setAttribute('aria-label', on ? 'Pause' : idleLabel);
    if (!on) { cancelAnimationFrame(raf); lvl = 0; }
  }
  function reset() {
    setPlaying(false); shown = -1;
    $('sky').style.backgroundColor = ''; nowT.textContent = idleT; nowS.textContent = idleS;
    rows.forEach(r => r.classList.remove('on')); ball.style.transform = '';
  }
  async function start(at) {
    player.classList.add('played');
    if (!audio.src) audio.src = play.dataset.src;
    if (at != null) audio.currentTime = at;
    try {
      if (!ctx && window.AudioContext) {
        ctx = new AudioContext(); const src = ctx.createMediaElementSource(audio); analyser = ctx.createAnalyser();
        analyser.fftSize = 256; freq = new Uint8Array(analyser.frequencyBinCount); src.connect(analyser).connect(ctx.destination);
      }
      if (ctx && ctx.state === 'suspended') await ctx.resume();
    } catch (e) { analyser = null; }
    await audio.play();
  }
  play.addEventListener('click', () => audio.paused ? start() : audio.pause());
  // tap a track to hear its hook
  if (tracks) tracks.addEventListener('click', e => {
    const row = e.target.closest('[data-seek]');
    if (row) start(SEG[+row.dataset.seek].start + 0.01);
  });
  audio.addEventListener('play', () => { setPlaying(true); tick(); });
  audio.addEventListener('pause', () => setPlaying(false));
  audio.addEventListener('ended', () => { reset(); audio.currentTime = 0; });
}
