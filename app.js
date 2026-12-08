(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const palco = $('.palco'), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const limite = (v, a, b) => Math.min(b, Math.max(a, v));

/* nome de ponta a ponta */
const linha = $('h1 .linha'), abre = {v: 0};
function ajustar() {
  const W = palco.clientWidth, H = palco.clientHeight, emPe = getComputedStyle(linha).flexDirection === 'column';
  palco.style.setProperty('--fs', '100px');
  const w = linha.offsetWidth;
  let fs = 100 * W * (emPe ? .86 : .945) / w;
  if (emPe) fs = Math.min(fs, H * .165);
  palco.style.setProperty('--fs', fs + 'px');
  palco.style.setProperty('--sy', emPe ? 1 : limite(H * .39 / (fs * 1.0), .9, 1.45));
  palco.style.setProperty('--nt', (emPe ? Math.max(H * .085, 72) : H * .085) + 'px');
}

/* túnel: molduras de luz que somem no fundo. "viagem" avança com o tempo e com a rolagem */
const cv = $('#tunel'), cx = cv.getContext('2d');
let W, H, viagem = 0, prog = 0, mx = 0, my = 0, ax = 0, ay = 0;
const N = 15, pontos = Array.from({length: 90}, () => [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random()]);
function medir() {
  const d = Math.min(devicePixelRatio || 1, 1.5); W = palco.clientWidth; H = palco.clientHeight;
  cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); if (document.fonts.check('100px Anton')) ajustar();
}
function desenhar() {
  cx.clearRect(0, 0, W, H);
  const vx = W * .5 + mx * 60, vy = H * .5 + my * 40;
  const g = cx.createRadialGradient(vx, vy, 0, vx, vy, Math.max(W, H) * .42);
  g.addColorStop(0, 'rgba(200,240,49,.6)'); g.addColorStop(.25, 'rgba(120,165,20,.26)'); g.addColorStop(1, 'rgba(15,16,18,0)');
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  const base = viagem % 1, n0 = Math.floor(viagem);
  for (let i = N; i >= 0; i--) {
    const z = i + 1 - base; if (z < .12) continue;
    const e = 1.15 / z, w = W * e, h = H * e, k = limite(1 - z / N, 0, 1) * limite((z - .12) * 2, 0, 1);
    const x = W / 2 + (vx - W / 2) * (1 - e) , y = H / 2 + (vy - H / 2) * (1 - e), azul = (n0 + i) % 5 === 0;
    cx.beginPath(); cx.roundRect(x - w / 2, y - h / 2, w, h, 60 * e);
    for (const [l, a] of [[34, .06], [14, .16], [4, 1]]) {
      cx.lineWidth = Math.max(.6, l * e); cx.strokeStyle = azul ? `rgba(84,102,255,${a * k})` : `rgba(200,240,49,${a * k})`; cx.stroke();
    }
  }
  for (const p of pontos) {
    const z = ((p[2] * N - viagem) % N + N) % N + .25, e = 1 / z, x = vx + p[0] * W * .62 * e, y = vy + p[1] * H * .62 * e;
    cx.fillStyle = `rgba(244,241,232,${limite(1 - z / N, 0, .8)})`; const t = limite(2.2 * e, .7, 3.5); cx.fillRect(x, y, t, t);
  }
}

$$('.faixa p').forEach(p => p.textContent = 'Sites • Vídeos • Edição • Google Meu Negócio • '.repeat(6));
medir(); document.fonts.ready.then(() => { medir(); desenhar(); });
addEventListener('resize', () => { medir(); if (calmo) desenhar(); });
$('.subir').addEventListener('click', e => { e.preventDefault(); scrollTo({top: 0, behavior: calmo ? 'auto' : 'smooth'}); });
/* vídeos: prévia muda quando aparece, vídeo inteiro com som no clique */
const cinema = $('#cinema'), filme = $('#cinema video');
$$('.fone').forEach(b => b.addEventListener('click', () => { filme.src = b.dataset.video; filme.poster = b.querySelector('video').poster; cinema.showModal(); filme.play().catch(() => {}); }));
$('.fechar').addEventListener('click', () => cinema.close());
cinema.addEventListener('click', e => { if (e.target === cinema) cinema.close(); });
cinema.addEventListener('close', () => { filme.pause(); filme.removeAttribute('src'); filme.load(); });
if (!calmo) { const ve = new IntersectionObserver(l => l.forEach(({target: v, isIntersecting: s}) => s ? v.play().catch(() => {}) : v.pause()), {threshold: .3}); $$('.fone video').forEach(v => ve.observe(v)); }

