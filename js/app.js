import { CATEGORIAS, lerMinhasPalavras } from "./palavras.js";
import { Sorteador, DetectorInclinacao, posicaoPorOrientacao, posicaoPorAceleracao, formatarTempo } from "./jogo.js";
import { acordarSom, sinal, tocarMusica, pararMusica, musicaTocando, guardarArquivo, carregarArquivo } from "./som.js";

const $ = id => document.getElementById(id);
const CHAVE = "leitura-labial";

function el(tag, props = {}, ...filhos) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...filhos);
  return e;
}

// ---------- Preferências ----------
const padrao = { tempo: 60, desligadas: [], minhas: "", musica: "app", controle: "inclinar", jogadores: [], vez: 0, usadas: {} };
let cfg = { ...padrao };
try { cfg = { ...padrao, ...JSON.parse(localStorage.getItem(CHAVE) || "{}") }; } catch { /* começa do zero */ }
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(cfg)); } catch { /* navegação privada */ } };

function todasCategorias() {
  const minhas = lerMinhasPalavras(cfg.minhas);
  return minhas.length ? [...CATEGORIAS, { id: "minhas", nome: "Minhas palavras", emoji: "✏️", palavras: minhas }] : CATEGORIAS;
}
const ligadas = () => todasCategorias().filter(c => !cfg.desligadas.includes(c.id));

// ---------- Tela inicial ----------
function desenharTempo() {
  $("tempo").value = cfg.tempo;
  $("tempo-valor").textContent = formatarTempo(cfg.tempo);
  $("tempo").setAttribute("aria-valuetext", formatarTempo(cfg.tempo));
}
function desenharCategorias() {
  $("categorias").replaceChildren(...todasCategorias().map(c => {
    const b = el("button", { type: "button", className: "cat" }, el("i", { textContent: c.emoji }), c.nome);
    b.setAttribute("aria-pressed", String(!cfg.desligadas.includes(c.id)));
    b.onclick = () => {
      const estavaFora = cfg.desligadas.includes(c.id);
      cfg.desligadas = estavaFora ? cfg.desligadas.filter(i => i !== c.id) : [...cfg.desligadas, c.id];
      b.setAttribute("aria-pressed", String(estavaFora));
      salvar(); contarCategorias();
    };
    return b;
  }));
  contarCategorias();
}
function contarCategorias() {
  const n = ligadas().length;
  $("cat-contagem").textContent = `${n} de ${todasCategorias().length}`;
  $("jogar").disabled = !n;
  textoJogar();
}
function textoJogar() {
  const j = cfg.jogadores[cfg.vez];
  $("jogar").textContent = !ligadas().length ? "Ligue uma categoria" : j ? `Jogar: ${j.nome}` : "Jogar";
}
function desenharJogadores() {
  if (cfg.vez >= cfg.jogadores.length) cfg.vez = 0;
  $("jogadores").replaceChildren(...cfg.jogadores.map((j, i) => {
    const escolher = el("button", {
      type: "button", className: i === cfg.vez ? "vez" : "",
      onclick: () => { cfg.vez = i; salvar(); desenharJogadores(); },
    }, el("span", { textContent: j.nome }), el("b", { textContent: j.pontos }));
    escolher.setAttribute("aria-pressed", String(i === cfg.vez));
    const tirar = el("button", {
      type: "button", className: "tirar", textContent: "×",
      onclick: () => {
        cfg.jogadores.splice(i, 1);
        if (i < cfg.vez) cfg.vez--;
        salvar(); desenharJogadores();
      },
    });
    tirar.setAttribute("aria-label", `Tirar ${j.nome}`);
    return el("div", { className: "jogador" }, escolher, tirar);
  }));
  $("zerar").hidden = !cfg.jogadores.some(j => j.pontos);
  textoJogar();
}
function desenharMusica() {
  document.querySelector(`[name=musica][value=${cfg.musica}]`).checked = true;
  $("trocar-arquivo").hidden = cfg.musica !== "arquivo";
  $("ouvir").hidden = cfg.musica === "nenhuma";
  $("ouvir").textContent = musicaTocando() ? "Parar o som" : "Testar o som";
}

$("tempo").oninput = e => { cfg.tempo = +e.target.value; salvar(); desenharTempo(); };
$("cat-todas").onclick = () => { cfg.desligadas = []; salvar(); desenharCategorias(); };
$("cat-nenhuma").onclick = () => { cfg.desligadas = todasCategorias().map(c => c.id); salvar(); desenharCategorias(); };
$("minhas").oninput = e => { cfg.minhas = e.target.value; salvar(); desenharCategorias(); };
$("novo-jogador").onsubmit = e => {
  e.preventDefault();
  const nome = $("nome").value.trim();
  if (!nome) return;
  cfg.jogadores.push({ nome, pontos: 0 });
  $("nome").value = "";
  salvar(); desenharJogadores();
};
$("zerar").onclick = () => { cfg.jogadores.forEach(j => { j.pontos = 0; }); salvar(); desenharJogadores(); };

