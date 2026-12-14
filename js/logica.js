/*
 * Regras do Esquema de Pirâmide, sem nada de interface.
 * Funciona no navegador (window.Logica) e no Node (require), para testes.
 */
(function (raiz) {
  "use strict";

  const NIVEL_MAX = 15;
  const CHECKPOINTS = [6, 9, 12];
  const MIN_JOGADORES = 2;
  const MAX_JOGADORES = 6;
  const AJUDAS = ["universitarios", "cinquenta", "pulo"];

  function embaralhar(lista, rnd) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function novoJogador(id, nome, avatar) {
    return {
      id,
      nome,
      avatar,
      nivel: 1,
      checkpoint: 0,
      ajudas: { universitarios: true, cinquenta: true, pulo: true },
      acertos: 0,
      erros: 0,
      ajudasUsadas: 0,
    };
  }

  /* Agrupa os jogadores por nível, do mais baixo para o mais alto. */
  function montarFila(jogadores) {
    const porNivel = new Map();
    for (const j of jogadores) {
      if (!porNivel.has(j.nivel)) porNivel.set(j.nivel, []);
      porNivel.get(j.nivel).push(j.id);
    }
    return [...porNivel.keys()]
      .sort((a, b) => a - b)
      .map((nivel) => ({ nivel, jogadores: porNivel.get(nivel) }));
  }

  /* Resultado de uma resposta, sem alterar o jogador. */
  function calcularResultado(jogador, acertou) {
    const de = jogador.nivel;
    if (acertou) {
      if (de === NIVEL_MAX) return { de, para: de, tipo: "venceu", checkpointNovo: false };
      const para = de + 1;
      return { de, para, tipo: "subiu", checkpointNovo: CHECKPOINTS.includes(para) };
    }
    const piso = Math.max(jogador.checkpoint, 1);
    const para = Math.max(de - 1, piso);
    if (para === de) {
      return { de, para, tipo: jogador.checkpoint === de ? "travou" : "ficou", checkpointNovo: false };
    }
    return { de, para, tipo: "desceu", checkpointNovo: false };
  }

  /* Aplica o resultado ao jogador (altera o objeto). */
  function aplicarResultado(jogador, resultado, acertou) {
    jogador.nivel = resultado.para;
    if (CHECKPOINTS.includes(jogador.nivel) && jogador.nivel > jogador.checkpoint) {
      jogador.checkpoint = jogador.nivel;
    }
    if (acertou) jogador.acertos++;
    else jogador.erros++;
  }

  /*
   * Sorteia uma pergunta do nível pedido.
   * - nunca repete perguntas desta partida (usadasPartida);
   * - prefere as que não saíram em partidas anteriores (historico);
   * - se o nível acabar, procura no nível mais próximo (um abaixo, um acima...).
   */
  function sortearPergunta(banco, nivel, usadasPartida, historico, rnd) {
    const usadas = new Set(usadasPartida);
    const hist = new Set(historico);
    const ordemNiveis = [nivel];
    for (let d = 1; d < NIVEL_MAX; d++) {
      if (nivel - d >= 1) ordemNiveis.push(nivel - d);
      if (nivel + d <= NIVEL_MAX) ordemNiveis.push(nivel + d);
    }
    for (const n of ordemNiveis) {
      const livres = banco.filter((p) => p.nivel === n && !usadas.has(p.id));
      if (!livres.length) continue;
      const ineditas = livres.filter((p) => !hist.has(p.id));
      const pool = ineditas.length ? ineditas : livres;
      return pool[Math.floor(rnd() * pool.length)];
    }
    return null;
  }

  /* Duas alternativas erradas para o 50/50 (índices da pergunta original). */
  function escolherCinquenta(pergunta, rnd) {
    const erradas = [0, 1, 2, 3].filter((i) => i !== pergunta.correta);
    return embaralhar(erradas, rnd).slice(0, 2).sort();
  }

  /* Ordem de exibição das alternativas (índices da pergunta original). */
  function ordemAlternativas(rnd) {
    return embaralhar([0, 1, 2, 3], rnd);
  }

  /* Classificação: nível mais alto primeiro; empate: menos ajudas usadas. */
  function classificar(jogadores, vencedorId) {
    return jogadores.slice().sort((a, b) => {
      if (a.id === vencedorId) return -1;
      if (b.id === vencedorId) return 1;
      if (b.nivel !== a.nivel) return b.nivel - a.nivel;
      return a.ajudasUsadas - b.ajudasUsadas;
    });
  }

  const Logica = {
    NIVEL_MAX,
    CHECKPOINTS,
    MIN_JOGADORES,
    MAX_JOGADORES,
    AJUDAS,
    embaralhar,
    novoJogador,
    montarFila,
    calcularResultado,
    aplicarResultado,
    sortearPergunta,
    escolherCinquenta,
    ordemAlternativas,
    classificar,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = Logica;
  else raiz.Logica = Logica;
})(typeof window !== "undefined" ? window : globalThis);
