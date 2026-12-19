/* Dock (menu principal). O visual fica em style.css; aqui só o crescimento dos ícones perto do mouse.
   Só no computador, com mouse: no toque ou com "reduzir movimento" o Dock fica parado.
   Depende de: dock-utils.js */
(function () {
  const dock = document.querySelector('.dock');
  if (!dock) return;
  const ATIVO = window.matchMedia(
    '(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const PICO = 1.42; // ícone sob o mouse, em relação ao tamanho de repouso
  const ALCANCE = 150;

  const itens = [...dock.querySelectorAll('.dock__item')].map((no) => ({ no, tamanho: 0, velocidade: 0 }));
  let mouseX = null;
  let quadro = 0;
  let ultimo = 0;

  const medida = (nome) => parseFloat(getComputedStyle(dock).getPropertyValue(nome));

  function desenhar(agora) {
    quadro = 0;
    if (!ATIVO.matches) return;
    const dt = Math.max(0.001, (agora - ultimo) / 1000);
    ultimo = agora;
    const base = medida('--dock-base');
    const vao = medida('--dock-vao');
    const caixa = dock.getBoundingClientRect();
    const centro = caixa.left + caixa.width / 2;
    // Distâncias pela posição de repouso: medir os ícones já crescidos faria o Dock tremer.
    const meio = (i) => centro + (i - (itens.length - 1) / 2) * (base + vao);
    const focado = itens.findIndex((i) => i.no.matches(':focus-visible'));
    const foco = mouseX !== null ? mouseX : (focado >= 0 ? meio(focado) : null);
    let mexendo = false;
    itens.forEach((item, i) => {
      const alvo = tamanhoIcone(foco === null ? null : foco - meio(i), base, base * PICO, ALCANCE);
      Object.assign(item, passoMola({ tamanho: item.tamanho || base, velocidade: item.velocidade }, alvo, dt));
      if (item.tamanho !== alvo) mexendo = true;
      item.no.style.setProperty('--tamanho', `${item.tamanho.toFixed(2)}px`);
      item.no.style.setProperty('--escala', (item.tamanho / base).toFixed(4));
    });
    if (mexendo) quadro = requestAnimationFrame(desenhar);
  }

  function acordar() {
    if (quadro || !ATIVO.matches) return;
    ultimo = performance.now();
    quadro = requestAnimationFrame(desenhar);
  }

  function repouso() {
    cancelAnimationFrame(quadro);
    quadro = 0;
    mouseX = null;
    for (const item of itens) {
      Object.assign(item, { tamanho: 0, velocidade: 0 });
      item.no.style.removeProperty('--tamanho');
      item.no.style.removeProperty('--escala');
    }
  }

  dock.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mouseX = e.clientX;
    acordar();
  });
  dock.addEventListener('pointerleave', () => { mouseX = null; acordar(); });
  dock.addEventListener('focusin', acordar);
  dock.addEventListener('focusout', acordar);
  ATIVO.addEventListener('change', repouso);
})();