let nomeArquivo = null;
for (const r of document.querySelectorAll("[name=musica]")) r.onchange = () => {
  pararMusica();
  if (r.value === "arquivo" && !nomeArquivo) {
    $("arquivo").click(); // só muda a opção quando a pessoa escolher mesmo um arquivo
    return desenharMusica();
  }
  cfg.musica = r.value; salvar(); desenharMusica();
};
$("trocar-arquivo").onclick = () => $("arquivo").click();
$("arquivo").onchange = e => {
  const f = e.target.files[0];
  if (!f) return;
  nomeArquivo = f.name;
  $("nome-arquivo").textContent = f.name;
  cfg.musica = "arquivo"; salvar();
  guardarArquivo(f);
  e.target.value = "";
  desenharMusica();
};
$("ouvir").onclick = async () => {
  if (musicaTocando()) { pararMusica(); return desenharMusica(); }
  acordarSom(cfg.musica);
  const tocou = tocarMusica(cfg.musica);
  desenharMusica();
  if (!await tocou) $("ouvir").textContent = "Não consegui tocar. Escolha outra música.";
};
for (const r of document.querySelectorAll("[name=controle]")) r.onchange = () => { cfg.controle = r.value; salvar(); };

function mostrar(tela) {
  for (const t of ["inicio", "rodada", "resultado"]) $(t).hidden = t !== tela;
  document.body.classList.toggle("jogando", tela === "rodada");
  if (tela !== "rodada") scrollTo(0, 0);
}

// ---------- Sensor ----------
const ehIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const sensor = { pos: null, temOrientacao: false };
let rotacao = -90;

function receber(pos) {
  if (!pos || !Number.isFinite(pos.angulo)) return;
  sensor.pos = pos;
  if (Math.abs(pos.lado) > 0.6) {
    const nova = pos.lado < 0 ? -90 : 90;
    if (nova !== rotacao) { rotacao = nova; ajustarTela(); }
  }
  aoInclinar(pos);
}
function aoOrientar(e) {
  if (e.beta === null || e.gamma === null) return;
  sensor.temOrientacao = true;
  receber(posicaoPorOrientacao(e.beta, e.gamma));
}
function aoAcelerar(e) {
  const a = e.accelerationIncludingGravity;
  if (sensor.temOrientacao || !a || a.x === null) return;
  const s = ehIOS ? -1 : 1; // o iPhone informa a gravidade com o sinal trocado
  receber(posicaoPorAceleracao(a.x * s, a.y * s, a.z * s));
}
async function ligarSensor() {
  sensor.pos = null; sensor.temOrientacao = false;
  // No iPhone a licença já foi pedida por pedirLicenca(). Nos outros a resposta não decide nada:
  // se nenhuma leitura chegar em 2,5 s, a função andar() passa para os botões.
  if (!precisaLicenca) try { await globalThis.DeviceOrientationEvent?.requestPermission?.(); } catch { /* idem */ }
  if (!R) return;
  addEventListener("deviceorientation", aoOrientar);
  addEventListener("devicemotion", aoAcelerar);
}
// iPhone: o pedido precisa ser a primeira e única coisa feita no toque. Misturado com som e tela
// cheia, o Safari pode negar sem perguntar. Ele também guarda um "não" até ser fechado por completo.
const precisaLicenca = ehIOS && typeof globalThis.DeviceOrientationEvent?.requestPermission === "function";
let licenca = !precisaLicenca;