if (calmo || !window.gsap) { viagem = .4; desenhar(); $('.abertura').style.height = '100svh'; return; }

/* ponteiro */
if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { ax = e.clientX / innerWidth * 2 - 1; ay = e.clientY / innerHeight * 2 - 1; }, {passive: true});
const soltas = $$('.forma').map((el, i) => ({el, f: +el.dataset.prof, i}));
const boneco = $('.vitor img'), faixas = $$('.faixa p');
let visivel = true, ultimo = performance.now();
new IntersectionObserver(([e]) => visivel = e.isIntersecting).observe(palco);
gsap.ticker.add(() => {
  const agora = performance.now(), dt = Math.min(.05, (agora - ultimo) / 1000); ultimo = agora;
  if (!visivel || document.hidden) return;
  const s = 1 - Math.exp(-dt * 6); mx += (ax - mx) * s; my += (ay - my) * s;
  viagem += dt * .32; const v = viagem + prog * 9, g = viagem; viagem = v; desenhar(); viagem = g;
  palco.style.setProperty('--mx', mx.toFixed(4)); palco.style.setProperty('--my', my.toFixed(4));
  boneco.style.transform = `perspective(1100px) translate3d(${mx * 26}px,${my * 10}px,0) rotateY(${mx * 7}deg) rotateX(${-my * 3}deg)`;
  const t = agora / 1000;
  for (const {el, f, i} of soltas) el.style.translate = `${mx * f}px ${my * f * .7 + Math.sin(t * .8 + i * 2) * 9}px`;
  const larg = faixas[0].scrollWidth / 6, d = (t * 46 + prog * 900) % larg;
  faixas[0].style.transform = `translateX(${-d}px)`; faixas[1].style.transform = `translateX(${d - larg}px)`;
});

/* entrada */
gsap.timeline({defaults: {ease: 'expo.out'}})
  .fromTo(palco, {'--abre': 0}, {'--abre': 1, duration: 1.3, onUpdate: raio}, .1)
  .fromTo('.linha b', {yPercent: 115}, {yPercent: 0, duration: 1.1, stagger: .08}, .15)
  .fromTo('.vitor', {yPercent: 32}, {yPercent: 0, duration: 1.3}, .3)
  .fromTo('.formas .forma, .perto', {scale: 0, rotate: -70}, {scale: 1, rotate: 0, duration: 1.2, stagger: .07}, .6)
  .fromTo('.chamada > *, .topo', {autoAlpha: 0, y: 24}, {autoAlpha: 1, y: 0, duration: .9, stagger: .08}, .7);

