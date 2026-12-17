const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), hint = $('#hint'), scenes = all('.scene');

/* personaje (estilo plano con contorno) */
const O = 'stroke="#222" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
function man(m) {
  const eb = { happy: 'M-17 -146Q-11 -150 -5 -146M5 -146Q11 -150 17 -146', angry: 'M-18 -148L-4 -141M18 -148L4 -141', sad: 'M-18 -141L-4 -148M18 -141L4 -148' }[m];
  const mo = { happy: 'M-10 -121Q0 -110 10 -121', angry: 'M-9 -117Q0 -125 9 -117', sad: 'M-9 -117Q0 -126 9 -117' }[m];
  const tear = m == 'sad' ? '<ellipse class="tear" cx="-12" cy="-126" rx="3" ry="5" fill="#6ec1ff"/>' : '';
  const leg = x => `<g class="${x < 0 ? 'legL' : 'legR'}"><rect x="${x}" y="-54" width="14" height="50" rx="6" fill="url(#gPants)" ${O}/><path d="M${x + 3} -30V-8" stroke="#fff" opacity=".18" stroke-width="3" stroke-linecap="round"/><path d="M${x - 4} -5H${x + 15}V-2Q${x + 15} 5 ${x + 9} 5H${x - 2}Q${x - 7} 5 ${x - 4} -5Z" fill="#4a2a18" ${O}/><path d="M${x - 5} 2H${x + 16}" stroke="#222" stroke-width="2"/></g>`;
  const arm = (x, c) => `<g class="${c}"><rect x="${x}" y="-110" width="13" height="48" rx="6.5" fill="url(#gShirt)" ${O}/><rect x="${x}" y="-76" width="13" height="5" fill="#fff" opacity=".55"/><circle cx="${x + 6.5}" cy="-58" r="8.5" fill="url(#gSkin)" ${O}/></g>`;
  return `<ellipse cy="3" rx="36" ry="7" fill="#000" opacity=".2"/>${arm(-34, 'armL')}${leg(-16)}${leg(2)}
<rect x="-21" y="-114" width="42" height="66" rx="16" fill="url(#gShirt)" ${O}/>
<path d="M-14 -106V-72" stroke="#fff" opacity=".28" stroke-width="4" stroke-linecap="round"/>
<path d="M-10 -114L0 -100L10 -114Z" fill="#fff" ${O}/><circle cy="-90" r="2.2" fill="#fff"/><circle cy="-78" r="2.2" fill="#fff"/>
<rect x="-21" y="-62" width="42" height="9" fill="#4a2a18" ${O}/><rect x="-5" y="-61" width="10" height="7" rx="1.5" fill="#ffd93b" stroke="#222" stroke-width="1.5"/>
${arm(21, 'armR')}
<circle cx="-30" cy="-133" r="6.5" fill="url(#gSkin)" ${O}/><circle cx="30" cy="-133" r="6.5" fill="url(#gSkin)" ${O}/>
<circle cy="-135" r="30" fill="url(#gSkin)" ${O}/>
<path d="M-30 -141Q-31 -124 -25 -118Q-26 -132 -21 -141Z" fill="#6b3f1d"/><path d="M30 -141Q31 -124 25 -118Q26 -132 21 -141Z" fill="#6b3f1d"/>
<circle cx="-19" cy="-124" r="5" fill="#ff8f8f" opacity=".55"/><circle cx="19" cy="-124" r="5" fill="#ff8f8f" opacity=".55"/>
<ellipse cx="-10" cy="-135" rx="5" ry="6" fill="#fff" stroke="#222" stroke-width="2"/><ellipse cx="10" cy="-135" rx="5" ry="6" fill="#fff" stroke="#222" stroke-width="2"/>
<circle cx="-9" cy="-134" r="2.8" fill="#222"/><circle cx="11" cy="-134" r="2.8" fill="#222"/>
<ellipse cx="0" cy="-128" rx="3" ry="4" fill="#f2b98d" stroke="#222" stroke-width="2"/>
<path d="${eb}" fill="none" ${O}/><path d="${mo}" fill="none" ${O}/>${tear}
<path d="M-31 -142Q0 -198 31 -142Z" fill="url(#gHat)" ${O}/><path d="M-18 -164Q-10 -180 4 -182" fill="none" stroke="#6cd09a" stroke-width="4" stroke-linecap="round"/>
<ellipse cy="-142" rx="39" ry="7" fill="#238a58" ${O}/><path d="M-30 -149Q0 -141 30 -149" fill="none" stroke="#ffd93b" stroke-width="5"/>`;
}
const setMan = (g, m) => g.innerHTML = man(m);
all('[data-man]').forEach(g => setMan(g, g.dataset.man));