function mostrarLicenca(estado, detalhe = "") {
  const telas = {
    pedir: ["Libere o movimento", "O iPhone vai perguntar se o jogo pode usar o sensor de movimento. Toque em Permitir.", "Continuar"],
    sim: ["Tudo certo", "O sensor está liberado. Agora é só jogar.", "Jogar"],
    nao: ["O iPhone bloqueou o sensor", "", "Tentar de novo"],
  };
  const [titulo, texto, botao] = telas[estado];
  $("lic-titulo").textContent = titulo;
  $("lic-texto").textContent = texto;
  $("lic-texto").hidden = !texto;
  $("lic-passos").hidden = $("lic-botoes").hidden = estado !== "nao";
  $("lic-detalhe").textContent = detalhe;
  $("lic-ok").textContent = botao;
  $("lic-ok").onclick = estado === "sim" ? () => { $("licenca").close(); iniciar(); } : pedirLicenca;
  if (!$("licenca").open) $("licenca").showModal();
}
function pedirLicenca() {
  let pedido;
  try { pedido = DeviceOrientationEvent.requestPermission(); } catch (e) { pedido = Promise.reject(e); }
  pedido.then(r => {
    licenca = r === "granted";
    mostrarLicenca(licenca ? "sim" : "nao", licenca ? "" : `Resposta do iPhone: ${r}`);
  }, e => mostrarLicenca("nao", `Resposta do iPhone: ${e?.name ?? e}`));
}
$("lic-botoes").onclick = () => { $("licenca").close(); iniciar({ soBotoes: true }); };
$("lic-fechar").onclick = () => $("licenca").close();

function desligarSensor() {
  removeEventListener("deviceorientation", aoOrientar);
  removeEventListener("devicemotion", aoAcelerar);
}

// ---------- Tela deitada, cheia e acesa ----------
function ajustarTela() {
  const r = $("rodada"), emPe = innerHeight > innerWidth;
  r.style.width = `${emPe ? innerHeight : innerWidth}px`;
  r.style.height = `${emPe ? innerWidth : innerHeight}px`;
  r.style.transform = `translate(-50%, -50%) rotate(${emPe ? rotacao : 0}deg)`;
  if (!r.hidden) caberPalavra();
}
addEventListener("resize", ajustarTela);

/** Deixa a palavra do maior tamanho que couber, sem cortar. */
function caberPalavra() {
  const p = $("palavra"), centro = $("centro");
  for (let t = Math.round(Math.min(centro.clientHeight * 0.6, 220)); t > 20; t -= 4) {
    p.style.fontSize = `${t}px`;
    if (p.scrollWidth <= centro.clientWidth && centro.scrollHeight <= centro.clientHeight) break;
  }
}
let trava = null;
async function manterAcesa() {
  try { trava = await navigator.wakeLock?.request("screen") ?? null; } catch { trava = null; }
  if (!R) soltarTela();
}
function soltarTela() { trava?.release().catch(() => {}); trava = null; }
async function telaCheia() {
  try { await document.documentElement.requestFullscreen?.({ navigationUI: "hide" }); } catch { /* iPhone não tem */ }
  try { await screen.orientation.lock("landscape"); } catch { /* nesse caso o bloco é girado por ajustarTela */ }
}
function sairTelaCheia() {
  try { screen.orientation.unlock(); } catch { /* sem trava */ }
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}
const vibrar = v => { try { navigator.vibrate?.(v); } catch { /* sem vibração */ } };

// ---------- Rodada ----------
// Fases: abrindo, preparar, contagem, palavra, aviso, pausa, fim.
let R = null;
const agora = () => performance.now();

async function iniciar({ soBotoes = false } = {}) {
  if (R || !ligadas().length) return;
  const botoes = soBotoes || cfg.controle === "botoes";
  if (!botoes && !licenca) return mostrarLicenca("pedir");
  R = {
    fase: "abrindo", total: cfg.tempo * 1000, resta: cfg.tempo * 1000, marca: 0, lista: [], atual: null,
    jogador: cfg.jogadores[cfg.vez] ?? null,
    sorteador: new Sorteador(ligadas(), cfg.usadas), detector: new DetectorInclinacao(),
    botoes, retoDesde: 0, musicaFalhou: false, semSensor: "", relogio: 0, ultimoSegundo: 0,
  };
  const esta = R;
  // Som, sensor e tela cheia só são liberados pelo celular dentro do toque em Jogar.
  acordarSom(cfg.musica);
  ligarMusica();
  const permissao = R.botoes ? null : ligarSensor();
  const cheia = telaCheia();
  if (!history.state?.rodada) history.pushState({ rodada: true }, "");
  mostrar("rodada"); pintar(""); placarRodada(); escrever({}); ajustarTela();
  manterAcesa();
  await permissao;
  await Promise.race([cheia, new Promise(ok => setTimeout(ok, 800))]);
  if (R !== esta) return;
  R.relogio = setInterval(andar, 100);
  R.abertura = agora();
  preparar();
}
function ligarMusica() {
  const esta = R;
  R.musicaFalhou = false;
  tocarMusica(cfg.musica).then(ok => {
    if (ok || R !== esta) return;
    R.musicaFalhou = true;
    if (R.fase === "preparar") preparar();
  });
}

