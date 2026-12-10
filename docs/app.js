// Roldy — interações leves (sem bibliotecas)
(() => {
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---- WhatsApp e Instagram (número fica no <body data-whatsapp>) ----
  const wa = (body.dataset.whatsapp || '').replace(/\D/g, '');
  const defMsg = 'Olá, Roldy! Vim pelo site e quero entender o seguro do meu financiamento.';
  document.querySelectorAll('.js-wa').forEach(a => {
    if (!wa) return;
    a.href = 'https://wa.me/' + wa + '?text=' + encodeURIComponent(a.dataset.msg || defMsg);
    a.target = '_blank'; a.rel = 'noopener';
  });
  if (!wa) { const s = document.querySelector('.wa-soon'); if (s) s.hidden = false; }

  document.getElementById('y').textContent = new Date().getFullYear();

  // ---- topo sólido + botão flutuante ----
  const top = document.getElementById('top');
  const fab = document.querySelector('.fab');
  const onScroll = () => {
    const y = scrollY;
    top.classList.toggle('solid', y > 40);
    fab.classList.toggle('show', y > innerHeight * 0.7);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // ---- revelar ao rolar ----
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.rv, .cta').forEach((el, i) => {
    const sib = [...el.parentElement.children].filter(c => c.classList.contains('rv'));
    el.style.setProperty('--d', (Math.max(0, sib.indexOf(el)) * 0.08) + 's');
    io.observe(el);
  });

  // ---- planos: mês a mês x anual com bônus ----
  const plans = document.querySelector('.plans');
  const ANUAL = { 'Roldy Mensal': 'o Roldy Mensal anual com o bônus do check-up (12x de R$ 21,62)', 'Roldy Completo': 'o Roldy Completo anual com o bônus do check-up (12x de R$ 31,62)' };
  const MES = { 'Roldy Mensal': 'o Roldy Mensal (R$ 29,70/mês)', 'Roldy Completo': 'o Roldy Completo (R$ 39,70/mês)' };
  document.querySelectorAll('.bill-opt').forEach(b => b.addEventListener('click', () => {
    const ano = b.dataset.bill === 'ano';
    document.querySelectorAll('.bill-opt').forEach(x => x.setAttribute('aria-pressed', x === b));
    plans.classList.toggle('anual', ano);
    if (wa) document.querySelectorAll('.js-plan').forEach(a => {
      const msg = 'Olá, Roldy! Quero assinar ' + (ano ? ANUAL : MES)[a.dataset.plan] + '.';
      a.href = 'https://wa.me/' + wa + '?text=' + encodeURIComponent(msg);
    });
  }));

  // ---- cartões que viram (MIP / DFI) ----
  document.querySelectorAll('.flip').forEach(b => b.addEventListener('click', () => {
    const on = b.classList.toggle('is-flipped');
    b.setAttribute('aria-pressed', on);
  }));

  // ---- círculo dourado em volta das linhas MIP e DFI do boleto ----
  const fitCircle = () => {
    const hl = document.querySelectorAll('.p-lines .hl'), c = document.querySelector('.circle');
    if (!hl.length || !c) return;
    const ul = hl[0].parentElement, last = hl[hl.length - 1];
    c.style.setProperty('--ct', (ul.offsetTop + hl[0].offsetTop - 10) + 'px');
    c.style.setProperty('--ch', (last.offsetTop + last.offsetHeight - hl[0].offsetTop + 20) + 'px');
  };
  fitCircle(); addEventListener('resize', fitCircle);
  document.fonts && document.fonts.ready.then(fitCircle);

  if (reduce) return;

  // ---- inclinação 3D ----
  if (fine) document.querySelectorAll('.tilt').forEach(el => {
    const base = { rx: parseFloat(getComputedStyle(el).getPropertyValue('--rx')) || 0, ry: parseFloat(getComputedStyle(el).getPropertyValue('--ry')) || 0 };
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.classList.add('moving');
      el.style.setProperty('--rx', (-y * 14) + 'deg');
      el.style.setProperty('--ry', (x * 18) + 'deg');
    });
    el.addEventListener('pointerleave', () => {
      el.classList.remove('moving');
      el.style.setProperty('--rx', base.rx + 'deg');
      el.style.setProperty('--ry', base.ry + 'deg');
    });
  });

  // ---- profundidade no hero (mouse no computador, rolagem no celular) ----
  const layers = [...document.querySelectorAll('.hero [data-depth], .chips [data-depth]')];
  let mx = 0, my = 0, cx = 0, cy = 0;
  if (fine) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

  // ---- cartões empilhados encolhem quando o próximo chega ----
  const cards = [...document.querySelectorAll('.s-card')];

  const tick = () => {
    cx += (mx - cx) * .06; cy += (my - cy) * .06;
    const sy = scrollY;
    for (const el of layers) {
      const d = parseFloat(el.dataset.depth);
      const px = cx * d * 40, py = cy * d * 30 + (el.closest('.hero') ? sy * d * -0.08 : 0);
      el.style.setProperty('--px', px.toFixed(1) + 'px');
      el.style.setProperty('--py', py.toFixed(1) + 'px');
      if (el.classList.contains('orb') || el.classList.contains('chip')) el.style.transform = `translate3d(${px}px,${py}px,0)`;
    }
    for (let i = 0; i < cards.length - 1; i++) {
      const a = cards[i].getBoundingClientRect(), b = cards[i + 1].getBoundingClientRect();
      const gap = b.top - a.top; // quanto falta para o próximo cobrir
      const t = Math.min(1, Math.max(0, 1 - gap / a.height));
      cards[i].style.transform = `scale(${1 - t * .06})`;
      cards[i].style.filter = `brightness(${1 - t * .12})`;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