/* flor amarilla */
all('[data-flower]').forEach(g => g.innerHTML = [...Array(8)].map((_, i) =>
  `<ellipse cy="-30" rx="13" ry="30" transform="rotate(${i * 45})" fill="#ffd21f" ${O}/>`).join('') +
  `<circle r="18" fill="#f59e0b" ${O}/>`);

/* nieve */
$('#snow').innerHTML = [...Array(45)].map(() =>
  `<circle class="flake" cx="${Math.random() * 800}" r="${1.5 + Math.random() * 2}" style="animation-duration:${4 + Math.random() * 5}s;animation-delay:-${Math.random() * 8}s"/>`).join('');

/* pista de luz tras 20 s sin actividad */
let idle;
function showHint() {
  const t = $('.scene.on .target'); if (!t) return;
  const r = t.getBoundingClientRect(), s = stage.getBoundingClientRect();
  hint.style.left = (r.left + r.width / 2 - s.left) + 'px';
  hint.style.top = (r.top + r.height / 2 - s.top) + 'px';
  hint.classList.add('show');
}
function arm() { clearTimeout(idle); hint.classList.remove('show'); idle = setTimeout(showHint, 20000); }
function stopHint() { clearTimeout(idle); hint.classList.remove('show'); }
document.addEventListener('pointerdown', arm);

/* arrastrar y soltar en coordenadas del SVG */
function drag(el, tx, ty, done) {
  const svg = el.ownerSVGElement; let x, y, off;
  const x0 = +el.dataset.x, y0 = +el.dataset.y;
  const put = (px, py) => { x = px; y = py; el.style.transform = `translate(${px}px,${py}px)`; };
  put(x0, y0);
  const pt = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  el.onpointerdown = e => {
    if (el.dataset.lock) return;
    el.setPointerCapture(e.pointerId); const p = pt(e);
    off = [x - p.x, y - p.y]; el.style.transition = 'none'; el.classList.add('grab');
  };
  el.onpointermove = e => { if (off) { const p = pt(e); put(p.x + off[0], p.y + off[1]); } };
  el.onpointerup = () => {
    if (!off) return; off = null; el.classList.remove('grab');
    el.style.transition = 'transform .35s';
    if (Math.hypot(x - tx, y - ty) < 75) { el.dataset.lock = 1; put(tx, ty); done(); }
    else put(x0, y0);
  };
}

/* escenas */
let ready = false;
const init = {
  1() { setTimeout(() => ready = true, 3500); },
  2() {},
  3() {},
  4() {},
  5() { setTimeout(() => ready = true, 4400); },
  6() { setTimeout(() => $('#poemBtn').classList.add('show'), 3200); }
};
function go(n) {
  ready = false;
  scenes.forEach((s, i) => s.classList.toggle('on', i === n - 1));
  arm(); init[n]();
}

$('#t1').onclick = () => ready && go(2);

drag($('#d2'), 580, 278, () => { stopHint(); setTimeout(() => go(3), 1100); });

drag($('#d3'), 490, 215, () => {
  stopHint();
  $('.s3').classList.add('pour');
  setTimeout(() => setMan($('#m3'), 'angry'), 3200);
  setTimeout(() => $('#time').classList.add('on'), 4800);
  setTimeout(() => go(4), 7000);
  setTimeout(() => $('#time').classList.remove('on'), 7600);
});

let shut = false;
$('#win').onclick = () => {
  if (shut) return; shut = true; stopHint();
  $('.s4').classList.add('shut');
  setTimeout(() => go(5), 1800);
};

$('#hand').onclick = () => ready && go(6);

$('#poemBtn').onclick = () => $('#poem').hidden = false;
$('#again').onclick = () => location.reload();

/* partículas de luz */
$('#motes').innerHTML = [...Array(20)].map(() =>
  `<i style="left:${Math.random() * 100}%;top:${20 + Math.random() * 80}%;width:${2 + Math.random() * 4}px;height:${2 + Math.random() * 4}px;animation-duration:${8 + Math.random() * 10}s;animation-delay:-${Math.random() * 12}s"></i>`).join('');

go(1);
