/* Ícones que podem ser escolhidos para uma matéria. Os ids são os mesmos de ICONES em backend/rotas/materias.py.
   Expõe ICONES_MATERIA, GRUPOS_ICONES, idIcone(id), iconeMateria(id) e seloMateria(materia). */
(function (root) {
  const ICONES_MATERIA = {
    codigo: { nome: 'Código', svg: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>' },
    terminal: { nome: 'Terminal', svg: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 9 3 3-3 3M12 15h5"/>' },
    chip: { nome: 'Processador', svg: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>' },
    banco: { nome: 'Banco de dados', svg: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>' },
    rede: { nome: 'Redes', svg: '<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M12 8v4M5 16v-4h14v4"/>' },
    robo: { nome: 'Inteligência artificial', svg: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 13v2M15 13v2M1 13v3M23 13v3"/><circle cx="12" cy="3" r="1"/>' },
    seguranca: { nome: 'Segurança', svg: '<path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>' },
    arvore: { nome: 'Estrutura de dados', svg: '<circle cx="12" cy="4" r="2.2"/><circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="12" r="2.2"/><circle cx="3" cy="20" r="2"/><circle cx="10" cy="20" r="2"/><path d="m10.6 5.8-3.2 4.4M13.4 5.8l3.2 4.4M5.2 14l-1.5 4.1M7 14l2.2 4.2"/>' },
    soma: { nome: 'Somatório', svg: '<path d="M18 7V4H6l7 8-7 8h12v-3"/>' },
    integral: { nome: 'Integral', svg: '<path d="M17 5.5C17 3.8 16 3 14.8 3 12.5 3 12 6 12 12s-.5 9-2.8 9C8 21 7 20.2 7 18.5"/>' },
    pi: { nome: 'Pi', svg: '<path d="M4 7.5C5 6 6 5.5 7.5 5.5H20M9 5.5c0 6-.8 10-3 13M15.5 5.5V15c0 2.4 1 3.5 3.5 3"/>' },
    grafico: { nome: 'Função', svg: '<path d="M4 3v17h17"/><path d="M7 16c3 0 4-9 7-9 2 0 2.5 4 6 4"/>' },
    matriz: { nome: 'Matriz', svg: '<path d="M7 3H4v18h3M17 3h3v18h-3"/><path d="M9 8h.01M15 8h.01M9 12h.01M15 12h.01M9 16h.01M15 16h.01" stroke-width="2.6"/>' },
    geometria: { nome: 'Geometria', svg: '<path d="M4 3v17h17z"/><path d="M8.5 12.5V16H12M4 16h4.5" />' },
    probabilidade: { nome: 'Probabilidade', svg: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" stroke-width="2.8"/>' },
    atomo: { nome: 'Física', svg: '<circle cx="12" cy="12" r="1.2"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>' },
    quimica: { nome: 'Química', svg: '<path d="M9 2h6M10 2v7L4.5 18.500A2.3 2.3 0 0 0 6.5 22h11a2.3 2.3 0 0 0 2-3.500L14 9V2"/><path d="M7.5 15h9"/>' },
    microscopio: { nome: 'Microscópio', svg: '<path d="M6 18h8M3 22h18M14 22a7 7 0 1 0 0-14h-1"/><path d="M9 14h2M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2zM12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3"/>' },
    dna: { nome: 'Biologia', svg: '<path d="M7 2c0 7 10 7 10 10S7 15 7 22M17 2c0 7-10 7-10 10s10 3 10 10"/><path d="M8 4.500h8M8 19.500h8"/>' },
    ima: { nome: 'Eletromagnetismo', svg: '<path d="M4 3h5v9a3 3 0 0 0 6 0V3h5v9a8 8 0 0 1-16 0zM4 8h5M15 8h5"/>' },
    foguete: { nome: 'Foguete', svg: '<path d="M12 2c3.5 2.5 5 6 5 10l-2 4H9l-2-4c0-4 1.5-7.5 5-10z"/><circle cx="12" cy="9" r="1.8"/><path d="m7 12-3 3v4l4-2.500M17 12l3 3v4l-4-2.500M12 19v3"/>' },
    livro: { nome: 'Livro', svg: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
    idiomas: { nome: 'Idiomas', svg: '<path d="M3 5h11M8.5 3v2M12 5c-1 4-4.5 7.5-8.5 9M5.5 9c1.5 2.5 3.5 4 6.5 5"/><path d="m12 21 4.5-10L21 21M13.5 18h6"/>' },
    lampada: { nome: 'Ideias', svg: '<path d="M9 18h6M10 22h4"/><path d="M8.5 15c-1.8-1.3-3-3.2-3-5.500a6.5 6.5 0 0 1 13 0c0 2.3-1.2 4.2-3 5.500z"/>' },
  };

  const GRUPOS_ICONES = [
    { nome: 'Computação', icones: ['codigo', 'terminal', 'chip', 'banco', 'rede', 'robo', 'seguranca', 'arvore'] },
    { nome: 'Matemática', icones: ['soma', 'integral', 'pi', 'grafico', 'matriz', 'geometria', 'probabilidade'] },
    { nome: 'Ciência', icones: ['atomo', 'quimica', 'microscopio', 'dna', 'ima', 'foguete'] },
    { nome: 'Gerais', icones: ['livro', 'idiomas', 'lampada'] },
  ];

  const idIcone = (id) => (typeof id === 'string' && Object.hasOwn(ICONES_MATERIA, id) ? id : 'livro');

  function iconeMateria(id) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icone');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = ICONES_MATERIA[idIcone(id)].svg; // constantes internas, nunca dados do usuário
    return svg;
  }

  // Quadradinho com o ícone na cor da matéria. materia: { cor, icone }
  function seloMateria(materia, classe = '') {
    const s = document.createElement('span');
    s.className = `selo-materia${classe ? ` ${classe}` : ''}`;
    s.style.setProperty('--cor', materia.cor);
    s.append(iconeMateria(materia.icone));
    return s;
  }

  const api = { ICONES_MATERIA, GRUPOS_ICONES, idIcone, iconeMateria, seloMateria };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