function escrever({ categoria = "", palavra = "", dica = "", acoes = [] }) {
  $("cat-atual").textContent = categoria;
  $("palavra").textContent = palavra;
  $("dica").textContent = dica;
  $("acoes").replaceChildren(...acoes.map(([texto, classe, onclick]) =>
    el("button", { type: "button", className: classe, textContent: texto, onclick })));
  caberPalavra();
}
function pintar(classe) { $("rodada").className = classe; }
function placarRodada() {
  $("acertos").textContent = R.lista.filter(i => i.estado === "acerto").length;
  $("relogio").textContent = Math.ceil(R.resta / 1000);
  $("barra").firstElementChild.style.transform = `scaleX(${R.resta / R.total})`;
}

function preparar() {
  R.fase = "preparar"; R.retoDesde = 0;
  pintar(""); placarRodada();
  const avisos = [
    R.musicaFalhou ? "A música não tocou: ligue uma por fora." : "",
    R.semSensor,
    R.botoes ? "Com o fone e o celular na testa, alguém do grupo toca em Começar." : "Ponha o fone e encoste o celular deitado na testa. Começa sozinho.",
  ];
  escrever({
    palavra: R.jogador ? `${R.jogador.nome}, celular na testa` : "Celular na testa",
    dica: avisos.filter(Boolean).join(" "),
    acoes: [["Começar", "cheio", contagem]],
  });
}
function contagem() {
  if (!R || R.fase !== "preparar") return;
  R.fase = "contagem"; R.fimContagem = agora() + 3000; R.numero = 0;
  andar();
}
function novaPalavra() {
  R.fase = "palavra";
  R.atual ??= R.sorteador.proxima(); // depois de uma pausa, continua a mesma palavra
  salvar();
  pintar(R.resta <= 10000 ? "acabando" : "");
  escrever({
    categoria: `${R.atual.emoji} ${R.atual.categoria}`, palavra: R.atual.palavra,
    acoes: R.botoes ? [["Pular", "pula", () => responder("pulo")], ["Acertou", "ok", () => responder("acerto")]] : [],
  });
}
function responder(estado) {
  if (!R || R.fase !== "palavra") return;
  R.lista.push({ palavra: R.atual.palavra, estado, original: estado });
  R.atual = null;
  R.fase = "aviso"; R.desdeAviso = agora(); R.lembrou = false;
  sinal(estado); vibrar(estado === "acerto" ? 120 : [50, 60, 50]);
  pintar(estado); placarRodada();
  escrever({ palavra: estado === "acerto" ? "Acertou!" : "Pulou" });
}
function aoInclinar({ angulo, lado }) {
  if (!R || R.botoes) return;
  if (R.fase === "palavra" || R.fase === "aviso") {
    const gesto = R.detector.ler(angulo);
    if (gesto) responder(gesto);
  } else if (R.fase === "preparar") {
    const naTesta = Math.abs(angulo) < 25 && Math.abs(lado) > 0.8;
    if (!naTesta) R.retoDesde = 0;
    else if (!R.retoDesde) R.retoDesde = agora();
    else if (agora() - R.retoDesde > 1200) contagem();
  }
}

/** Bate a cada 100 ms. O tempo é medido pelo relógio, não pela quantidade de batidas. */
function andar() {
  if (!R) return;
  const t = agora();
  if (R.fase === "preparar") {
    if (!R.botoes && !sensor.pos && t - R.abertura > 2500) {
      R.botoes = true; R.semSensor = "O sensor de movimento não respondeu, então esta rodada usa botões.";
      preparar();
    }
    return;
  }
  if (R.fase === "contagem") {
    const n = Math.ceil((R.fimContagem - t) / 1000);
    if (n <= 0) {
      sinal("comeco"); vibrar(200);
      R.marca = t; R.detector = new DetectorInclinacao();
      novaPalavra();
    } else if (n !== R.numero) { R.numero = n; sinal("contagem"); escrever({ palavra: String(n) }); }
    return;
  }
  if (R.fase !== "palavra" && R.fase !== "aviso") return;

  R.resta = Math.max(0, R.resta - (t - R.marca));
  R.marca = t;
  placarRodada();
  const s = Math.ceil(R.resta / 1000);
  if (s <= 10 && R.fase === "palavra") $("rodada").classList.add("acabando");
  if (s <= 5 && s > 0 && s !== R.ultimoSegundo) { R.ultimoSegundo = s; sinal("tique"); }
  if (R.resta <= 0) return acabar();
  if (R.fase === "aviso" && t - R.desdeAviso > 550) {
    if (R.botoes || R.detector.armado) novaPalavra();
    else if (!R.lembrou && t - R.desdeAviso > 1500) {
      R.lembrou = true;
      $("dica").textContent = "Volte o celular para a posição reta";
      caberPalavra();
    }
  }
}

