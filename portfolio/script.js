/* Portfólio Luan Vieira · animações com GSAP + ScrollTrigger + SplitText + Lenis */
(() => {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* copiar e-mail (funciona mesmo sem as bibliotecas) */
  document.querySelectorAll('[data-copiar]').forEach((b) => b.addEventListener('click', async () => {
    const txt = b.querySelector('span');
    try { await navigator.clipboard.writeText(b.dataset.copiar); txt.textContent = 'Copiado!'; document.getElementById('aviso').textContent = 'E-mail copiado.'; setTimeout(() => (txt.textContent = 'Copiar e-mail'), 2000); }
    catch (e) { location.href = 'mailto:' + b.dataset.copiar; }
  }));

  if (!window.gsap) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);

  /* ---------- rolagem suave ---------- */
  let lenis;
  if (window.Lenis && !reduz) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const alvo = document.querySelector(a.getAttribute('href'));
      if (alvo) { e.preventDefault(); lenis.scrollTo(alvo, { duration: 1.4 }); }
    }));
  }

  /* ---------- barra de progresso ---------- */
  gsap.to('.progresso', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  /* ---------- entrada do hero ---------- */
  document.fonts.ready.then(() => {
    const titulo = SplitText.create('#titulo .linha', { type: 'chars', mask: 'chars' });
    const cano = document.getElementById('cano');
    const L = cano.getTotalLength();
    gsap.set(cano, { strokeDasharray: L, strokeDashoffset: L });

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.topo', { y: -40, opacity: 0, duration: 1 }, 0)
      .from(titulo.chars, { yPercent: 110, rotate: 6, duration: 1.3, stagger: 0.028 }, 0.15)
      .to(cano, { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut' }, 0.3)
      .from('.pilula', { y: 20, opacity: 0, duration: 1 }, 0.6)
      .from('.hero__sub', { y: 30, opacity: 0, duration: 1.1 }, 0.8)
      .from('.acoes .botao', { y: 30, opacity: 0, duration: 1, stagger: 0.1 }, 0.9)
      .from('.rolar', { opacity: 0, duration: 1 }, 1.2);

    /* título se afasta ao rolar */
    gsap.to('#titulo', { yPercent: -18, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__cano', { yPercent: 25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    /* ---------- manifesto: palavras acendem com o scroll ---------- */
    const manifesto = SplitText.create('#manifesto', { type: 'words' });
    gsap.fromTo(manifesto.words, { opacity: 0.12 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: '#manifesto', start: 'top 80%', end: 'bottom 45%', scrub: true },
    });

    /* ---------- contato: título gigante ---------- */
    const ct = SplitText.create('#contato-titulo', { type: 'chars', mask: 'chars' });
    gsap.from(ct.chars, { yPercent: 120, duration: 1.2, ease: 'expo.out', stagger: 0.03, scrollTrigger: { trigger: '#contato-titulo', start: 'top 85%' } });

    ScrollTrigger.refresh();
  });

  /* ---------- faixa: rolagem infinita que acelera com a velocidade do scroll ---------- */
  const trilhoFaixa = document.querySelector('.faixa__trilho');
  const loop = gsap.to(trilhoFaixa, { xPercent: -50, ease: 'none', duration: 28, repeat: -1 });
  ScrollTrigger.create({
    trigger: '.faixa', start: 'top bottom', end: 'bottom top',
    onUpdate: (self) => {
      const v = self.getVelocity() / 300;
      gsap.to(loop, { timeScale: 1 + Math.abs(v), duration: 0.2, overwrite: true });
      gsap.to(trilhoFaixa, { skewX: gsap.utils.clamp(-12, 12, -v * 2), duration: 0.3, overwrite: 'auto' });
      gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.2 });
    },
  });

  /* ---------- números ---------- */
  document.querySelectorAll('.numeros b').forEach((el) => {
    const alvo = parseFloat(el.dataset.alvo), casas = +(el.dataset.casas || 0), obj = { v: 0 };
    el.textContent = (0).toFixed(casas).replace('.', ',');
    gsap.to(obj, {
      v: alvo, duration: 2, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%' },
      onUpdate: () => (el.textContent = obj.v.toFixed(casas).replace('.', ',')),
    });
  });
  gsap.from('.numeros li', { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.numeros', start: 'top 85%' } });

  /* ---------- projetos: rolagem horizontal fixada (desktop) ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const trilho = document.getElementById('trilho');
    const cards = gsap.utils.toArray('.card');
    const atual = document.getElementById('atual');
    const distancia = () => trilho.scrollWidth - window.innerWidth;

    const horizontal = gsap.to(trilho, {
      x: () => -distancia(), ease: 'none',
      scrollTrigger: {
        trigger: '.projetos', pin: '.projetos__fixo', start: 'top top',
        end: () => '+=' + distancia(), scrub: 1, invalidateOnRefresh: true,
        onUpdate: (self) => { atual.textContent = String(Math.min(cards.length, Math.round(self.progress * (cards.length - 1)) + 1)).padStart(2, '0'); },
      },
    });

    /* cada card: imagem revela com cortina e conteúdo sobe */
    cards.forEach((card) => {
      const visual = card.querySelector('.card__visual');
      const info = card.querySelectorAll('.card__info > *');
      const opts = { trigger: card, containerAnimation: horizontal, start: 'left 85%' };
      if (visual) gsap.from(visual, { clipPath: 'inset(0 100% 0 0)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: opts });
      const num = card.querySelector('.card__visual--numero b');
      if (num) gsap.from(num, { yPercent: 60, opacity: 0, duration: 1.4, ease: 'expo.out', delay: 0.3, scrollTrigger: opts });
      gsap.from(info, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.06, delay: 0.2, scrollTrigger: opts });
    });
  });
  mm.add('(max-width: 900px)', () => {
    gsap.utils.toArray('.card').forEach((card) => {
      gsap.from(card, { y: 80, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 88%' } });
    });
  });

  /* ---------- trajetória: linha desenha e ano acende ---------- */
  gsap.utils.toArray('.etapa').forEach((etapa) => {
    gsap.to(etapa, {
      '--linha-k': 1, ease: 'none',
      scrollTrigger: { trigger: etapa, start: 'top 85%', end: 'top 45%', scrub: true, onEnter: () => etapa.classList.add('ativa'), onLeaveBack: () => etapa.classList.remove('ativa') },
    });
    gsap.from(etapa.querySelectorAll('.etapa__ano, h3, p'), { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: etapa, start: 'top 80%' } });
  });

  /* ---------- rótulos e contato ---------- */
  gsap.utils.toArray('.rotulo').forEach((r) => gsap.from(r, { x: -30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 90%' } }));
  gsap.from('.contato__email, .contato__links .botao', { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.contato__email', start: 'top 90%' } });

  /* ---------- botões magnéticos ---------- */
  if (matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.magnetico').forEach((b) => {
      const span = b.querySelector('span') || b;
      const xTo = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      const yTo = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      const sx = gsap.quickTo(span, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      const sy = gsap.quickTo(span, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
        xTo(dx * 0.35); yTo(dy * 0.45); sx(dx * 0.15); sy(dy * 0.2);
      });
      b.addEventListener('pointerleave', () => { xTo(0); yTo(0); sx(0); sy(0); });
    });
  }
})();
