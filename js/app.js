/* ESQUEMA DE PIRÂMIDE · ACULTURADOS: telas e fluxo da partida. */
(function () {
  "use strict";

  const L = window.Logica;
  const BANCO = window.PERGUNTAS || [];
  const POR_ID = new Map(BANCO.map((p) => [p.id, p]));
  const CHAVE_PARTIDA = "edp-partida-v1";
  const CHAVE_HISTORICO = "edp-historico-v1";
  const NUM_AVATARES = 9;

  const tela = document.getElementById("tela");
  const camada = document.getElementById("camada");
  const fundo = document.getElementById("fundo");

  /* Estado global. jogo e vez são salvos no navegador durante a partida. */
  const E = {
    tela: "inicio",
    cadastro: { jogadores: [], selecionado: null, aviso: "" },
    regraPagina: 0,
    voltarPara: null,
    jogo: null,
    vez: null,
    selecao: null,
    final: null,
  };

  let ocupado = false;

  /* ================= Utilidades ================= */

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function semente(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function aleatorioFixo(seed) {
    let a = seed || 1;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const P = (id) => POR_ID.get(id);
  const J = (id) => E.jogo.jogadores.find((j) => j.id === id);
  const nomes = (ids) => {
    const n = ids.map((id) => J(id).nome);
    return n.length <= 1 ? n.join("") : n.slice(0, -1).join(", ") + " E " + n[n.length - 1];
  };
  const LETRAS = ["A", "B", "C", "D"];

  function ajustarEscala() {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    document.documentElement.style.setProperty("--escala", s);
  }

  /* ================= Peças visuais ================= */

  /* Letras recortadas de revista. */
  function recorte(texto, opts = {}) {
    const rnd = aleatorioFixo(semente(texto + (opts.seed || "")));
    const cores = opts.cores || ["c-verde", "c-azul", "c-branco", "c-preto", "c-verde", "c-azul"];
    const fontes = ["f1", "f2", "f3", "f1", "f4", "f2"];
    const atraso = opts.atraso || 0;
    const passo = opts.passo == null ? 0.045 : opts.passo;
    let html = "";
    let i = 0;
    for (const ch of texto) {
      if (ch === " ") {
        html += '<span class="espaco"></span>';
        continue;
      }
      const cor = cores[Math.floor(rnd() * cores.length)];
      const fonte = fontes[Math.floor(rnd() * fontes.length)];
      const r = (rnd() * 12 - 6).toFixed(1);
      const y = (rnd() * 10 - 5).toFixed(0);
      const escala = (0.9 + rnd() * 0.22).toFixed(2);
      html += `<span class="letra ${cor} ${fonte}" style="--r:${r}deg;--y:${y}px;--d:${(atraso + i * passo).toFixed(2)}s;font-size:${escala}em">${esc(ch)}</span>`;
      i++;
    }
    const tam = opts.tamanho ? ` style="font-size:${opts.tamanho}px"` : "";
    return `<span class="recorte ${opts.classe || ""}"${tam} aria-label="${esc(texto)}">${html}</span>`;
  }

  /* Folha de caderno colada. */
  function folha(o) {
    const fitas = (o.fitas || ["tl", "tr"]).map((f) => `<span class="fita ${f}"></span>`).join("");
    const titulo = o.titulo ? `<div class="titulo-folha">${recorte(o.titulo, { atraso: (o.atraso || 0) + 0.35 })}</div>` : "";
    return `
      <div class="folha-wrap ${o.classe || ""}" style="left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px;--r:${o.r || 0}deg;--atraso:${o.atraso || 0}s">
        ${fitas}
        ${o.alfinete === false ? "" : '<span class="alfinete"></span>'}
        ${titulo}
        <div class="folha" style="${o.estiloFolha || ""}">
          ${o.furos === false ? "" : '<div class="furos"></div>'}
          ${o.conteudo || ""}
        </div>
      </div>`;
  }

  /* Rasga as bordas direita e de baixo de cada folha. */
  function rasgarFolhas(raiz) {
    raiz.querySelectorAll(".folha").forEach((f) => {
      const w = f.offsetWidth;
      const h = f.offsetHeight;
      const rnd = aleatorioFixo(semente(w + "x" + h));
      const pts = ["0px 0px", `${w}px 0px`];
      for (let y = 30; y < h - 20; y += 34) pts.push(`${(w - rnd() * 7).toFixed(1)}px ${y}px`);
      pts.push(`${w - 4}px ${h - 6}px`);
      for (let x = w - 16; x > 10; x -= 16) pts.push(`${x}px ${(h - 2 - rnd() * 14).toFixed(1)}px`);
      pts.push(`0px ${h - 8}px`);
      f.style.clipPath = `polygon(${pts.join(",")})`;
    });
  }

  /* Refaz os traços de caneta no tamanho real do desenho (evita traço quebrado). */
  function ajustarCanetas(raiz) {
    raiz.querySelectorAll('svg[preserveAspectRatio="none"]').forEach((svg) => {
      const w = svg.clientWidth;
      const h = svg.clientHeight;
      const vb = svg.viewBox && svg.viewBox.baseVal;
      if (!w || !h || !vb || !vb.width) return;
      const sx = w / vb.width;
      const sy = h / vb.height;
      svg.querySelectorAll("path").forEach((p) => {
        let k = 0;
        const d = p.getAttribute("d").replace(/-?\d*\.?\d+/g, (n) => {
          const v = parseFloat(n) * (k++ % 2 === 0 ? sx : sy);
          return v.toFixed(1);
        });
        p.setAttribute("d", d);
        p.removeAttribute("vector-effect");
      });
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      svg.removeAttribute("preserveAspectRatio");
    });
  }

  /* Diminui títulos que não cabem na largura indicada em data-caber. */
  function caberTextos(raiz) {
    raiz.querySelectorAll("[data-caber]").forEach((el) => {
      const max = Number(el.dataset.caber);
      const alvo = el.firstElementChild || el;
      let fs = parseFloat(getComputedStyle(el).fontSize);
      let g = 0;
      while (alvo.offsetWidth > max && g++ < 60) {
        fs *= 0.95;
        el.style.fontSize = fs + "px";
      }
    });
  }

  function retocar(raiz) {
    rasgarFolhas(raiz);
    ajustarCanetas(raiz);
    caberTextos(raiz);
  }

  const corAvatar = (n) => (n % 2 === 1 ? "" : "azul");

  function rabiscos() {
    return `<svg class="rabiscos" viewBox="0 0 100 100" aria-hidden="true">
      <path d="M12 17 c0-3 4-4 5-1 c1 4-5 6-7 2 c-3-5 3-10 8-8 c6 2 6 10 1 13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M87 6 l1.6 4.2 4.4.3-3.4 2.9 1.1 4.3-3.7-2.4-3.8 2.4 1.1-4.3-3.4-2.9 4.4-.3z" fill="currentColor"/>
      <path d="M72 14 c1-4 3-6 4-8 M80 15 c-1-4 0-7 1-9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M8 62 l1 2.6 2.8.2-2.2 1.8.7 2.7-2.3-1.5-2.4 1.5.7-2.7-2.2-1.8 2.8-.2z" fill="currentColor"/>
      <path d="M90 70 c3 0 4 4 1 5 c-3 1-5-3-2-5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`;
  }

  function cartao(avatar, o = {}) {
    const n = String(avatar).padStart(2, "0");
    return `<div class="cartao ${corAvatar(avatar)} ${o.classe || ""}" style="--r:${o.r == null ? 0 : o.r}deg;${o.estilo || ""}">
      ${rabiscos()}
      <img src="assets/avatares/avatar-${n}.png" alt="" draggable="false">
    </div>`;
  }

  /* Crédito do desenvolvedor (só na classificação final). */
  function assinatura() {
    return `<a class="assinatura" href="https://www.instagram.com/ydtiggemann/" target="_blank" rel="noopener">
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/>
      <circle cx="12" cy="12" r="4.3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>
      <span>Jogo desenvolvido por: Yuri Tiggemann - @ydtiggemann</span></a>`;
  }

  function adesivo(nome, x, y, largura, r, d) {
    return `<img class="adesivo" src="assets/${nome}" alt="" draggable="false" style="left:${x}px;top:${y}px;width:${largura}px;--r:${r}deg;--d:${d}s">`;
  }

  /* Traços de caneta (SVG com pathLength=1 para a animação de desenho). */
  const svgCirculo = (cor, d = 0, larg = 6) =>
    `<svg class="marca-caneta circulo" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
      <path class="caneta" pathLength="1" style="--d:${d}s;--dur:.7s" stroke="${cor}" stroke-width="${larg}" vector-effect="non-scaling-stroke"
        d="M22 60 C16 26 88 6 150 12 C196 18 200 66 160 86 C118 102 38 98 14 70 C4 50 30 24 74 16"/>
    </svg>`;
  const svgRisco = (cor, d = 0, larg = 7) =>
    `<svg class="marca-caneta risco" viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true">
      <path class="caneta" pathLength="1" style="--d:${d}s;--dur:.35s" stroke="${cor}" stroke-width="${larg}" vector-effect="non-scaling-stroke"
        d="M2 20 C50 8 130 24 198 9"/>
    </svg>`;

  const ICONES = {
    universitarios: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M26 50 V70 C26 82 74 82 74 70 V50 L50 61 Z" fill="#1f5bff" stroke="#0d0d0d" stroke-width="5" stroke-linejoin="round"/>
      <path d="M50 16 L95 37 L50 58 L5 37 Z" fill="#0d0d0d"/>
      <path d="M86 41 V66" stroke="#0d0d0d" stroke-width="5" stroke-linecap="round"/>
      <circle cx="86" cy="71" r="7" fill="#3ddc5a" stroke="#0d0d0d" stroke-width="4"/></svg>`,
    cinquenta: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M46 8 A42 42 0 0 0 46 92 Z" fill="#3ddc5a" stroke="#0d0d0d" stroke-width="5" stroke-linejoin="round"/>
      <path d="M56 8 A42 42 0 0 1 56 92 Z" fill="#1f5bff" stroke="#0d0d0d" stroke-width="5" stroke-linejoin="round"/>
      <text x="30" y="58" text-anchor="middle" font-family="Archivo Black" font-size="21" fill="#0d0d0d">50</text>
      <text x="72" y="58" text-anchor="middle" font-family="Archivo Black" font-size="21" fill="#fff">50</text></svg>`,
    pulo: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="6" y="76" width="30" height="14" fill="#3ddc5a" stroke="#0d0d0d" stroke-width="4"/>
      <rect x="64" y="76" width="30" height="14" fill="#3ddc5a" stroke="#0d0d0d" stroke-width="4"/>
      <path d="M20 68 C20 22 74 14 80 58" fill="none" stroke="#0d0d0d" stroke-width="9" stroke-linecap="round"/>
      <path d="M64 50 L80 64 L92 44" fill="none" stroke="#0d0d0d" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };
  const CADEADO = `<svg class="cadeado" viewBox="0 0 50 50" aria-hidden="true">
      <path d="M15 23 V15 a10 10 0 0 1 20 0 V23" fill="none" stroke="#0d0d0d" stroke-width="5"/>
      <rect x="8" y="21" width="34" height="25" rx="4" fill="#ffd21f" stroke="#0d0d0d" stroke-width="4"/></svg>`;
  const BANDEIRA = `<svg class="bandeira" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 22V3" stroke="#0d0d0d" stroke-width="2.5"/>
      <path d="M6 4h13l-3 4 3 4H6z" fill="#3ddc5a" stroke="#0d0d0d" stroke-width="1.8"/></svg>`;

  const INFO_AJUDA = {
    universitarios: ["UNIVERSITÁRIOS", "Pergunte aos outros jogadores o que eles acham. Eles podem ajudar ou tentar te enganar. Não vale em pergunta de grupo."],
    cinquenta: ["50/50", "Elimina duas alternativas erradas. Sobram a certa e uma errada."],
    pulo: ["PULO", "Troca esta pergunta por outra do mesmo nível. Você não sobe nem desce."],
  };

  const ROTULO = {
    subiu: "SUBIU +1",
    desceu: "DESCEU -1",
    travou: "TRAVOU NO CHECKPOINT",
    ficou: "FICOU NO NÍVEL 1",
    venceu: "CHEGOU AO TOPO",
    acertou: "ACERTOU",
    errou: "ERROU",
  };

  /* ================= Salvamento ================= */

  function salvar() {
    if (!E.jogo) return;
    try {
      localStorage.setItem(CHAVE_PARTIDA, JSON.stringify({ tela: E.tela, jogo: E.jogo, vez: E.vez }));
    } catch (e) { /* armazenamento indisponível: segue sem salvar */ }
  }
  function apagarSalvo() {
    try { localStorage.removeItem(CHAVE_PARTIDA); } catch (e) { /* nada */ }
  }
  function lerSalvo() {
    try {
      const s = JSON.parse(localStorage.getItem(CHAVE_PARTIDA) || "null");
      if (s && s.jogo && s.jogo.jogadores && s.jogo.jogadores.length >= 2) return s;
    } catch (e) { /* salvo corrompido */ }
    return null;
  }
  function lerHistorico() {
    try { return JSON.parse(localStorage.getItem(CHAVE_HISTORICO) || "[]"); } catch (e) { return []; }
  }
  function gravarHistorico(lista) {
    try { localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(lista)); } catch (e) { /* nada */ }
  }

  /* Sorteia e marca a pergunta como usada (na partida e no histórico). */
  function sortear(nivel) {
    let hist = lerHistorico();
    const p = L.sortearPergunta(BANCO, nivel, E.jogo.usadas, hist, Math.random);
    if (!p) return null;
    E.jogo.usadas.push(p.id);
    if (hist.includes(p.id)) {
      // o nível já tinha saído inteiro: recomeça o histórico desse nível
      const doNivel = new Set(BANCO.filter((q) => q.nivel === p.nivel).map((q) => q.id));
      hist = hist.filter((id) => !doNivel.has(id));
    }
    hist.push(p.id);
    gravarHistorico(hist);
    return p;
  }

  /* ================= Troca de telas ================= */

  function irPara(nome, imediato) {
    if (ocupado) return;
    fecharModal();
    const executar = () => {
      E.tela = nome;
      E.selecao = null;
      tela.innerHTML = "";
      render();
      salvar();
      ocupado = false;
    };
    const folhas = tela.querySelectorAll(".folha-wrap");
    if (imediato || !folhas.length) return executar();
    ocupado = true;
    folhas.forEach((f) => f.classList.add("saindo"));
    setTimeout(executar, 260);
  }

  function definirFundo(tipo) {
    fundo.className = tipo;
  }

  function botaoMenu() {
    return '<button class="botao-menu" data-acao="menu">MENU</button>';
  }

  function render() {
    const telas = {
      inicio: telaInicio,
      regras: telaRegras,
      cadastro: telaCadastro,
      piramide: telaPiramide,
      chamada: telaChamada,
      leitura: telaLeitura,
      passa: telaPassa,
      pergunta: telaPergunta,
      guardada: telaGuardada,
      revelacao: telaRevelacao,
      desempate: telaDesempate,
      vitoria: telaVitoria,
      classificacao: telaClassificacao,
    };
    (telas[E.tela] || telaInicio)();
    retocar(tela);
  }

  /* ================= 1. Tela inicial ================= */

  function telaInicio() {
    definirFundo("armarios");
    const temSalvo = !!lerSalvo();
    tela.innerHTML = `
      ${adesivo("logo/c-gotico.png", 120, 90, 230, -12, 0.2)}
      ${adesivo("adesivos/adesivo-rock.png", 1640, 120, 170, 14, 0.5)}
      ${adesivo("adesivos/adesivo-aviao.png", 1450, 700, 300, -10, 0.8)}
      ${adesivo("adesivos/adesivo-estrelas.png", 140, 720, 230, 8, 1.0)}
      <div class="inicio-titulo">
        ${recorte("ESQUEMA DE", { atraso: 0.2, passo: 0.06 })}
        ${recorte("PIRÂMIDE", { atraso: 0.8, passo: 0.07, classe: "linha2" })}
      </div>
      <img class="inicio-logo" src="assets/logo/logo-aculturados.png" alt="Aculturados" draggable="false">
      <div class="inicio-botoes">
        ${temSalvo ? '<button class="botao azul" style="--r:-2deg;--d:1.9s" data-acao="continuar">CONTINUAR PARTIDA</button>' : ""}
        <button class="botao chamativo" style="--r:-2deg;--d:2s" data-acao="jogar">JOGAR</button>
        <button class="botao branco" style="--r:2deg;--d:2.15s" data-acao="regras">COMO JOGAR</button>
      </div>`;
  }

  /* ================= 2. Como jogar ================= */

  const PAGINAS_REGRAS = [
    { t: "O OBJETIVO", p: ["A pirâmide tem 15 níveis e todo mundo começa no nível 1.", "Vence quem acertar primeiro a pergunta do nível 15."] },
    { t: "SOBE E DESCE", p: ["Acertou, sobe um nível. Errou, desce um nível.", "Quanto mais alto, mais difícil a pergunta. Quem está atrás pega perguntas mais fáceis."] },
    { t: "CHECKPOINTS", p: ["Os níveis 6, 9 e 12 são checkpoints.", "Chegou num checkpoint, não desce mais abaixo dele."] },
    { t: "AS RODADAS", p: ["Em cada rodada, todo mundo responde uma pergunta.", "Quem está mais embaixo na pirâmide joga primeiro. O líder joga por último."] },
    { t: "MESMO NÍVEL", p: ["Quem está no mesmo nível responde a mesma pergunta.", "Um de cada vez, sem os outros olharem. As respostas aparecem juntas no final."] },
    { t: "AS AJUDAS", ajudas: true, p: ["Cada ajuda só pode ser usada uma vez na partida inteira."] },
  ];

  function conteudoRegra() {
    const pg = PAGINAS_REGRAS[E.regraPagina];
    const ajudas = pg.ajudas
      ? `<div class="regra-ajudas">${L.AJUDAS.map((a) => `<div class="regra-ajuda"><span class="icone">${ICONES[a]}</span><span><b>${INFO_AJUDA[a][0]}</b><br>${INFO_AJUDA[a][1]}</span></div>`).join("")}</div>`
      : "";
    return `<div class="pagina-regra">
        <h2>${recorte(pg.t, { atraso: 0.1, passo: 0.035 })}</h2>
        ${ajudas}
        ${pg.p.map((t) => `<p>${esc(t)}</p>`).join("")}
      </div>`;
  }

  function telaRegras() {
    definirFundo(E.jogo && E.voltarPara ? "escuro" : "armarios");
    const pontinhos = PAGINAS_REGRAS.map((_, i) => `<span class="${i === E.regraPagina ? "ativo" : ""}"></span>`).join("");
    tela.innerHTML = folha({
      x: 150, y: 110, w: 1620, h: 860, r: -0.8, titulo: "COMO JOGAR", fitas: ["tl", "br"],
      conteudo: `
        <div id="regra-conteudo" style="margin-top:40px">${conteudoRegra()}</div>
        <div style="position:absolute;left:110px;right:70px;bottom:50px;display:flex;align-items:center;justify-content:space-between">
          <button class="botao branco pequeno" data-acao="regras-voltar">VOLTAR</button>
          <div class="pontinhos" id="regra-pontos">${pontinhos}</div>
          <div style="display:flex;gap:26px">
            <button class="botao branco pequeno" data-acao="regra-ant" ${E.regraPagina === 0 ? "disabled" : ""}>ANTERIOR</button>
            <button class="botao pequeno" data-acao="regra-prox" ${E.regraPagina === PAGINAS_REGRAS.length - 1 ? "disabled" : ""}>PRÓXIMA</button>
          </div>
        </div>`,
    });
  }

  function mudarPaginaRegra(delta) {
    const n = E.regraPagina + delta;
    if (n < 0 || n >= PAGINAS_REGRAS.length) return;
    E.regraPagina = n;
    document.getElementById("regra-conteudo").innerHTML = conteudoRegra();
    document.getElementById("regra-pontos").innerHTML = PAGINAS_REGRAS.map((_, i) => `<span class="${i === n ? "ativo" : ""}"></span>`).join("");
    tela.querySelector('[data-acao="regra-ant"]').disabled = n === 0;
    tela.querySelector('[data-acao="regra-prox"]').disabled = n === PAGINAS_REGRAS.length - 1;
  }

  /* ================= 3. Cadastro ================= */

  function telaCadastro() {
    definirFundo("armarios");
    const c = E.cadastro;
    const grade = Array.from({ length: NUM_AVATARES }, (_, i) => {
      const n = i + 1;
      return `<button class="escolha-avatar" data-acao="escolher-avatar" data-avatar="${n}" style="--d:${(0.5 + i * 0.06).toFixed(2)}s">
          ${cartao(n, { r: [-4, 3, -2, 5, -3, 2, -5, 3, -2][i] })}
          <span class="marca"></span>
        </button>`;
    }).join("");
    tela.innerHTML = folha({
      x: 80, y: 100, w: 1760, h: 900, r: -0.5, titulo: "QUEM VAI JOGAR?", fitas: ["tl", "tr", "br"],
      conteudo: `
        <div style="display:flex;gap:80px;margin-top:40px">
          <div class="grade-avatares">${grade}</div>
          <div style="flex:1;display:flex;flex-direction:column;gap:20px">
            <div class="contexto">ESCOLHA UM PERSONAGEM E DIGITE O NOME</div>
            <div style="display:flex;gap:24px;align-items:center">
              <input class="campo-nome" id="campo-nome" maxlength="12" placeholder="NOME" autocomplete="off" spellcheck="false">
              <button class="botao azul pequeno" data-acao="adicionar" style="--r:2deg;--d:.9s">ADICIONAR</button>
            </div>
            <div class="aviso" id="aviso-cadastro"></div>
            <div class="contexto" id="contagem-jogadores"></div>
            <div class="lista-cadastrados" id="lista-cadastrados"></div>
          </div>
        </div>
        <div style="position:absolute;right:70px;bottom:50px;display:flex;gap:36px">
          <button class="botao branco pequeno" data-acao="inicio" style="--d:1s">VOLTAR</button>
          <button class="botao chamativo" id="botao-comecar" data-acao="comecar" style="--d:1.1s">COMEÇAR</button>
        </div>`,
    });
    const campo = document.getElementById("campo-nome");
    campo.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") adicionarJogador();
    });
    campo.addEventListener("input", () => {
      campo.value = campo.value.toUpperCase();
    });
    atualizarCadastro();
  }

  function atualizarCadastro() {
    const c = E.cadastro;
    const usados = new Set(c.jogadores.map((j) => j.avatar));
    tela.querySelectorAll(".escolha-avatar").forEach((b) => {
      const n = Number(b.dataset.avatar);
      b.disabled = usados.has(n) || c.jogadores.length >= L.MAX_JOGADORES;
      const marca = b.querySelector(".marca");
      if (usados.has(n)) {
        marca.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%">
          <path class="caneta" pathLength="1" stroke="#e5383b" stroke-width="7" d="M12 14 C40 40 64 62 88 88"/>
          <path class="caneta" pathLength="1" style="--d:.15s" stroke="#e5383b" stroke-width="7" d="M86 12 C62 40 38 64 14 86"/></svg>`;
      } else if (c.selecionado === n) {
        marca.innerHTML = `<svg viewBox="0 0 200 100" preserveAspectRatio="none" style="width:100%;height:100%;overflow:visible">
          <path class="caneta" pathLength="1" stroke="#0d0d0d" stroke-width="6" vector-effect="non-scaling-stroke"
          d="M22 60 C16 20 88 2 150 8 C196 14 204 70 160 92 C118 108 30 100 10 70 C0 50 30 18 74 10"/></svg>`;
      } else {
        marca.innerHTML = "";
      }
    });
    ajustarCanetas(tela);
    document.getElementById("aviso-cadastro").textContent = c.aviso;
    document.getElementById("contagem-jogadores").textContent = `JOGADORES: ${c.jogadores.length} DE ${L.MAX_JOGADORES}`;
    document.getElementById("lista-cadastrados").innerHTML = c.jogadores
      .map(
        (j, i) => `<div class="cadastrado">
          <button class="remover" data-acao="remover" data-indice="${i}" aria-label="Remover ${esc(j.nome)}">X</button>
          ${cartao(j.avatar, { r: i % 2 ? 3 : -3 })}
          <span class="nome">${esc(j.nome)}</span>
        </div>`
      )
      .join("");
    document.getElementById("botao-comecar").disabled = c.jogadores.length < L.MIN_JOGADORES;
  }

  function adicionarJogador() {
    const c = E.cadastro;
    const campo = document.getElementById("campo-nome");
    const nome = campo.value.trim().replace(/\s+/g, " ").toUpperCase();
    c.aviso = "";
    if (c.jogadores.length >= L.MAX_JOGADORES) c.aviso = "O MÁXIMO É DE 6 JOGADORES.";
    else if (!c.selecionado) c.aviso = "ESCOLHA UM PERSONAGEM.";
    else if (!nome) c.aviso = "DIGITE O NOME DO JOGADOR.";
    else if (c.jogadores.some((j) => j.nome === nome)) c.aviso = "JÁ TEM UM JOGADOR COM ESSE NOME.";
    if (!c.aviso) {
      c.jogadores.push({ nome, avatar: c.selecionado });
      c.selecionado = null;
      campo.value = "";
    }
    atualizarCadastro();
    campo.focus();
  }

  /* ================= Início da partida ================= */

  function novoJogo(lista) {
    const jogadores = lista.map((c, i) => L.novoJogador("j" + (i + 1), c.nome, c.avatar));
    E.jogo = {
      jogadores,
      rodada: 1,
      fila: L.montarFila(jogadores),
      grupoIdx: 0,
      usadas: [],
      movimentos: {},
      ultimo: {},
      inicioRodada: true,
      fimRodada: false,
    };
    E.vez = null;
    E.final = null;
    irPara("piramide");
  }

  function novaVez(ids, nivel, desempate) {
    const p = sortear(nivel);
    const ordem = L.ordemAlternativas(Math.random);
    const resp = {};
    for (const id of ids) {
      resp[id] = { perguntaId: p.id, ordem: ordem.slice(), eliminadas: [], escolha: null, puladaId: null };
    }
    return { jogadores: ids.slice(), nivel, grupo: ids.length > 1, desempate: !!desempate, perguntaId: p.id, ordem, atual: 0, resp, resultados: null, revelada: false };
  }

  function iniciarVez() {
    const g = E.jogo.fila[E.jogo.grupoIdx];
    E.jogo.movimentos = {};
    E.vez = novaVez(g.jogadores, g.nivel, false);
    irPara("chamada");
  }

  /* ================= 4. Pirâmide ================= */

  const PIR = { areaW: 1000, passo: 54, alt: 46, larguraMax: 900, larguraMin: 380 };
  const CORES_NIVEL = [null,
    ["#AEF5A8", "#5FE05A"], ["#8EF0C0", "#1FDE8E"], ["#84EFED", "#22D6D2"], ["#8EC8FA", "#1A9BF2"], ["#9BAAFC", "#5468F5"],
    ["#B6A8F2", "#7E68E8"], ["#D5B1EC", "#B072DE"], ["#F2AFF0", "#E26BDD"], ["#F5AADA", "#EC5FB8"], ["#F8A3B4", "#EE5A78"],
    ["#FCA0A2", "#F05A5E"], ["#FAA69C", "#F2705E"], ["#FDBC94", "#F79A55"], ["#FFD793", "#FFB940"], ["#FFE98F", "#FFD21F"]];

  function geoNivel(n) {
    const w = PIR.larguraMax - ((n - 1) * (PIR.larguraMax - PIR.larguraMin)) / 14;
    return { w, x: (PIR.areaW - w) / 2 + 60, y: (15 - n) * PIR.passo };
  }
  function posPeao(n, i) {
    const g = geoNivel(n);
    return { x: g.x - 30 + i * 56, y: g.y - 3 };
  }

  function telaPiramide() {
    definirFundo("escuro");
    const jg = E.jogo;
    const ocupados = new Set(jg.jogadores.map((j) => j.nivel));

    let degraus = "";
    for (let n = 1; n <= L.NIVEL_MAX; n++) {
      const g = geoNivel(n);
      const cp = L.CHECKPOINTS.includes(n);
      const cor = CORES_NIVEL[n][ocupados.has(n) ? 1 : 0];
      const tag = n === 15 ? `${BANDEIRA}<span>NÍVEL 15</span><span class="tag topo">CAMPEÃO</span>`
        : cp ? `${BANDEIRA}<span>NÍVEL ${n}</span><span class="tag">CHECKPOINT</span>` : `<span>NÍVEL ${n}</span>`;
      degraus += `<div class="degrau ${cp ? "checkpoint" : ""}" style="left:${g.x}px;top:${g.y}px;width:${g.w}px;background:${cor};--d:${(0.4 + (n - 1) * 0.03).toFixed(2)}s">${tag}</div>`;
    }

    // peões: jogadores do mesmo nível lado a lado
    const proximoGrupo = !jg.fimRodada ? jg.fila[jg.grupoIdx] : null;
    const destaque = new Set(proximoGrupo ? proximoGrupo.jogadores : []);
    const contagemNivel = {};
    let peoes = "";
    jg.jogadores.forEach((j, idx) => {
      const i = (contagemNivel[j.nivel] = (contagemNivel[j.nivel] || 0) + 1) - 1;
      const p = posPeao(j.nivel, i);
      peoes += `<div class="peao ${destaque.has(j.id) ? "destaque" : ""}" data-id="${j.id}" data-i="${i}" style="left:${p.x}px;top:${p.y}px">${cartao(j.avatar, { r: idx % 2 ? 4 : -4 })}</div>`;
    });

    // painel lateral: ordem da rodada
    const painel = jg.fila
      .map((g, gi) => {
        const estado = jg.fimRodada || gi < jg.grupoIdx ? "jogou" : gi === jg.grupoIdx ? "atual" : "";
        const fichas = g.jogadores
          .map((id) => {
            const j = J(id);
            const ult = jg.ultimo[id];
            const mov = jg.movimentos[id];
            const tags = ult
              ? `<span class="etiqueta ${ult.tipo}" style="--d:${mov ? 1.5 : 0.8}s">${ROTULO[ult.tipo]}</span>${ult.checkpointNovo ? '<span class="etiqueta checkpoint" style="--d:1.7s">CHECKPOINT</span>' : ""}`
              : "";
            return `<div class="ficha">
              ${cartao(j.avatar, { r: -3 })}
              <span class="nome">${esc(j.nome)}</span>
              <span class="caixa-nivel ${mov && mov.de !== mov.para ? "troca" : ""}" style="--d:1.4s"><small>NÍVEL</small><b>${j.nivel}</b></span>
              <span style="display:flex;flex-direction:column;gap:6px;align-items:flex-start">${tags}</span>
            </div>`;
          })
          .join("");
        return `<div class="grupo ${g.jogadores.length > 1 ? "multi" : ""} ${estado}" style="--d:${(0.7 + gi * 0.1).toFixed(2)}s">${fichas}</div>`;
      })
      .join("");

    let rodape;
    if (jg.inicioRodada) {
      rodape = `<button class="botao chamativo" data-acao="comecar-rodada" style="--d:1.2s">COMEÇAR RODADA</button>`;
    } else if (jg.fimRodada) {
      rodape = `<div style="display:flex;flex-direction:column;align-items:flex-end;gap:26px">${recorte("FIM DA RODADA " + jg.rodada, { atraso: 1.6, passo: 0.03, classe: "", seed: "fim" , tamanho: 40 })}
        <button class="botao chamativo" data-acao="proxima-rodada" style="--d:2.2s">PRÓXIMA RODADA</button></div>`;
    } else {
      rodape = `<div style="display:flex;flex-direction:column;align-items:flex-end;gap:20px"><span class="contexto">A SEGUIR: ${esc(nomes(proximoGrupo.jogadores))}</span>
        <button class="botao chamativo" data-acao="proxima-vez" style="--d:1.8s">PRÓXIMA VEZ</button></div>`;
    }

    tela.innerHTML =
      botaoMenu() +
      folha({
        x: 50, y: 70, w: 1820, h: 970, r: -0.4, titulo: "PONTUAÇÃO", fitas: ["tl", "tr"],
        conteudo: `
          <div class="contexto" style="margin-top:10px">RODADA ${jg.rodada} · ESQUEMA DE PIRÂMIDE</div>
          <div class="piramide" style="left:60px;top:130px;width:${PIR.areaW + 60}px;height:${PIR.passo * 15}px">${degraus}${peoes}</div>
          <div style="position:absolute;left:1170px;top:90px;width:600px">
            <div class="contexto" style="margin-bottom:14px">ORDEM DA RODADA</div>
            <div class="painel-ordem">${painel}</div>
          </div>
          <div style="position:absolute;right:70px;bottom:46px">${rodape}</div>`,
      });

    animarPeoes();
  }

  /* Peões pulam do nível antigo para o novo (técnica FLIP). */
  function animarPeoes() {
    const mov = E.jogo.movimentos || {};
    tela.querySelectorAll(".peao").forEach((el) => {
      const m = mov[el.dataset.id];
      if (!m || m.de === m.para) return;
      const i = Number(el.dataset.i);
      const de = posPeao(m.de, i);
      const para = posPeao(m.para, i);
      const dx = de.x - para.x;
      const dy = de.y - para.y;
      const alto = Math.min(de.y, para.y) - para.y - 90;
      if (!el.animate) return;
      el.animate(
        [
          { transform: `translate(${dx}px, ${dy}px)` },
          { transform: `translate(${dx}px, ${dy}px)`, offset: 0.55 },
          { transform: `translate(${dx * 0.5}px, ${alto}px) scale(1.15)`, offset: 0.78 },
          { transform: "translate(0, 0) scale(1)" },
        ],
        { duration: 1700, easing: "ease-in-out", fill: "backwards" }
      );
    });
    // já animado: não repete se a tela for redesenhada
    E.jogo.movimentos = {};
    salvar();
  }

  /* ================= 5. Chamada da vez ================= */

  function telaChamada() {
    definirFundo("escuro");
    const v = E.vez;
    const varios = v.jogadores.length > 1;
    const avatares = v.jogadores.map((id, i) => cartao(J(id).avatar, { r: i % 2 ? 4 : -4, estilo: `--d:${(0.3 + i * 0.12).toFixed(2)}s` })).join("");
    const titulo = v.desempate ? "DESEMPATE" : varios ? "PERGUNTA EM GRUPO" : "VEZ DE " + J(v.jogadores[0]).nome;
    const sub = varios ? `${esc(nomes(v.jogadores))} · NÍVEL ${v.nivel}` : `NÍVEL ${v.nivel} · RODADA ${E.jogo.rodada}`;
    tela.innerHTML =
      botaoMenu() +
      folha({
        x: 210, y: 120, w: 1500, h: 840, r: 0.8, fitas: ["tl", "br"],
        conteudo: `
          <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding-bottom:40px">
            <div class="chamada-avatares ${varios ? "varios" : ""}">${avatares}</div>
            <div class="chamada-titulo" data-caber="1240">${recorte(titulo, { atraso: 0.5, passo: 0.05 })}</div>
            <div class="contexto chamada-sub">${sub}</div>
            <div style="margin-top:44px"><button class="botao chamativo" data-acao="mostrar-pergunta" style="--d:1.3s">MOSTRAR PERGUNTA</button></div>
          </div>`,
      });
  }

  /* ================= 6. Pergunta ================= */

  function blocoPergunta(o) {
    const p = P(o.resp.perguntaId);
    const longa = p.pergunta.length > 110 ? "longa" : "";
    const alts = o.resp.ordem
      .map((orig, pos) => {
        const elim = o.resp.eliminadas.includes(orig);
        let marcas = "";
        if (elim) marcas += svgRisco("#0d0d0d", 0);
        if (o.revelar) {
          if (orig === p.correta) marcas += svgCirculo("#3ddc5a", o.atrasoCirculo || 0.6, 7);
          else if (o.erradas && o.erradas.has(orig)) marcas += svgRisco("#e5383b", (o.atrasoCirculo || 0.6) + 0.5);
        }
        const desabilitar = o.somenteLeitura || elim ? "disabled" : "";
        return `<button class="alt l${pos} ${elim ? "eliminada" : ""}" data-acao="escolher" data-orig="${orig}" style="--d:${(0.75 + pos * 0.1).toFixed(2)}s" ${desabilitar}>
            <span class="letra-alt">${LETRAS[pos]}</span><span>${esc(p.alternativas[orig])}</span>${marcas}
          </button>`;
      })
      .join("");
    return `
      <div class="contexto" style="margin-top:8px">${o.contexto}</div>
      <div class="selo-nivel">
        <svg viewBox="0 0 200 120" preserveAspectRatio="none"><path class="caneta" pathLength="1" style="--d:.6s;--dur:.7s" stroke="#3ddc5a" stroke-width="6" vector-effect="non-scaling-stroke"
          d="M26 66 C18 26 92 8 152 14 C198 20 200 78 158 98 C116 116 34 110 14 78 C4 58 34 26 80 18"/></svg>
        <small>NÍVEL</small><b>${String(o.nivel).padStart(2, "0")}</b>
      </div>
      <div class="texto-pergunta ${longa}">${esc(p.pergunta)}</div>
      <div class="alternativas">${alts}</div>`;
  }

  function contextoVez() {
    const v = E.vez;
    const quem = v.grupo ? nomes(v.jogadores) : J(v.jogadores[0]).nome;
    return `${v.desempate ? "DESEMPATE" : "RODADA " + E.jogo.rodada} · ${esc(quem)}`;
  }

  function jogadorAtual() {
    return J(E.vez.jogadores[E.vez.atual]);
  }

  function blocoAjudas(j) {
    const v = E.vez;
    return L.AJUDAS.map((a, i) => {
      const usada = !j.ajudas[a];
      const bloqueada = !usada && a === "universitarios" && v.grupo;
      const estado = usada ? "usada" : bloqueada ? "bloqueada" : "";
      const risco = usada
        ? `<svg class="risco-ajuda" viewBox="0 0 100 100"><path d="M10 88 L90 12" stroke="#e5383b" stroke-width="8" stroke-linecap="round"/></svg>`
        : "";
      return `<div class="ajuda ${estado}" data-ajuda="${a}">
          <button class="icone" data-acao="ajuda" data-ajuda="${a}" style="--r:${[-5, 3, -2][i]}deg;--d:${(1.1 + i * 0.1).toFixed(2)}s" ${usada || bloqueada ? "disabled" : ""} aria-label="${INFO_AJUDA[a][0]}">${ICONES[a]}</button>
          ${risco}${bloqueada ? CADEADO : ""}
          <button class="info" data-acao="info-ajuda" data-ajuda="${a}" aria-label="O que faz ${INFO_AJUDA[a][0]}">i</button>
        </div>`;
    }).join("");
  }

  function telaPergunta() {
    definirFundo("escuro");
    const v = E.vez;
    const j = jogadorAtual();
    const resp = v.resp[j.id];
    const contexto = v.grupo ? `${contextoVez()} · VEZ DE ${esc(j.nome)}` : contextoVez();
    tela.innerHTML =
      botaoMenu() +
      folha({
        x: 100, y: 100, w: 1720, h: 920, r: -0.5, titulo: "PERGUNTA", fitas: ["tr", "bl"],
        conteudo: `
          ${blocoPergunta({ resp, nivel: v.nivel, contexto })}
          <div class="rodape-pergunta">
            <div class="ajudas">${blocoAjudas(j)}</div>
            <div id="area-confirmar"></div>
          </div>`,
      });
  }

  function escolherAlternativa(orig) {
    E.selecao = orig;
    tela.querySelectorAll(".alt").forEach((b) => b.classList.toggle("selecionada", Number(b.dataset.orig) === orig));
    const area = document.getElementById("area-confirmar");
    if (!area.firstChild) area.innerHTML = '<button class="botao chamativo" data-acao="confirmar" style="--d:0s;--r:1deg">RESPOSTA FINAL?</button>';
  }

  function confirmarResposta() {
    if (E.selecao == null) return;
    const v = E.vez;
    const j = jogadorAtual();
    v.resp[j.id].escolha = E.selecao;
    if (v.grupo) irPara("guardada");
    else irPara("revelacao");
  }

  /* Ajudas */
  function pedirAjuda(a) {
    const j = jogadorAtual();
    if (!j.ajudas[a]) return;
    const textos = {
      universitarios: "Usar os UNIVERSITÁRIOS? Os outros jogadores vão dar a opinião deles.",
      cinquenta: "Usar o 50/50? Duas alternativas erradas vão ser eliminadas.",
      pulo: "Usar o PULO? Esta pergunta vai ser trocada por outra do mesmo nível.",
    };
    abrirModal(`<div class="modal-texto">${textos[a]}</div>
      <div class="contexto" style="margin-top:16px">CADA AJUDA SÓ PODE SER USADA UMA VEZ NA PARTIDA.</div>
      <div class="modal-botoes">
        <button class="botao branco pequeno" data-acao="fechar-modal">CANCELAR</button>
        <button class="botao pequeno" data-acao="usar-ajuda" data-ajuda="${a}">USAR</button>
      </div>`);
  }

  function usarAjuda(a) {
    const v = E.vez;
    const j = jogadorAtual();
    const resp = v.resp[j.id];
    j.ajudas[a] = false;
    j.ajudasUsadas++;
    fecharModal();
    if (a === "cinquenta") {
      resp.eliminadas = L.escolherCinquenta(P(resp.perguntaId), Math.random);
      if (resp.eliminadas.includes(E.selecao)) {
        E.selecao = null;
        document.getElementById("area-confirmar").innerHTML = "";
      }
      resp.ordem.forEach((orig) => {
        if (!resp.eliminadas.includes(orig)) return;
        const b = tela.querySelector(`.alt[data-orig="${orig}"]`);
        b.classList.remove("selecionada");
        b.classList.add("eliminada");
        b.disabled = true;
        b.insertAdjacentHTML("beforeend", svgRisco("#0d0d0d", 0));
        ajustarCanetas(b);
      });
      marcarAjudaUsada(a);
      salvar();
    } else if (a === "universitarios") {
      marcarAjudaUsada(a);
      salvar();
      const outros = E.jogo.jogadores.filter((o) => o.id !== j.id);
      abrirModal(`
        ${recorte("UNIVERSITÁRIOS", { atraso: 0.1, passo: 0.04 , tamanho: 64 })}
        <div style="display:flex;gap:26px;justify-content:center;margin:40px 0 30px">${outros.map((o, i) => cartao(o.avatar, { r: i % 2 ? 4 : -4, estilo: "width:130px;height:130px" })).join("")}</div>
        <div class="modal-texto" style="text-align:center">PERGUNTE AOS OUTROS JOGADORES O QUE ELES ACHAM.</div>
        <div class="contexto" style="text-align:center;margin-top:12px">ELES PODEM AJUDAR... OU TENTAR TE ENGANAR.</div>
        <div class="modal-botoes"><button class="botao pequeno" data-acao="fechar-modal">VOLTAR PARA A PERGUNTA</button></div>`, 1200);
    } else if (a === "pulo") {
      const antiga = P(resp.perguntaId);
      const nova = sortear(v.nivel);
      resp.puladaId = antiga.id;
      resp.perguntaId = nova.id;
      resp.ordem = L.ordemAlternativas(Math.random);
      resp.eliminadas = [];
      salvar();
      if (!v.grupo) {
        abrirModal(`
          ${recorte("PULOU!", { atraso: 0.1 , tamanho: 72 })}
          <div class="contexto" style="margin:30px 0 10px">A PERGUNTA PULADA ERA:</div>
          <div class="modal-texto">${esc(antiga.pergunta)}</div>
          <div class="modal-texto" style="margin-top:18px">RESPOSTA: <span style="background:var(--verde);padding:2px 10px">${esc(antiga.alternativas[antiga.correta])}</span></div>
          <div class="modal-botoes"><button class="botao chamativo pequeno" data-acao="apos-pulo">PRÓXIMA PERGUNTA</button></div>`, 1200);
      } else {
        irPara("pergunta");
      }
    }
  }

  function marcarAjudaUsada(a) {
    const caixa = tela.querySelector(`.ajuda[data-ajuda="${a}"]`);
    if (!caixa) return;
    caixa.classList.add("usada");
    caixa.querySelector(".icone").disabled = true;
    caixa.insertAdjacentHTML("beforeend", `<svg class="risco-ajuda" viewBox="0 0 100 100"><path class="caneta" pathLength="1" d="M10 88 L90 12" stroke="#e5383b" stroke-width="8"/></svg>`);
  }

  function mostrarInfoAjuda(a, botao) {
    const caixa = botao.closest(".ajuda");
    const aberto = caixa.querySelector(".balao");
    tela.querySelectorAll(".balao").forEach((b) => b.remove());
    if (aberto) return;
    caixa.insertAdjacentHTML("beforeend", `<div class="balao"><b>${INFO_AJUDA[a][0]}</b>${INFO_AJUDA[a][1]}<br><span class="contexto" style="font-size:16px">SÓ PODE SER USADA UMA VEZ.</span></div>`);
  }

  /* ================= 6B. Pergunta em grupo ================= */

  function telaLeitura() {
    definirFundo("escuro");
    const v = E.vez;
    const resp = { perguntaId: v.perguntaId, ordem: v.ordem, eliminadas: [] };
    tela.innerHTML =
      botaoMenu() +
      folha({
        x: 100, y: 100, w: 1720, h: 920, r: 0.4, titulo: "PERGUNTA", fitas: ["tl", "br"],
        conteudo: `
          ${blocoPergunta({ resp, nivel: v.nivel, contexto: contextoVez() + " · LEIAM JUNTOS", somenteLeitura: true })}
          <div class="rodape-pergunta">
            <span class="contexto">CADA UM VAI RESPONDER NA SUA VEZ, SEM OS OUTROS OLHAREM.</span>
            <button class="botao chamativo" data-acao="comecar-respostas" style="--d:1.4s">COMEÇAR RESPOSTAS</button>
          </div>`,
      });
  }

  function telaPassa() {
    definirFundo("escuro");
    const j = jogadorAtual();
    tela.innerHTML =
      botaoMenu() +
      folha({
        x: 310, y: 150, w: 1300, h: 780, r: -1, fitas: ["tl", "tr"],
        conteudo: `
          <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding-bottom:30px">
            <div class="chamada-avatares">${cartao(j.avatar, { r: -4 })}</div>
            <div class="chamada-titulo" data-caber="1060">${recorte("VEZ DE " + j.nome, { atraso: 0.4, passo: 0.05 })}</div>
            <div class="contexto chamada-sub" style="font-size:34px">OS OUTROS, NÃO OLHEM</div>
            <div style="margin-top:44px"><button class="botao chamativo" data-acao="pode-mostrar" style="--d:1.2s">PODE MOSTRAR</button></div>
          </div>`,
      });
  }

  function telaGuardada() {
    definirFundo("escuro");
    const v = E.vez;
    const ultimo = v.atual >= v.jogadores.length - 1;
    const proximo = ultimo ? null : J(v.jogadores[v.atual + 1]);
    tela.innerHTML =
      botaoMenu() +
      folha({
        x: 360, y: 220, w: 1200, h: 640, r: 1, fitas: ["tl", "br"],
        conteudo: `
          <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding-bottom:20px;gap:40px">
            <div style="font-size:84px" data-caber="960">${recorte("RESPOSTA GUARDADA", { atraso: 0.4, passo: 0.04 })}</div>
            <div class="contexto" style="font-size:32px">${ultimo ? "TODO MUNDO JÁ RESPONDEU" : "AGORA É A VEZ DE " + esc(proximo.nome)}</div>
            <button class="botao chamativo" data-acao="${ultimo ? "revelar" : "passar-vez"}" style="--d:1.3s">${ultimo ? "REVELAR RESPOSTAS" : "PASSAR A VEZ"}</button>
          </div>`,
      });
  }

  /* ================= 7. Revelação ================= */

  function calcularResultados() {
    const v = E.vez;
    if (v.resultados) return;
    v.resultados = {};
    for (const id of v.jogadores) {
      const r = v.resp[id];
      const p = P(r.perguntaId);
      const acertou = r.escolha === p.correta;
      const j = J(id);
      if (v.desempate) {
        v.resultados[id] = { acertou, tipo: acertou ? "acertou" : "errou" };
        if (acertou) j.acertos++;
        else j.erros++;
      } else {
        const res = L.calcularResultado(j, acertou);
        L.aplicarResultado(j, res, acertou);
        res.acertou = acertou;
        v.resultados[id] = res;
        E.jogo.movimentos[id] = { de: res.de, para: res.para };
        E.jogo.ultimo[id] = res;
      }
    }
    salvar();
  }

  function telaRevelacao() {
    calcularResultados();
    const v = E.vez;
    if (!v.revelada) {
      contagem(() => {
        v.revelada = true;
        salvar();
        desenharRevelacao(true);
      });
      definirFundo("escuro");
      return;
    }
    desenharRevelacao(false);
  }

  function contagem(fim) {
    let n = 3;
    const passo = () => {
      if (n === 0) {
        camada.innerHTML = "";
        fim();
        return;
      }
      camada.innerHTML = `<div class="contagem"><span class="num">${recorte(String(n), { seed: "n" + n, passo: 0 })}</span></div>`;
      n--;
      setTimeout(passo, 750);
    };
    passo();
  }

  function desenharRevelacao(comAnimacao) {
    definirFundo("escuro");
    const v = E.vez;
    // a pergunta principal: a do grupo, ou a que o jogador sozinho respondeu
    const principalId = v.grupo ? v.perguntaId : v.resp[v.jogadores[0]].perguntaId;
    const principal = P(principalId);
    const ordem = v.grupo ? v.ordem : v.resp[v.jogadores[0]].ordem;
    const erradas = new Set();
    v.jogadores.forEach((id) => {
      const r = v.resp[id];
      if (r.perguntaId === principalId && r.escolha !== principal.correta) erradas.add(r.escolha);
    });
    const respVisao = { perguntaId: principalId, ordem, eliminadas: v.grupo ? [] : v.resp[v.jogadores[0]].eliminadas };
    const atrasoBase = comAnimacao ? 0.9 : 0.3;

    const linhas = v.jogadores
      .map((id, i) => {
        const j = J(id);
        const r = v.resp[id];
        const res = v.resultados[id];
        const p = P(r.perguntaId);
        const pos = r.ordem.indexOf(r.escolha);
        const outraPergunta = r.perguntaId !== principalId
          ? `<span class="escolheu">PULOU E RESPONDEU OUTRA: "${esc(p.pergunta)}" · CERTA: ${esc(p.alternativas[p.correta])}</span>`
          : "";
        const d = atrasoBase + 1 + i * 0.25;
        return `<div class="resultado" style="--d:${d.toFixed(2)}s">
          ${cartao(j.avatar, { r: i % 2 ? 4 : -4 })}
          <div class="info-res">
            <span class="nome">${esc(j.nome)}</span>
            <span class="escolheu">ESCOLHEU ${LETRAS[pos]}: ${esc(p.alternativas[r.escolha])}</span>
            ${outraPergunta}
            <span class="etiquetas">
              <span class="etiqueta ${res.acertou ? "acertou" : "errou"}" style="--d:${(d + 0.3).toFixed(2)}s">${res.acertou ? "CERTO" : "ERRADO"}</span>
              ${v.desempate ? "" : `<span class="etiqueta ${res.tipo}" style="--d:${(d + 0.5).toFixed(2)}s">${ROTULO[res.tipo]}</span>`}
              ${res.checkpointNovo ? `<span class="etiqueta checkpoint" style="--d:${(d + 0.7).toFixed(2)}s">CHECKPOINT</span>` : ""}
            </span>
          </div>
        </div>`;
      })
      .join("");

    const fimDelay = atrasoBase + 1.4 + v.jogadores.length * 0.25;
    tela.innerHTML =
      botaoMenu() +
      folha({
        x: 100, y: 80, w: 1720, h: 960, r: -0.3, titulo: "RESPOSTA", fitas: ["tl", "br"], atraso: 0,
        conteudo: `
          ${blocoPergunta({ resp: respVisao, nivel: v.nivel, contexto: contextoVez(), somenteLeitura: true, revelar: true, erradas, atrasoCirculo: atrasoBase })}
          <div style="position:absolute;left:110px;right:430px;bottom:46px">
            <div class="resultados">${linhas}</div>
          </div>
          <div style="position:absolute;right:70px;bottom:50px">
            <button class="botao chamativo" data-acao="continuar-revelacao" style="--d:${fimDelay.toFixed(2)}s">CONTINUAR</button>
          </div>`,
      });
    // a pergunta da revelação é menor, para caber os resultados
    const tp = tela.querySelector(".texto-pergunta");
    if (tp) {
      tp.style.fontSize = "42px";
      tp.style.margin = "18px 230px 26px 0";
    }
    tela.querySelectorAll(".alt").forEach((a) => {
      a.style.fontSize = "32px";
      a.style.minHeight = "78px";
    });
    retocar(tela);
  }

  function continuarAposRevelacao() {
    const v = E.vez;
    const jg = E.jogo;
    if (v.desempate) {
      const acertaram = v.jogadores.filter((id) => v.resultados[id].acertou);
      if (acertaram.length === 1) return vencer(acertaram[0]);
      jg.desempateCom = acertaram.length ? acertaram : v.jogadores;
      return irPara("desempate");
    }
    const venceram = v.jogadores.filter((id) => v.resultados[id].tipo === "venceu");
    if (venceram.length === 1) return vencer(venceram[0]);
    if (venceram.length > 1) {
      jg.desempateCom = venceram;
      return irPara("desempate");
    }
    jg.grupoIdx++;
    if (jg.grupoIdx >= jg.fila.length) jg.fimRodada = true;
    irPara("piramide");
  }

  /* ================= Desempate ================= */

  function telaDesempate() {
    definirFundo("escuro");
    const ids = E.jogo.desempateCom;
    tela.innerHTML =
      botaoMenu() +
      folha({
        x: 260, y: 140, w: 1400, h: 800, r: -0.8, fitas: ["tl", "tr"],
        conteudo: `
          <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding-bottom:30px">
            <div class="chamada-avatares varios">${ids.map((id, i) => cartao(J(id).avatar, { r: i % 2 ? 4 : -4 })).join("")}</div>
            <div class="chamada-titulo" data-caber="1150">${recorte("DESEMPATE", { atraso: 0.4 })}</div>
            <div class="contexto chamada-sub" style="max-width:1000px;text-align:center">${esc(nomes(ids))} ESTÃO EMPATADOS NO TOPO. VÃO RESPONDER PERGUNTAS DO NÍVEL 15 ATÉ SÓ UM ACERTAR.</div>
            <div style="margin-top:40px"><button class="botao chamativo" data-acao="iniciar-desempate" style="--d:1.2s">VAMOS LÁ</button></div>
          </div>`,
      });
  }

  /* ================= Vitória e classificação ================= */

  function vencer(id) {
    const jg = E.jogo;
    E.final = { jogadores: jg.jogadores.map((j) => ({ ...j })), vencedor: id, rodadas: jg.rodada };
    apagarSalvo();
    E.jogo = null;
    E.vez = null;
    irPara("vitoria");
  }

  function telaVitoria() {
    definirFundo("vitoria");
    const v = E.final.jogadores.find((j) => j.id === E.final.vencedor);
    const cores = ["#3ddc5a", "#1f5bff", "#ffffff", "#0d0d0d", "#ffd21f", "#30b4e4", "#e5383b"];
    let confete = "";
    for (let i = 0; i < 110; i++) {
      const cor = cores[i % cores.length];
      const w = 10 + Math.random() * 16;
      confete += `<span class="confete" style="left:${(Math.random() * 1920).toFixed(0)}px;width:${w.toFixed(0)}px;height:${(w * 1.4).toFixed(0)}px;background:${cor};
        --dx:${(Math.random() * 300 - 150).toFixed(0)}px;--giro:${(Math.random() * 1440 - 720).toFixed(0)}deg;
        animation-duration:${(3 + Math.random() * 4).toFixed(2)}s;animation-delay:${(1.4 + Math.random() * 4).toFixed(2)}s;
        clip-path:polygon(0 ${(Math.random() * 20).toFixed(0)}%,100% 0,${(80 + Math.random() * 20).toFixed(0)}% 100%,${(Math.random() * 15).toFixed(0)}% 90%)"></span>`;
    }
    tela.innerHTML = `
      ${adesivo("adesivos/adesivo-estrelas.png", 110, 330, 240, -10, 1.6)}
      ${adesivo("adesivos/adesivo-rock.png", 1640, 330, 170, 12, 1.8)}
      ${adesivo("adesivos/adesivo-aviao.png", 1420, 760, 320, -8, 2)}
      ${adesivo("logo/c-gotico.png", 170, 740, 200, 10, 2.2)}
      <div class="vitoria-centro">
        <div class="vitoria-titulo" data-caber="1700">${recorte("CAMPEÃO DA PIRÂMIDE", { atraso: 0.2, passo: 0.05 })}</div>
        <div class="vitoria-avatar">
          ${cartao(v.avatar, { r: -3 })}
          <img class="coroa" src="assets/adesivos/adesivo-coroa.png" alt="" draggable="false">
        </div>
        <div class="vitoria-nome">${esc(v.nome)}</div>
        <button class="botao chamativo" data-acao="ver-classificacao" style="--d:2.6s">VER CLASSIFICAÇÃO</button>
      </div>
      <div style="position:absolute;inset:0;pointer-events:none;overflow:hidden">${confete}</div>`;
  }

  function telaClassificacao() {
    definirFundo("escuro");
    const f = E.final;
    const lista = L.classificar(f.jogadores, f.vencedor);
    const linhas = lista
      .map(
        (j, i) => `<div class="linha-ranking" style="--d:${(0.6 + i * 0.12).toFixed(2)}s">
          <span class="pos">${i + 1}º</span>
          ${cartao(j.avatar, { r: i % 2 ? 3 : -3 })}
          <span class="nome">${esc(j.nome)}</span>
          <span class="caixa-nivel"><small>NÍVEL</small><b>${j.nivel}</b></span>
          <span class="dados">${j.acertos} ${j.acertos === 1 ? "ACERTO" : "ACERTOS"} · ${j.erros} ${j.erros === 1 ? "ERRO" : "ERROS"} · ${j.ajudasUsadas} ${j.ajudasUsadas === 1 ? "AJUDA" : "AJUDAS"}</span>
          ${j.id === f.vencedor ? '<span class="etiqueta venceu" style="--d:1.4s">CAMPEÃO</span>' : ""}
        </div>`
      )
      .join("");
    tela.innerHTML = folha({
      x: 160, y: 90, w: 1600, h: 920, r: 0.5, titulo: "CLASSIFICAÇÃO", fitas: ["tl", "tr"],
      conteudo: `
        <div class="contexto" style="margin:10px 0 30px">PARTIDA COM ${f.rodadas} ${f.rodadas === 1 ? "RODADA" : "RODADAS"}</div>
        <div class="ranking">${linhas}</div>
        <div style="position:absolute;right:70px;bottom:50px;display:flex;gap:30px">
          <button class="botao branco pequeno" data-acao="inicio" style="--d:1.4s">INÍCIO</button>
          <button class="botao azul pequeno" data-acao="novos-jogadores" style="--d:1.5s">NOVOS JOGADORES</button>
          <button class="botao chamativo" data-acao="jogar-de-novo" style="--d:1.6s">JOGAR DE NOVO</button>
        </div>`,
    }) + assinatura();
  }

  /* ================= Modal e menu ================= */

  function abrirModal(html, largura = 1100) {
    camada.innerHTML = `<div class="fundo-modal">${folha({
      x: (1920 - largura) / 2, y: 0, w: largura, h: "auto", r: -0.6, fitas: ["tl", "br"], furos: false, alfinete: true,
      estiloFolha: "padding:70px 80px 70px",
      conteudo: html,
    }).replace(/left:[^;]+;top:0px;/, "position:relative;").replace("height:autopx;", "")}</div>`;
    retocar(camada);
  }
  function fecharModal() {
    camada.innerHTML = "";
  }

  function abrirMenu() {
    abrirModal(`
      ${recorte("MENU", { atraso: 0.05 , tamanho: 64 })}
      <div style="display:flex;flex-direction:column;gap:30px;align-items:center;margin-top:40px">
        <button class="botao branco" data-acao="menu-regras" style="--d:.1s">REGRAS</button>
        <button class="botao branco" data-acao="tela-cheia" style="--d:.15s;--r:1deg">TELA CHEIA</button>
        <button class="botao azul" data-acao="menu-sair" style="--d:.2s">SAIR DA PARTIDA</button>
        <button class="botao" data-acao="fechar-modal" style="--d:.25s;--r:1deg">VOLTAR AO JOGO</button>
      </div>`, 760);
  }

  function telaCheia() {
    const d = document;
    if (!d.fullscreenElement) d.documentElement.requestFullscreen && d.documentElement.requestFullscreen().catch(() => {});
    else d.exitFullscreen && d.exitFullscreen();
    fecharModal();
  }

  /* ================= Ações (cliques) ================= */

  const ACOES = {
    jogar: () => {
      E.cadastro = { jogadores: [], selecionado: null, aviso: "" };
      irPara("cadastro");
    },
    continuar: () => {
      const s = lerSalvo();
      if (!s) return;
      E.jogo = s.jogo;
      E.vez = s.vez;
      irPara(s.tela && s.tela !== "inicio" && s.tela !== "regras" ? s.tela : "piramide");
    },
    regras: () => {
      E.regraPagina = 0;
      E.voltarPara = null;
      irPara("regras");
    },
    "regras-voltar": () => {
      const destino = E.voltarPara;
      E.voltarPara = null;
      irPara(destino || "inicio");
    },
    "regra-ant": () => mudarPaginaRegra(-1),
    "regra-prox": () => mudarPaginaRegra(1),
    inicio: () => irPara("inicio"),
    "escolher-avatar": (el) => {
      E.cadastro.selecionado = Number(el.dataset.avatar);
      E.cadastro.aviso = "";
      atualizarCadastro();
      document.getElementById("campo-nome").focus();
    },
    adicionar: () => adicionarJogador(),
    remover: (el) => {
      E.cadastro.jogadores.splice(Number(el.dataset.indice), 1);
      E.cadastro.aviso = "";
      atualizarCadastro();
    },
    comecar: () => {
      if (E.cadastro.jogadores.length >= L.MIN_JOGADORES) novoJogo(E.cadastro.jogadores);
    },
    "comecar-rodada": () => {
      E.jogo.inicioRodada = false;
      iniciarVez();
    },
    "proxima-vez": () => iniciarVez(),
    "proxima-rodada": () => {
      const jg = E.jogo;
      jg.rodada++;
      jg.fila = L.montarFila(jg.jogadores);
      jg.grupoIdx = 0;
      jg.fimRodada = false;
      jg.inicioRodada = true;
      jg.movimentos = {};
      jg.ultimo = {};
      irPara("piramide");
    },
    "mostrar-pergunta": () => {
      E.vez.atual = 0;
      irPara(E.vez.grupo ? "leitura" : "pergunta");
    },
    "comecar-respostas": () => {
      E.vez.atual = 0;
      irPara("passa");
    },
    "pode-mostrar": () => irPara("pergunta"),
    escolher: (el) => escolherAlternativa(Number(el.dataset.orig)),
    confirmar: () => confirmarResposta(),
    ajuda: (el) => pedirAjuda(el.dataset.ajuda),
    "usar-ajuda": (el) => usarAjuda(el.dataset.ajuda),
    "info-ajuda": (el) => mostrarInfoAjuda(el.dataset.ajuda, el),
    "apos-pulo": () => {
      fecharModal();
      irPara("pergunta", true);
    },
    "passar-vez": () => {
      E.vez.atual++;
      irPara("passa");
    },
    revelar: () => irPara("revelacao"),
    "continuar-revelacao": () => continuarAposRevelacao(),
    "iniciar-desempate": () => {
      E.jogo.movimentos = {};
      E.vez = novaVez(E.jogo.desempateCom, L.NIVEL_MAX, true);
      irPara("chamada");
    },
    "ver-classificacao": () => irPara("classificacao"),
    "jogar-de-novo": () => novoJogo(E.final.jogadores.map((j) => ({ nome: j.nome, avatar: j.avatar }))),
    "novos-jogadores": () => {
      E.cadastro = { jogadores: [], selecionado: null, aviso: "" };
      irPara("cadastro");
    },
    menu: () => abrirMenu(),
    "fechar-modal": () => fecharModal(),
    "tela-cheia": () => telaCheia(),
    "menu-regras": () => {
      fecharModal();
      E.regraPagina = 0;
      E.voltarPara = E.tela;
      irPara("regras");
    },
    "menu-sair": () => {
      abrirModal(`<div class="modal-texto">Sair da partida? Ela continua salva e pode ser retomada pela tela inicial, em CONTINUAR PARTIDA.</div>
        <div class="modal-botoes">
          <button class="botao branco pequeno" data-acao="fechar-modal">CANCELAR</button>
          <button class="botao azul pequeno" data-acao="sair-confirmado">SAIR</button>
        </div>`);
    },
    "sair-confirmado": () => {
      salvar();
      E.jogo = null;
      E.vez = null;
      fecharModal();
      irPara("inicio");
    },
  };

  document.getElementById("palco").addEventListener("click", (ev) => {
    const alvo = ev.target.closest("[data-acao]");
    if (!alvo || alvo.disabled) {
      if (!ev.target.closest(".ajuda")) tela.querySelectorAll(".balao").forEach((b) => b.remove());
      return;
    }
    const f = ACOES[alvo.dataset.acao];
    if (f && !ocupado) f(alvo);
  });

  window.addEventListener("resize", ajustarEscala);
  // o palco nunca rola (um foco perto da borda poderia deslocar a tela)
  ["palco", "tela"].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener("scroll", () => { el.scrollTop = 0; el.scrollLeft = 0; });
  });

  /* ================= Início ================= */

  function iniciar() {
    ajustarEscala();
    const comecar = () => render();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(comecar);
    else comecar();
  }

  // pré-carrega as imagens para as animações não engasgarem
  ["assets/fundos/armarios.webp", "assets/logo/logo-aculturados.png", "assets/logo/c-gotico.png"]
    .concat(Array.from({ length: NUM_AVATARES }, (_, i) => `assets/avatares/avatar-${String(i + 1).padStart(2, "0")}.png`))
    .concat(["rock", "aviao", "coroa", "estrelas"].map((n) => `assets/adesivos/adesivo-${n}.png`))
    .forEach((src) => { const im = new Image(); im.src = src; });

  window.EDP = { estado: E }; // usado só para testes
  iniciar();
})();
