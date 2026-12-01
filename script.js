/* LV-HMI v2 · interações do portfólio */
(() => {
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const cor = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const C = { amarelo: cor('--amarelo'), verde: cor('--verde'), azul: cor('--azul'), linha: cor('--linha'), linha2: cor('--linha-2'), texto3: cor('--texto-3'), vermelho: cor('--vermelho') };

  /* ---------- canvas com DPR ---------- */
  function prepara(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, r.width * dpr);
    canvas.height = Math.max(1, r.height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: r.width, h: r.height };
  }

  /* ---------- boot ---------- */
  const boot = $('#boot');
  function iniciaPagina() {
    document.body.classList.remove('carregando');
    boot.classList.add('fim');
    embaralhaTitulo();
    try { sessionStorage.setItem('lvhmi-boot', '1'); } catch (e) {}
  }
  function rodaBoot() {
    let visto = false;
    try { visto = sessionStorage.getItem('lvhmi-boot') === '1' || location.search.includes('semboot'); } catch (e) {}
    if (reduz || visto) { boot.classList.add('fim'); embaralhaTitulo(); return; }
    document.body.classList.add('carregando');
    const linhas = [
      ['cinza', 'LV-HMI v2.0 · supervisório de carreira'],
      ['', '> carregando operador .............. LUAN VIEIRA'],
      ['', '> histórico: química → indústria → computação'],
      ['', '> verificando 6 anos de planta ..... '], ['ok', 'OK'],
      ['', '> conectando unidades U-01..U-08 ... '], ['ok', 'OK'],
      ['', '> carregando stack: Go · Python · SQL · dbt'],
      ['aviso', '> ALM-001: procurando vaga efetiva júnior'],
      ['ok', '> sistema pronto.'],
    ];
    const log = $('#boot-log');
    let i = 0, cancelado = false;
    const proxima = () => {
      if (cancelado) return;
      if (i >= linhas.length) { setTimeout(iniciaPagina, 350); return; }
      const [cls, txt] = linhas[i++];
      const sp = document.createElement('span');
      if (cls) sp.className = cls;
      sp.textContent = txt + (cls === 'ok' && txt === 'OK' ? '\n' : (txt.endsWith(' ') ? '' : '\n'));
      log.appendChild(sp);
      setTimeout(proxima, txt.endsWith(' ') ? 260 : 150);
    };
    proxima();
    $('#boot-pular').addEventListener('click', () => { cancelado = true; iniciaPagina(); });
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { cancelado = true; iniciaPagina(); document.removeEventListener('keydown', esc); } });
  }

  /* ---------- texto embaralhado ---------- */
  const glifos = '01<>/=+-_[]';
  function embaralha(el, atraso = 0) {
    const alvo = el.dataset.texto;
    if (reduz) { el.textContent = alvo; return; }
    el.textContent = alvo;
    el.style.display = 'inline-block'; el.style.whiteSpace = 'nowrap';
    el.style.width = el.getBoundingClientRect().width + 'px';
    const libera = () => { el.style.width = ''; el.style.display = ''; el.style.whiteSpace = ''; };
    let quadro = 0;
    const total = 22 + alvo.length;
    setTimeout(function passo() {
      el.textContent = alvo.split('').map((ch, k) => {
        if (ch === ' ') return ' ';
        return quadro > k + 14 ? ch : glifos[(Math.random() * glifos.length) | 0];
      }).join('');
      if (++quadro <= total) setTimeout(passo, 28);
      else { el.textContent = alvo; libera(); }
    }, atraso);
  }
  function embaralhaTitulo() {
    $$('.embaralha').forEach((el, k) => embaralha(el, k * 140));
    setTimeout(() => $$('.embaralha').forEach((el) => { el.textContent = el.dataset.texto; el.style.width = ''; el.style.display = ''; }), 3000);
  }

  /* ---------- relógio ---------- */
  const relogio = $('#relogio');
  const fmt = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'America/Sao_Paulo' });
  setInterval(() => { relogio.textContent = fmt.format(new Date()) + ' BRT'; }, 1000);

  /* ---------- grade do hero (pontos que reagem ao mouse) ---------- */
  const grade = $('#grade');
  let gctx, gw, gh, mouse = { x: -999, y: -999 };
  function redimGrade() { ({ ctx: gctx, w: gw, h: gh } = prepara(grade)); }
  grade.parentElement.addEventListener('pointermove', (e) => { const r = grade.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  grade.parentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  function desenhaGrade() {
    gctx.clearRect(0, 0, gw, gh);
    const p = 32;
    for (let x = p / 2; x < gw; x += p) for (let y = p / 2; y < gh; y += p) {
      const d = Math.hypot(x - mouse.x, y - mouse.y);
      const k = Math.max(0, 1 - d / 180);
      gctx.fillStyle = k > 0 ? `rgba(255,196,0,${0.15 + k * 0.7})` : 'rgba(95,107,122,.28)';
      gctx.fillRect(x - 1 - k, y - 1 - k, 2 + k * 2, 2 + k * 2);
    }
  }

  /* ---------- P&ID ao vivo ---------- */
  const pid = $('#pid');
  let pctx, pw, ph, nos = [], particulas = [];
  const rotulos = [
    ['V-100', 'QUÍMICA', '2015'],
    ['P-200', 'INDÚSTRIA', '2019'],
    ['T-300', 'COMPUTAÇÃO', '2022'],
    ['E-500', 'VAGA', 'AGORA'],
  ];
  function redimPid() {
    ({ ctx: pctx, w: pw, h: ph } = prepara(pid));
    const larg = Math.min(110, (pw - 60) / 4.2);
    const esp = (pw - larg * 4) / 3;
    nos = rotulos.map((r, i) => ({ x: i * (larg + esp), y: ph * 0.18 + (i % 2 ? ph * 0.22 : 0), w: larg, h: ph * 0.5, r, nivel: 0.3 + i * 0.15 }));
    particulas = [];
    for (let i = 0; i < 26; i++) particulas.push({ t: Math.random(), seg: (Math.random() * 3) | 0, v: 0.003 + Math.random() * 0.004 });
  }
  function canoPontos(a, b) {
    const x1 = a.x + a.w, y1 = a.y + a.h * 0.7, x2 = b.x, y2 = b.y + b.h * 0.3, xm = (x1 + x2) / 2;
    return [[x1, y1], [xm, y1], [xm, y2], [x2, y2]];
  }
  function pontoNoCano(pts, t) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(l); tot += l; }
    let d = t * tot;
    for (let i = 0; i < seg.length; i++) {
      if (d <= seg[i]) { const k = d / seg[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; }
      d -= seg[i];
    }
    return pts[pts.length - 1];
  }
  function desenhaPid(t) {
    pctx.clearRect(0, 0, pw, ph);
    pctx.lineWidth = 3; pctx.lineJoin = 'round';
    for (let i = 0; i < nos.length - 1; i++) {
      const pts = canoPontos(nos[i], nos[i + 1]);
      pctx.strokeStyle = C.linha2; pctx.beginPath(); pts.forEach(([x, y], k) => k ? pctx.lineTo(x, y) : pctx.moveTo(x, y)); pctx.stroke();
    }
    particulas.forEach((p) => {
      p.t += reduz ? 0 : p.v; if (p.t > 1) { p.t = 0; p.seg = (Math.random() * 3) | 0; }
      const [x, y] = pontoNoCano(canoPontos(nos[p.seg], nos[p.seg + 1]), p.t);
      pctx.fillStyle = C.azul; pctx.shadowColor = C.azul; pctx.shadowBlur = 8;
      pctx.beginPath(); pctx.arc(x, y, 2.2, 0, 7); pctx.fill(); pctx.shadowBlur = 0;
    });
    nos.forEach((n, i) => {
      const ultimo = i === nos.length - 1;
      const nivel = ultimo ? 0.15 + 0.1 * Math.sin(t / 700) : n.nivel + 0.04 * Math.sin(t / 900 + i);
      pctx.fillStyle = '#0b1016'; pctx.strokeStyle = ultimo ? C.amarelo : C.linha2; pctx.lineWidth = 1.5;
      rr(n.x, n.y, n.w, n.h, 8); pctx.fill(); pctx.stroke();
      pctx.save(); rr(n.x + 3, n.y + 3, n.w - 6, n.h - 6, 6); pctx.clip();
      const hy = n.y + n.h - (n.h * nivel);
      const g = pctx.createLinearGradient(0, hy, 0, n.y + n.h);
      const base = ultimo ? '255,196,0' : (i === 2 ? '47,212,127' : '124,196,255');
      g.addColorStop(0, `rgba(${base},.55)`); g.addColorStop(1, `rgba(${base},.12)`);
      pctx.fillStyle = g; pctx.beginPath(); pctx.moveTo(n.x, n.y + n.h);
      for (let x = n.x; x <= n.x + n.w; x += 4) pctx.lineTo(x, hy + Math.sin(x / 9 + t / 260) * 2);
      pctx.lineTo(n.x + n.w, n.y + n.h); pctx.fill(); pctx.restore();
      pctx.font = '600 10px JetBrains Mono, monospace'; pctx.fillStyle = ultimo ? C.amarelo : C.azul;
      pctx.fillText(n.r[0], n.x, n.y - 18);
      pctx.fillStyle = '#c9d3df'; pctx.fillText(n.r[1], n.x, n.y - 6);
      pctx.fillStyle = C.texto3; pctx.fillText(n.r[2], n.x, n.y + n.h + 14);
      if (ultimo && Math.floor(t / 600) % 2) { pctx.fillStyle = C.amarelo; pctx.fillText('▲ ALM', n.x + n.w - 38, n.y + n.h + 14); }
    });
  }
  function rr(x, y, w, h, r) { pctx.beginPath(); pctx.moveTo(x + r, y); pctx.arcTo(x + w, y, x + w, y + h, r); pctx.arcTo(x + w, y + h, x, y + h, r); pctx.arcTo(x, y + h, x, y, r); pctx.arcTo(x, y, x + w, y, r); pctx.closePath(); }

  /* ---------- leituras e tendência ---------- */
  const trend = $('#trend');
  let tctx, tw, th, serie = [];
  function redimTrend() { ({ ctx: tctx, w: tw, h: th } = prepara(trend)); serie = Array.from({ length: Math.ceil(tw / 4) }, (_, i) => 0.45 + 0.1 * Math.sin(i / 6)); }
  let valor = 0.5;
  function passoTrend() {
    valor += (Math.random() - 0.48) * 0.08; valor = Math.min(0.85, Math.max(0.2, valor));
    serie.push(valor); serie.shift();
    $('#fi101').textContent = (180 + valor * 220).toFixed(1);
    $('#ti102').textContent = (28 + (1 - valor) * 40).toFixed(1);
    $('#li103').textContent = Math.round(valor * 60);
  }
  function desenhaTrend() {
    tctx.clearRect(0, 0, tw, th);
    tctx.strokeStyle = C.linha; tctx.lineWidth = 1;
    for (let y = th / 4; y < th; y += th / 4) { tctx.beginPath(); tctx.moveTo(0, y); tctx.lineTo(tw, y); tctx.stroke(); }
    tctx.setLineDash([4, 4]); tctx.strokeStyle = 'rgba(255,196,0,.6)'; tctx.beginPath(); tctx.moveTo(0, th * 0.2); tctx.lineTo(tw, th * 0.2); tctx.stroke(); tctx.setLineDash([]);
    tctx.font = '9px JetBrains Mono, monospace'; tctx.fillStyle = C.amarelo; tctx.fillText('SP', tw - 18, th * 0.2 - 4);
    const g = tctx.createLinearGradient(0, 0, 0, th); g.addColorStop(0, 'rgba(124,196,255,.35)'); g.addColorStop(1, 'rgba(124,196,255,0)');
    tctx.beginPath(); serie.forEach((v, i) => { const x = i * 4, y = th - v * th; i ? tctx.lineTo(x, y) : tctx.moveTo(x, y); });
    tctx.strokeStyle = C.azul; tctx.lineWidth = 1.8; tctx.stroke();
    tctx.lineTo(tw, th); tctx.lineTo(0, th); tctx.fillStyle = g; tctx.fill();
    const last = serie[serie.length - 1];
    tctx.fillStyle = C.azul; tctx.beginPath(); tctx.arc((serie.length - 1) * 4, th - last * th, 3, 0, 7); tctx.fill();
  }

  /* ---------- mini visuais dos cards ---------- */
  function miniEwma(c, t) {
    const { ctx, w, h } = c; ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = C.linha; for (let y = h / 5; y < h; y += h / 5) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    const lim = h * 0.28;
    ctx.setLineDash([5, 5]); ctx.strokeStyle = C.vermelho; ctx.beginPath(); ctx.moveTo(0, lim); ctx.lineTo(w, lim); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = '10px JetBrains Mono, monospace'; ctx.fillStyle = C.vermelho; ctx.fillText('ALARME VIBRAÇÃO', 10, lim - 6);
    const n = 120, off = 0;
    ctx.beginPath();
    for (let i = 0; i < n; i++) { const k = ((i + off) % n) / n; const x = (i / (n - 1)) * w; const y = h * 0.8 - Math.pow(k, 2.4) * h * 0.47 + Math.sin(i * 1.7 + t / 300) * 6 * (0.4 + k); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.strokeStyle = 'rgba(124,196,255,.45)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < n; i++) { const k = ((i + off) % n) / n; const x = (i / (n - 1)) * w; const y = h * 0.8 - Math.pow(k, 2.4) * h * 0.47; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.strokeStyle = C.amarelo; ctx.lineWidth = 2.2; ctx.stroke();
    const xa = w * 0.72; ctx.setLineDash([3, 4]); ctx.strokeStyle = C.amarelo; ctx.beginPath(); ctx.moveTo(xa, lim + 6); ctx.lineTo(xa, h - 24); ctx.stroke(); ctx.setLineDash([]);
    if (reduz || Math.floor(t / 500) % 2) { ctx.fillStyle = C.amarelo; ctx.fillText('▲ AVISO EWMA (~1 h antes)', xa - 170, lim + 24); }
    ctx.fillStyle = C.amarelo; ctx.fillText('EWMA · tendência de desgaste', 10, h - 10);
  }
  const chuvaDados = [62, 88, 54, 120, 540, 96, 70, 48, 66, 92, 110, 80];
  function miniChuva(c, t, prog) {
    const { ctx, w, h } = c; ctx.clearRect(0, 0, w, h);
    const max = 560, bw = (w - 40) / chuvaDados.length;
    chuvaDados.forEach((v, i) => {
      const alt = (v / max) * (h - 50) * Math.min(1, prog * 1.4 - i * 0.04 > 0 ? prog * 1.4 - i * 0.04 : 0);
      const x = 20 + i * bw + 3, y = h - 26 - alt;
      ctx.fillStyle = i === 4 ? C.amarelo : 'rgba(124,196,255,.55)';
      ctx.fillRect(x, y, bw - 6, alt);
    });
    ctx.font = '10px JetBrains Mono, monospace'; ctx.fillStyle = C.texto3;
    ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].forEach((m, i) => ctx.fillText(m, 20 + i * bw + bw / 2 - 3, h - 10));
    ctx.fillStyle = C.amarelo; ctx.fillText('maio/2024 · 500+ mm', 20 + 4 * bw + bw, 24);
  }
  function miniArvore(c, t) {
    const { ctx, w, h } = c; ctx.clearRect(0, 0, w, h);
    const raiz = [40, h / 2], niv1 = [0.22, 0.5, 0.78].map((k) => [w * 0.38, h * k]);
    const niv2 = []; niv1.forEach(([x, y], i) => [-1, 0, 1].forEach((d) => niv2.push([w * 0.68, y + d * h * 0.08, i])));
    const niv3 = []; niv2.forEach(([x, y]) => [-1, 1].forEach((d) => niv3.push([w - 30, y + d * h * 0.025])));
    const fase = (t / 1400) % 1;
    const linha = (a, b, on) => { ctx.strokeStyle = on ? C.amarelo : C.linha2; ctx.lineWidth = on ? 1.6 : 1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.bezierCurveTo((a[0] + b[0]) / 2, a[1], (a[0] + b[0]) / 2, b[1], b[0], b[1]); ctx.stroke(); };
    niv1.forEach((n) => linha(raiz, n, fase > 0.15));
    niv2.forEach((n) => linha(niv1[n[2]], n, fase > 0.4));
    niv3.forEach((n, i) => linha(niv2[(i / 2) | 0], n, fase > 0.65));
    const ponto = (p, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill(); };
    ponto(raiz, 7, C.vermelho);
    niv1.forEach((p) => ponto(p, 5, fase > 0.15 ? C.amarelo : C.linha2));
    niv2.forEach((p) => ponto(p, 4, fase > 0.4 ? C.amarelo : C.linha2));
    niv3.forEach((p) => ponto(p, 3, fase > 0.65 ? C.amarelo : C.linha2));
    ctx.font = '10px JetBrains Mono, monospace'; ctx.fillStyle = C.vermelho; ctx.fillText('LOTE MP SUSPEITO', 14, h / 2 + 24);
    ctx.fillStyle = C.texto3; ctx.fillText('CTE recursiva → 34 lotes · 11 clientes', 14, h - 10);
  }
  const minis = $$('canvas.mini').map((el) => ({ el, tipo: el.dataset.mini, c: null, visivel: false, prog: 0 }));

  /* ---------- ledger ao vivo ---------- */
  const ledger = $('#ledger');
  if (ledger) {
    ledger.innerHTML = '<div class="cab"><span>TX</span><span>TIPO</span><span>CARTEIRA</span><span>VALOR</span></div>';
    let tx = 4810;
    const tipos = [['DEBIT', 'deb', -1], ['CREDIT', 'cre', 1], ['CREDIT', 'cre', 1], ['DEBIT', 'deb', -1], ['REPLAY', 'rep', 0]];
    const adiciona = () => {
      const [nome, cls, s] = tipos[(Math.random() * tipos.length) | 0];
      const v = (Math.random() * 180 + 5).toFixed(2);
      const d = document.createElement('div');
      d.innerHTML = `<span>#${tx++}</span><span class="${cls}">${nome}</span><span>wlt_${(Math.random() * 9000 + 1000) | 0}</span><span class="${cls}">${s === 0 ? 'idempotente' : (s > 0 ? '+' : '−') + 'R$ ' + v}</span>`;
      ledger.appendChild(d);
      while (ledger.children.length > 14) ledger.children[1].remove();
    };
    for (let i = 0; i < 13; i++) adiciona();
    if (!reduz) setInterval(adiciona, 1300);
  }

  function desenhaMini(m, t) {
    m.prog = reduz ? 1 : Math.min(1, m.prog + 0.015);
    if (m.tipo === 'ewma') miniEwma(m.c, t);
    else if (m.tipo === 'chuva') miniChuva(m.c, t, m.prog);
    else miniArvore(m.c, reduz ? 1300 : t);
  }

  /* ---------- loop principal ---------- */
  function redimensiona() {
    redimGrade(); redimPid(); redimTrend();
    minis.forEach((m) => { m.c = prepara(m.el); });
  }
  redimensiona();
  passoTrend();
  let ultimoTrend = 0;
  function quadro(t) {
    desenhaGrade();
    desenhaPid(t);
    if (t - ultimoTrend > 450) { passoTrend(); ultimoTrend = t; }
    desenhaTrend();
    minis.forEach((m) => { if (m.visivel) desenhaMini(m, t); });
    if (!reduz) requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
  let rTimer; window.addEventListener('resize', () => { clearTimeout(rTimer); rTimer = setTimeout(redimensiona, 150); });

  /* ---------- revelar no scroll + contadores ---------- */
  const conta = (el) => {
    const alvo = parseFloat(el.dataset.alvo), casas = +(el.dataset.casas || 0), ini = performance.now(), dur = 1400;
    const passo = (agora) => {
      const k = Math.min(1, (agora - ini) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = (alvo * e).toFixed(casas).replace('.', ',');
      if (k < 1) requestAnimationFrame(passo);
    };
    reduz ? (el.textContent = alvo.toFixed(casas).replace('.', ',')) : requestAnimationFrame(passo);
  };
  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('visivel');
      $$('.conta', en.target).forEach(conta);
      obs.unobserve(en.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.revela').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; obs.observe(el); });
  const obsMini = new IntersectionObserver((en) => en.forEach((e) => { const m = minis.find((x) => x.el === e.target); if (!m) return; m.visivel = e.isIntersecting; if (m.visivel) desenhaMini(m, performance.now()); }), { threshold: 0.1 });
  minis.forEach((m) => obsMini.observe(m.el));

  /* ---------- linha do histórico acompanha o scroll ---------- */
  const eventos = $('#eventos');
  const atualizaHistorico = () => {
    const r = eventos.getBoundingClientRect();
    const k = Math.min(1, Math.max(0, (window.innerHeight * 0.7 - r.top) / r.height));
    eventos.style.setProperty('--progresso', k.toFixed(3));
  };
  window.addEventListener('scroll', atualizaHistorico, { passive: true }); atualizaHistorico();

  /* ---------- filtros ---------- */
  $$('.filtro').forEach((b) => b.addEventListener('click', () => {
    $$('.filtro').forEach((x) => { x.classList.toggle('ativo', x === b); x.setAttribute('aria-selected', x === b); });
    const f = b.dataset.filtro;
    $$('.unidade').forEach((u) => {
      const mostra = f === 'todos' || u.dataset.area.split(' ').includes(f);
      u.classList.toggle('oculta', !mostra);
      if (mostra) { u.classList.remove('visivel'); requestAnimationFrame(() => u.classList.add('visivel')); }
    });
    minis.forEach((m) => { m.c = prepara(m.el); });
  }));

  /* ---------- cards: inclinação 3D + brilho ---------- */
  if (!reduz && matchMedia('(hover: hover)').matches) {
    $$('.unidade').forEach((u) => {
      u.addEventListener('pointermove', (e) => {
        const r = u.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        u.style.setProperty('--mx', `${x * 100}%`); u.style.setProperty('--my', `${y * 100}%`);
        u.style.transform = `perspective(1200px) rotateX(${(0.5 - y) * 4}deg) rotateY(${(x - 0.5) * 5}deg) translateY(-4px)`;
      });
      u.addEventListener('pointerleave', () => { u.style.transform = ''; });
    });

    /* botões magnéticos */
    $$('.magnet').forEach((b) => {
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });

    /* mira */
    const mira = $('#mira');
    let mx = 0, my = 0, cx = 0, cy = 0;
    window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; mira.classList.add('ativa'); });
    document.addEventListener('pointerleave', () => mira.classList.remove('ativa'));
    $$('a, button').forEach((el) => { el.addEventListener('pointerenter', () => mira.classList.add('sobre')); el.addEventListener('pointerleave', () => mira.classList.remove('sobre')); });
    (function segue() { cx += (mx - cx) * 0.22; cy += (my - cy) * 0.22; mira.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(segue); })();
  }

  /* ---------- copiar e-mail ---------- */
  $$('[data-copiar]').forEach((b) => b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copiar);
      b.textContent = 'COPIADO'; b.dataset.ok = '';
      $('#aviso-copia').textContent = 'E-mail copiado.';
      setTimeout(() => { b.textContent = 'COPIAR'; delete b.dataset.ok; }, 2000);
    } catch (e) { location.href = 'mailto:' + b.dataset.copiar; }
  }));

  rodaBoot();
})();
