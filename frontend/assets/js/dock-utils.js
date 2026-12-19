/* Contas do Dock (sem DOM), com base no Dock do React Bits: tamanho de cada ícone e a mola que o anima. */
(function (root) {
  const MOLA = { massa: 0.1, rigidez: 150, amortecimento: 12 };

  // distancia = px entre o mouse e o centro do ícone em repouso; null = mouse fora do Dock.
  function tamanhoIcone(distancia, base, pico, alcance) {
    const d = distancia === null ? 1 : Math.abs(distancia) / alcance;
    return d >= 1 ? base : base + (pico - base) * Math.cos((d * Math.PI) / 2) ** 2;
  }

  // Um quadro da mola. Devolve { tamanho, velocidade }; perto o bastante do alvo, para exatamente nele.
  function passoMola({ tamanho, velocidade }, alvo, dt) {
    const tempo = Math.min(1 / 30, dt); // aba que ficou em segundo plano não dá um salto
    const passos = Math.max(1, Math.ceil(tempo * 240));
    const h = tempo / passos;
    const k = MOLA.rigidez / MOLA.massa;
    const c = MOLA.amortecimento / MOLA.massa;
    for (let i = 0; i < passos; i++) {
      velocidade = (velocidade + h * k * (alvo - tamanho)) / (1 + h * c + h * h * k);
      tamanho += velocidade * h;
    }
    if (Math.abs(velocidade) < 0.01 && Math.abs(alvo - tamanho) < 0.01) return { tamanho: alvo, velocidade: 0 };
    return { tamanho, velocidade };
  }

  const api = { tamanhoIcone, passoMola };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
