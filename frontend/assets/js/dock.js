/* Dock (menu principal). O visual fica em style.css; aqui, o crescimento dos ícones perto do mouse ou do dedo
   e, no toque, escolher deslizando: o ícone sob o dedo mostra o nome e abre ao soltar.
   No celular o Dock fica escondido: este script cria o botão que o mostra e esconde.
   Com "reduzir movimento" os ícones não crescem. Depende de: dock-utils.js */
(function () {
  const dock = document.querySelector('.dock');
  if (!dock) return;
  const ANIMA = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const COMPUTADOR = window.matchMedia('(min-width: 900px)');

  const todos = [...dock.querySelectorAll('.dock__item')].map((no) => ({ no, tamanho: 0, velocidade: 0 }));
  const visiveis = () => todos.filter((i) => i.no.offsetParent !== null || i.no.offsetWidth > 0);
  let ponteiroX = null;
  let quadro = 0;
  let ultimo = 0;

  function medidas(itens) {
    const base = parseFloat(getComputedStyle(itens[0].no.querySelector('.dock__tile')).width);
    const vao = parseFloat(getComputedStyle(dock).columnGap);
    const caixa = dock.getBoundingClientRect();
    const centro = caixa.left + caixa.width / 2;
    // Centros em repouso: medir os ícones já crescidos faria o Dock tremer.
    return { base, meio: (i) => centro + (i - (itens.length - 1) / 2) * (base + vao) };
  }

  function desenhar(agora) {
    quadro = 0;
    const itens = visiveis();
    if (!ANIMA.matches || !itens.length) return;
    const dt = Math.max(0.001, (agora - ultimo) / 1000);
    ultimo = agora;
    const { base, meio } = medidas(itens);
    const pico = base * (COMPUTADOR.matches ? 1.42 : 1.3); // menor no celular para caber na tela
    const alcance = COMPUTADOR.matches ? 150 : 110;
    const focado = itens.findIndex((i) => i.no.matches(':focus-visible'));
    const foco = ponteiroX !== null ? ponteiroX : (focado >= 0 ? meio(focado) : null);
    let mexendo = false;
    itens.forEach((item, i) => {
      const alvo = tamanhoIcone(foco === null ? null : foco - meio(i), base, pico, alcance);
      Object.assign(item, passoMola({ tamanho: item.tamanho || base, velocidade: item.velocidade }, alvo, dt));
      if (item.tamanho !== alvo) mexendo = true;
      item.no.style.setProperty('--tamanho', `${item.tamanho.toFixed(2)}px`);
      item.no.style.setProperty('--escala', (item.tamanho / base).toFixed(4));
    });
    if (mexendo) quadro = requestAnimationFrame(desenhar);
  }

  function acordar() {
    if (quadro || !ANIMA.matches) return;
    ultimo = performance.now();
    quadro = requestAnimationFrame(desenhar);
  }

  // Volta tudo ao CSS (mudou o tamanho da tela ou a preferência de movimento).
  function repouso() {
    cancelAnimationFrame(quadro);
    quadro = 0;
    ponteiroX = null;
    apontar(null);
    for (const item of todos) {
      Object.assign(item, { tamanho: 0, velocidade: 0 });
      item.no.style.removeProperty('--tamanho');
      item.no.style.removeProperty('--escala');
    }
  }

  function apontar(no) {
    for (const i of todos) i.no.classList.toggle('apontado', i.no === no);
  }

  // ---------- toque ----------
  let toque = null; // { id }
  let ignorarCliqueAte = 0;

  // Item mais perto do dedo; null se ele saiu do Dock (soltar ali cancela).
  function itemSob(x, y) {
    const c = dock.getBoundingClientRect();
    if (x < c.left || x > c.right || y < c.top - 30 || y > c.bottom + 30) return null;
    const dist = (i) => { const r = i.no.getBoundingClientRect(); return Math.abs(x - (r.left + r.width / 2)); };
    return visiveis().reduce((a, b) => (dist(b) < dist(a) ? b : a)).no;
  }

  function soltar() {
    toque = null;
    ponteiroX = null;
    apontar(null);
    acordar();
  }

  dock.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || toque) return;
    toque = { id: e.pointerId };
    dock.setPointerCapture(e.pointerId); // o dedo pode sair do ícone (ou do Dock) sem perder o gesto
    ponteiroX = e.clientX;
    apontar(itemSob(e.clientX, e.clientY));
    acordar();
  });
  dock.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') {
      if (!toque || e.pointerId !== toque.id) return;
      const alvo = itemSob(e.clientX, e.clientY);
      apontar(alvo);
      ponteiroX = alvo ? e.clientX : null;
    } else {
      ponteiroX = e.clientX;
    }
    acordar();
  });
  dock.addEventListener('pointerup', (e) => {
    if (!toque || e.pointerId !== toque.id) return;
    const alvo = itemSob(e.clientX, e.clientY);
    soltar();
    // Abre aqui, e não no clique do navegador: depois de deslizar ele pode não vir, ou vir no ícone errado.
    ignorarCliqueAte = performance.now() + 500;
    if (alvo) alvo.click();
  });
  dock.addEventListener('pointercancel', (e) => { if (toque && e.pointerId === toque.id) soltar(); });
  dock.addEventListener('click', (e) => {
    // isTrusted: clique do próprio navegador, repetido depois do nosso alvo.click()
    if (e.isTrusted && performance.now() < ignorarCliqueAte) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  dock.addEventListener('contextmenu', (e) => { if (toque) e.preventDefault(); });

  dock.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    ponteiroX = null;
    acordar();
  });
  dock.addEventListener('focusin', acordar);
  dock.addEventListener('focusout', acordar);
  ANIMA.addEventListener('change', repouso);
  window.addEventListener('resize', repouso);

  // ---------- celular: botão que mostra e esconde o Dock ----------
  const pagina = document.body;
  dock.id = dock.id || 'menu-principal';
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'dock-botao';
  botao.setAttribute('aria-controls', dock.id);
  botao.innerHTML = '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/></svg>';
  const fundo = document.createElement('div');
  fundo.className = 'dock-fundo';
  dock.before(fundo, botao);

  const aberto = () => pagina.classList.contains('dock-aberto');
  function mostrar(sim) {
    pagina.classList.toggle('dock-aberto', sim);
    botao.setAttribute('aria-expanded', String(sim));
    botao.setAttribute('aria-label', sim ? 'Fechar menu' : 'Abrir menu');
  }
  mostrar(false);
  botao.addEventListener('click', () => mostrar(!aberto()));
  fundo.addEventListener('click', () => mostrar(false));
  dock.addEventListener('click', (e) => { if (e.target.closest('a')) mostrar(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && aberto()) { mostrar(false); botao.focus(); }
  });
  // Tab para fora do menu fecha, para o foco não ficar atrás do fundo escuro
  dock.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !dock.contains(e.relatedTarget) && e.relatedTarget !== botao) mostrar(false);
  });
  COMPUTADOR.addEventListener('change', () => mostrar(false));

  window.addEventListener('pageshow', () => { repouso(); mostrar(false); }); // voltar pelo histórico não deixa um ícone crescido
})();