function acabar() {
  if (R.atual) R.lista.push({ palavra: R.atual.palavra, estado: "tempo", original: "tempo" });
  R.fase = "fim";
  pararMusica(); sinal("fim"); vibrar([300, 100, 300]);
  pintar("fim"); placarRodada(); escrever({ palavra: "Tempo!" });
  const esta = R;
  setTimeout(() => { if (R === esta) encerrar(true); }, 1800);
}

function pausar() {
  if (!R || ["pausa", "fim", "abrindo"].includes(R.fase)) return;
  if (R.fase === "palavra" || R.fase === "aviso") R.resta = Math.max(0, R.resta - (agora() - R.marca));
  R.fase = "pausa";
  pararMusica();
  pintar(""); placarRodada();
  escrever({ palavra: "Pausa", acoes: [["Encerrar", "", () => encerrar(R.lista.length > 0)], ["Continuar", "cheio", continuar]] });
}
function continuar() {
  if (!R || R.fase !== "pausa") return;
  acordarSom(cfg.musica); ligarMusica(); manterAcesa(); telaCheia();
  preparar(); // dá tempo de pôr o celular de volta na testa
}
$("sair").onclick = pausar;
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) return;
  if (R) pausar();
  else { pararMusica(); desenharMusica(); }
});

function encerrar(comResultado) {
  const rodada = R;
  clearInterval(rodada.relogio);
  R = null;
  desligarSensor(); pararMusica(); soltarTela(); sairTelaCheia();
  if (!comResultado) return voltarInicio();
  if (rodada.jogador) {
    rodada.jogador.pontos += rodada.lista.filter(i => i.estado === "acerto").length;
    cfg.vez = (cfg.jogadores.indexOf(rodada.jogador) + 1) % cfg.jogadores.length;
    salvar();
  }
  desenharResultado(rodada);
  mostrar("resultado");
}

// O botão Voltar do Android pausa a rodada em vez de fechar o jogo.
addEventListener("popstate", () => {
  if (R) { history.pushState({ rodada: true }, ""); pausar(); }
  else irInicio();
});

// ---------- Resultado ----------
const NOMES = { acerto: "Acertou", pulo: "Pulou", tempo: "Acabou o tempo" };
function desenharResultado({ lista, jogador }) {
  const n = lista.filter(i => i.estado === "acerto").length;
  $("res-nome").textContent = jogador?.nome ?? "";
  $("res-total").textContent = n;
  $("res-texto").textContent = n === 1 ? "palavra certa" : "palavras certas";
  $("res-lista").replaceChildren(...lista.map(item => el("button", {
    type: "button", className: `res ${item.estado}`,
    onclick: () => {
      const certo = item.estado === "acerto";
      item.estado = !certo ? "acerto" : item.original === "acerto" ? "pulo" : item.original;
      if (jogador) { jogador.pontos += certo ? -1 : 1; salvar(); }
      desenharResultado({ lista, jogador });
    },
  }, el("span", { textContent: item.palavra }), el("small", { textContent: NOMES[item.estado] }))));
  $("res-placar").hidden = cfg.jogadores.length < 2;
  $("res-jogadores").replaceChildren(...[...cfg.jogadores].sort((a, b) => b.pontos - a.pontos).map(j =>
    el("div", { className: "jogador" },
      el("div", { className: j === jogador ? "vez" : "" }, el("span", { textContent: j.nome }), el("b", { textContent: j.pontos })))));
  $("proximo").textContent = cfg.jogadores.length > 1 ? `Próximo: ${cfg.jogadores[cfg.vez].nome}` : "Jogar de novo";
}
function irInicio() {
  mostrar("inicio");
  desenharJogadores(); desenharMusica(); desenharCategorias();
}
function voltarInicio() {
  if (history.state?.rodada) history.back(); // o popstate chama irInicio
  else irInicio();
}
$("voltar").onclick = voltarInicio;
$("jogar").onclick = () => iniciar();
$("proximo").onclick = () => iniciar();

// ---------- Partida ----------
document.querySelector(`[name=controle][value=${cfg.controle}]`).checked = true;
$("minhas").value = cfg.minhas;
desenharTempo(); desenharCategorias(); desenharJogadores(); desenharMusica();
if (history.state?.rodada) history.replaceState(null, "");
carregarArquivo().then(nome => {
  if (nome) { nomeArquivo = nome; $("nome-arquivo").textContent = nome; }
  else if (cfg.musica === "arquivo" && !nomeArquivo) { cfg.musica = "app"; salvar(); desenharMusica(); }
});
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