/* passagem: o círculo preto cresce até virar o espaço inteiro */
function raio() {
  const emPe = getComputedStyle(linha).flexDirection === 'column', r0 = emPe ? W * .43 : Math.min(H * .41, W * .27);
  const r1 = Math.hypot(W, H) * .62, a = parseFloat(palco.style.getPropertyValue('--abre') || 1);
  palco.style.setProperty('--r', (r0 * a + (r1 - r0) * abre.v) + 'px');
}
const tl = gsap.timeline({defaults: {ease: 'none'}, scrollTrigger: {trigger: '.abertura', start: 'top top', end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true, onUpdate: s => prog = s.progress, onRefresh: raio}});
const pe = getComputedStyle(linha).flexDirection === 'column';
tl.to('.chamada', {yPercent: 130, duration: .2, ease: 'power1.in'}, pe ? .34 : 0)
  .to(abre, {v: 1, duration: .5, ease: 'power2.in', onUpdate: raio}, .02)
  .to('.vitor', {scale: pe ? 1.25 : 1.75, y: () => H * (pe ? .85 : 1.3), duration: pe ? .42 : .56, ease: pe ? 'power1.in' : 'power2.in'}, 0)
  .to('.linha b:first-child', {xPercent: -135, duration: .4, ease: 'power2.in'}, .16)
  .to('.linha b:last-child', {xPercent: 135, duration: .4, ease: 'power2.in'}, .16)
  .to('.f1', {x: '-30vw', y: '30vh', scale: 2.4, rotate: -90, duration: .5, ease: 'power2.in'}, .04)
  .to('.f2', {x: '32vw', y: '26vh', scale: 2.6, rotate: 80, duration: .5, ease: 'power2.in'}, .04)
  .to('.f3', {x: '-46vw', y: '-20vh', scale: 4, rotate: 60, duration: .5, ease: 'power2.in'}, .04)
  .to('.perto', {x: '-26vw', y: '10vh', scale: 1.8, duration: .3, ease: 'power1.in'}, 0)
  .set('.faixas', {visibility: 'visible'}, .42)
  .fromTo('.faixa.a', {xPercent: 110, rotate: 9}, {xPercent: 0, rotate: 6, duration: .34, ease: 'power3.out'}, .46)
  .fromTo('.faixa.b', {xPercent: -110, rotate: -11}, {xPercent: 0, rotate: -7, duration: .34, ease: 'power3.out'}, .52)
  .to({}, {duration: .14});
addEventListener('resize', raio);

/* restante do site: tudo fica visível sem isto; a rolagem só desloca as camadas */
const mexe = (el, de, ate, gatilho) => gsap.fromTo(el, de, {...ate, ease: 'none', scrollTrigger: {trigger: gatilho, start: 'top bottom', end: 'bottom top', scrub: .4}});
$$('.cena').forEach((c, i) => {
  mexe(c.querySelector('.palavra'), {xPercent: i % 2 ? -22 : 22}, {xPercent: i % 2 ? 22 : -22}, c);
  if (!pe) gsap.fromTo(c.querySelector('.pose'), {yPercent: 34, scale: .9}, {yPercent: 0, scale: 1, transformOrigin: '50% 100%', ease: 'power2.out', scrollTrigger: {trigger: c, start: 'top 85%', end: 'top 10%', scrub: .4}});
});
$$('[data-y]').forEach(e => mexe(e, {y: -e.dataset.y, rotate: -50}, {y: +e.dataset.y, rotate: 70}, e.closest('.cena')));
$$('[data-giro]').forEach((a, i) => {
  const lado = i === 2 ? 1 : -1;
  gsap.fromTo(a, {transformPerspective: 1400, rotateX: 26, rotateY: lado * 20, y: 90}, {rotateX: 4, rotateY: lado * 9, y: 0, ease: 'power1.out', scrollTrigger: {trigger: a.closest('.projeto'), start: 'top 95%', end: 'top 25%', scrub: .4}});
});
if (matchMedia('(hover:hover)').matches) $$('.projeto').forEach(p => {
  const solta = (x, y) => { p.style.setProperty('--px', x); p.style.setProperty('--py', y); };
  p.addEventListener('pointermove', e => { const r = p.getBoundingClientRect(); solta((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
  p.addEventListener('pointerleave', () => solta(0, 0));
});
if (!pe) gsap.fromTo('.processo li', {y: i => 60 + i * 45}, {y: 0, ease: 'power2.out', scrollTrigger: {trigger: '.processo', start: 'top 85%', end: 'top 15%', scrub: .4}});
gsap.fromTo('.quem img', {rotate: -7, scale: .9}, {rotate: 0, scale: 1, ease: 'power2.out', scrollTrigger: {trigger: '.quem', start: 'top 90%', end: 'top 15%', scrub: .4}});
gsap.fromTo('.contato h2 span', {xPercent: -30}, {xPercent: 0, ease: 'power2.out', stagger: .1, scrollTrigger: {trigger: '.contato', start: 'top 90%', end: 'top 10%', scrub: .4}});
if (!pe) gsap.fromTo('.contato .pose', {yPercent: 40}, {yPercent: 0, ease: 'power2.out', scrollTrigger: {trigger: '.contato', start: 'top 80%', end: 'top 5%', scrub: .4}});
addEventListener('load', () => ScrollTrigger.refresh());
})();
