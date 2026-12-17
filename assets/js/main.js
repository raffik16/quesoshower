// Queso Shower: mirror-ball light on the walls, the ball you can poke, and the release preview player.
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

// poke the ball and it swings (pushed away from where you touched it)
const sway = document.querySelector('.sway'), ball = sway && sway.querySelector('svg');
if (sway && !reduce) sway.addEventListener('pointerdown', e => {
  const r = sway.getBoundingClientRect(), push = e.clientX < r.left + r.width / 2 ? -1 : 1;
  sway.animate([0, 13, -8, 4.5, -2, 0].map(d => ({ rotate: d * push + 'deg', easing: 'ease-in-out' })), { duration: 1900, composite: 'add' });
});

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
