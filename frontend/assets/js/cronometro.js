/* Página Cronômetro.
   Depende de: dashboard-utils.js (formatMinutos), cronometro-utils.js, api.js, icones-materias.js, ui.js
   A sessão vive só na memória da página: fechar ou recarregar perde o tempo (decisão do usuário). */
(function () {
  const $ = (id) => document.getElementById(id);
  const TITULO = 'Estudos · Cronômetro';

  // fase: 'parado' | 'rodando' | 'pausado'
  const estado = { materias: [], materiaId: null, fase: 'parado', acumuladoMs: 0, inicioTrecho: null, inicioSessao: null };
  let saindo = false; // o usuário já confirmou sair pela barra de navegação

  const decorrido = () => decorridoMs(estado, Date.now());
  const emSessao = () => estado.fase !== 'parado';
  const materiaAtual = () => estado.materias.find((m) => m.id === estado.materiaId) || null;

  // ---------- tela ----------
  function tick() {
    const texto = formatarRelogio(decorrido());
    $('relogio').textContent = texto;
    document.title = emSessao() ? `${texto} · Cronômetro` : TITULO;
  }

  function atualizarTela() {
    const { fase } = estado;
    $('btn-iniciar').hidden = fase !== 'parado';
    $('btn-iniciar').disabled = !materiaAtual();
    $('btn-pausar').hidden = fase === 'parado';
    $('btn-pausar').textContent = fase === 'pausado' ? 'Retomar' : 'Pausar';
    $('btn-finalizar').hidden = fase === 'parado';
    $('btn-cancelar').hidden = fase === 'parado';
    $('btn-materia').disabled = fase !== 'parado' || !estado.materias.length;
    $('mostrador').classList.toggle('crono__mostrador--pausado', fase === 'pausado');
    $('mostrador').classList.toggle('crono__mostrador--rodando', fase === 'rodando');
    $('estado-texto').textContent = fase === 'pausado' ? 'Pausado' : '';
    const m = materiaAtual();
    $('materia-selo').replaceChildren(seloMateria(m || { cor: 'var(--muted)' }));
    $('materia-nome').textContent = m ? m.nome : 'Escolha a matéria';
    tick();
  }

  function abrirEscolha() {
    $('lista-materias').replaceChildren(...estado.materias.map((m) => {
      const atual = m.id === estado.materiaId;
      return el('li', {}, el('button', {
        class: 'escolha__item', type: 'button', style: `--cor:${m.cor}`, 'aria-pressed': String(atual), autofocus: atual,
        onclick: () => { estado.materiaId = m.id; $('dlg-materia').close(); atualizarTela(); },
      }, seloMateria(m),
      el('span', { class: 'escolha__texto' },
        el('span', { class: 'escolha__nome' }, m.nome),
        el('span', { class: 'escolha__tempo' }, `${formatMinutos(m.minutosTotais)} estudadas`)),
      atual ? icone('check') : null));
    }));
    $('dlg-materia').showModal();
  }

  function mostrarHoje(minutos) {
    $('hoje').textContent = `Hoje: ${formatMinutos(minutos)} estudadas`;
  }

  // ---------- carregamento ----------
  async function carregarHoje() {
    const r = await apiFetch(`/api/sessoes/resumo?data=${dataLocalISO(new Date())}`);
    mostrarHoje(r.minutos);
  }

  async function carregar() {
    $('painel-erro').replaceChildren();
    try {
      const [materias] = await Promise.all([apiFetch('/api/materias?status=cursando'), carregarHoje()]);
      estado.materias = materias.slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
      const primeira = $('area').hidden;
      $('area').hidden = false;
      if (primeira) animarEntrada(document.querySelectorAll('.crono__materia, .crono__mostrador, .crono__controles'));
      $('painel-vazio').hidden = estado.materias.length > 0;
      atualizarTela();
    } catch (e) {
      $('area').hidden = true;
      $('painel-vazio').hidden = true;
      $('painel-erro').replaceChildren(el('div', { class: 'estado estado--erro' }, icone('alerta'), el('p', {}, e.message),
        el('button', { class: 'btn', type: 'button', onclick: carregar }, 'Tentar de novo')));
    }
  }

  // ---------- controles ----------
  function iniciar() {
    if (!materiaAtual()) return;
    Object.assign(estado, { fase: 'rodando', acumuladoMs: 0, inicioTrecho: Date.now(), inicioSessao: new Date() });
    atualizarTela();
  }

  function pausar() {
    if (estado.fase !== 'rodando') return;
    Object.assign(estado, { fase: 'pausado', acumuladoMs: decorrido(), inicioTrecho: null });
    atualizarTela();
  }

  function retomar() {
    Object.assign(estado, { fase: 'rodando', inicioTrecho: Date.now() });
    atualizarTela();
  }

  function zerar() {
    Object.assign(estado, { fase: 'parado', acumuladoMs: 0, inicioTrecho: null, inicioSessao: null });
    atualizarTela();
  }

  function finalizar() {
    pausar();
    const minutos = arredondarMinutos(decorrido());
    $('resumo-titulo').textContent = `Sessão de ${materiaAtual().nome}`;
    $('resumo-tempo').textContent = formatMinutos(minutos);
    $('resumo-aviso').hidden = minutos > 0;
    $('resumo-erro').hidden = true;
    $('btn-salvar').disabled = minutos === 0;
    $('dlg-resumo').showModal();
  }

  async function salvar() {
    const m = materiaAtual();
    const minutos = arredondarMinutos(decorrido());
    const dlg = $('dlg-resumo');
    const travar = (sim) => {
      // Enquanto salva, o resumo não fecha: senão o usuário retomaria e o fim do salvamento zeraria o tempo novo.
      dlg.toggleAttribute('data-travado', sim);
      for (const id of ['btn-salvar', 'btn-continuar', 'btn-descartar']) $(id).disabled = sim;
    };
    $('resumo-erro').hidden = true;
    travar(true);
    try {
      await apiFetch('/api/sessoes', {
        method: 'POST',
        body: { materiaId: m.id, inicio: dataHoraLocalISO(estado.inicioSessao), minutos },
      });
      travar(false);
      dlg.close();
      m.minutosTotais += minutos;
      zerar();
      toast(`${formatMinutos(minutos)} salvos em ${m.nome}.`);
      carregarHoje().catch(() => {}); // o total do dia é só informativo
    } catch (e) {
      // o resumo continua aberto e o tempo não se perde; a mensagem fica dentro do painel (o toast ficaria atrás dele)
      travar(false);
      $('resumo-erro').textContent = e.message;
      $('resumo-erro').hidden = false;
    }
  }

  async function descartar(tituloConfirmacao) {
    const sim = await confirmar({
      titulo: tituloConfirmacao, texto: 'O tempo desta sessão será perdido.', botao: 'Descartar', perigo: true,
    });
    if (!sim) return;
    $('dlg-resumo').close();
    zerar();
  }

  // ---------- eventos ----------
  $('btn-materia').addEventListener('click', abrirEscolha);
  $('btn-iniciar').addEventListener('click', iniciar);
  $('btn-pausar').addEventListener('click', () => (estado.fase === 'rodando' ? pausar() : retomar()));
  $('btn-finalizar').addEventListener('click', finalizar);
  $('btn-cancelar').addEventListener('click', () => descartar('Cancelar sessão?'));
  $('btn-continuar').addEventListener('click', () => $('dlg-resumo').close());
  $('btn-salvar').addEventListener('click', salvar);
  $('btn-descartar').addEventListener('click', () => descartar('Descartar sessão?'));
  ligarDialogs();

  // Sair da página com sessão em andamento: o navegador pede confirmação (texto padrão dele).
  window.addEventListener('beforeunload', (e) => {
    if (!emSessao() || saindo) return;
    e.preventDefault();
    e.returnValue = '';
  });
  // O iPhone ignora o beforeunload: a própria barra de navegação pergunta antes de sair.
  document.querySelectorAll('.dock a').forEach((a) => {
    if (a.getAttribute('href') === '#') return;
    a.addEventListener('click', async (e) => {
      if (!emSessao()) return;
      e.preventDefault();
      const sim = await confirmar({
        titulo: 'Sair do cronômetro?', texto: 'O tempo desta sessão será perdido.', botao: 'Sair', perigo: true,
      });
      if (!sim) return;
      saindo = true;
      location.href = a.href;
    });
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tick(); });
  setInterval(tick, 250);

  carregar();
})();
