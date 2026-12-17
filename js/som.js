// Música do fone e sinais sonoros.
let ctx = null;
let mestre = null;
let batida = null;     // AudioBuffer da música do app
let fonte = null;      // música do app tocando
const audio = new Audio();
audio.loop = true;
let urlArquivo = null;
let tocando = null;    // "app" | "arquivo" | null
let pedido = 0;

/** Precisa ser chamado dentro de um toque na tela, senão o celular bloqueia o som. */
export function acordarSom(modo) {
  // "ambient" deixa o Spotify do iPhone continuar; "playback" toca mesmo com a chave no silencioso.
  try { if (navigator.audioSession) navigator.audioSession.type = modo === "nenhuma" ? "ambient" : "playback"; } catch { /* não existe neste aparelho */ }
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    mestre = ctx.createDynamicsCompressor();
    mestre.connect(ctx.destination);
  }
  if (ctx.state !== "running") ctx.resume().catch(() => {});
}

function bip(freq, quando, dur, tipo = "square", vol = 0.35) {
  const t = ctx.currentTime + quando;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(mestre);
  o.start(t); o.stop(t + dur);
}
const SINAIS = {
  contagem: () => bip(660, 0, 0.15),
  comeco: () => bip(1320, 0, 0.4),
  acerto: () => { bip(880, 0, 0.14); bip(1320, 0.12, 0.3); },
  pulo: () => { bip(440, 0, 0.14); bip(300, 0.12, 0.25); },
  tique: () => bip(1000, 0, 0.06),
  fim: () => { bip(520, 0, 0.3, "sawtooth"); bip(390, 0.28, 0.3, "sawtooth"); bip(260, 0.56, 0.7, "sawtooth"); },
};
export function sinal(nome) {
  if (ctx) SINAIS[nome]();
}

/** Monta 8 compassos de dança uma única vez; depois é só repetir. */
async function montarBatida() {
  const taxa = 44100, tempo = 60 / 128, total = tempo * 32;
  const off = new OfflineAudioContext(1, Math.round(total * taxa), taxa);
  const saida = off.createDynamicsCompressor();
  saida.threshold.value = -20; saida.ratio.value = 8;
  saida.connect(off.destination);

  const ruido = off.createBuffer(1, taxa * 2, taxa);
  const d = ruido.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

  const nota = (freq, t, dur, tipo, vol, corte) => {
    const o = off.createOscillator(), g = off.createGain(), f = off.createBiquadFilter();
    o.type = tipo; o.frequency.value = freq;
    f.type = "lowpass"; f.frequency.value = corte;
    g.gain.setValueAtTime(vol, t);
    g.gain.setValueAtTime(vol, t + dur * 0.7);
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(f).connect(g).connect(saida);
    o.start(t); o.stop(t + dur);
  };
  const chiado = (t, dur, tipo, freq, q, vol) => {
    const s = off.createBufferSource(), g = off.createGain(), f = off.createBiquadFilter();
    s.buffer = ruido; f.type = tipo; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(g).connect(saida);
    s.start(t, Math.random()); s.stop(t + dur);
  };
  const midi = n => 440 * 2 ** ((n - 69) / 12);
  const acordes = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
  const melodia = [76, 72, 69, 72, 76, 79, 76, 72, 74, 71, 67, 71, 74, 79, 74, 71];

  // Chiado contínuo na faixa da voz (perto de 1,5 kHz): é o que mais atrapalha ouvir o grupo.
  const manto = off.createBufferSource(), fm = off.createBiquadFilter(), gm = off.createGain();
  manto.buffer = ruido; manto.loop = true;
  fm.type = "bandpass"; fm.frequency.value = 1500; fm.Q.value = 0.5; gm.gain.value = 0.16;
  manto.connect(fm).connect(gm).connect(saida); manto.start();

  for (let b = 0; b < 32; b++) {
    const t = b * tempo, acorde = acordes[Math.floor(b / 4) % 4];
    const bumbo = off.createOscillator(), gb = off.createGain();
    bumbo.frequency.setValueAtTime(160, t);
    bumbo.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    gb.gain.setValueAtTime(0.9, t);
    gb.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    bumbo.connect(gb).connect(saida); bumbo.start(t); bumbo.stop(t + 0.3);
    if (b % 2) chiado(t, 0.2, "bandpass", 1800, 0.7, 0.6);
    chiado(t + tempo / 2, 0.09, "highpass", 7000, 1, 0.35);
    for (let m = 0; m < 4; m++) {
      const tm = t + (m * tempo) / 4;
      if (m) nota(midi(acorde[0] - 24), tm, tempo / 4, "sawtooth", 0.32, 600);
      nota(midi(melodia[(b * 4 + m) % 16]), tm, tempo / 4.5, "square", b >= 16 ? 0.13 : 0.08, 3500);
    }
    for (const n of acorde) nota(midi(n + 12), t + tempo / 2, tempo / 2.2, "sawtooth", 0.11, 2600);
  }
  const pronta = await off.startRendering();
  // Deixa o volume no máximo sem estourar.
  const onda = pronta.getChannelData(0);
  let pico = 0;
  for (const v of onda) pico = Math.max(pico, Math.abs(v));
  for (let i = 0; i < onda.length; i++) onda[i] *= 0.95 / pico;
  return pronta;
}

/** Devolve false se o celular não deixou tocar. */
export async function tocarMusica(modo) {
  pararMusica();
  const meu = ++pedido;
  if (modo === "nenhuma") return true;
  tocando = modo;
  try {
    if (modo === "arquivo") {
      if (!urlArquivo) throw new Error("sem arquivo");
      audio.currentTime = 0;
      await audio.play();
    } else {
      batida ??= await montarBatida();
      if (meu !== pedido) return true; // mandaram parar enquanto montava
      fonte = ctx.createBufferSource();
      fonte.buffer = batida; fonte.loop = true;
      fonte.connect(ctx.destination);
      fonte.start();
    }
    return true;
  } catch {
    if (meu !== pedido) return true;
    tocando = null;
    return false;
  }
}
export function pararMusica() {
  pedido++;
  tocando = null;
  audio.pause();
  try { fonte?.stop(); } catch { /* já estava parada */ }
  fonte = null;
}
export const musicaTocando = () => tocando !== null;

// A música escolhida fica guardada no próprio celular (IndexedDB). Nada é enviado para a internet.
const banco = () => new Promise((ok, erro) => {
  const r = indexedDB.open("leitura-labial", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("arquivos");
  r.onsuccess = () => ok(r.result);
  r.onerror = () => erro(r.error);
});
function usarArquivo(arquivo) {
  if (urlArquivo) URL.revokeObjectURL(urlArquivo);
  urlArquivo = URL.createObjectURL(arquivo);
  audio.src = urlArquivo;
}
export async function guardarArquivo(arquivo) {
  pararMusica();
  usarArquivo(arquivo);
  try {
    const db = await banco();
    await new Promise((ok, erro) => {
      const tx = db.transaction("arquivos", "readwrite");
      tx.objectStore("arquivos").put({ blob: arquivo, nome: arquivo.name }, "musica");
      tx.oncomplete = ok; tx.onerror = tx.onabort = () => erro(tx.error);
    });
  } catch { /* sem espaço: vale só até fechar o app */ }
}
export async function carregarArquivo() {
  try {
    const db = await banco();
    const item = await new Promise((ok, erro) => {
      const r = db.transaction("arquivos").objectStore("arquivos").get("musica");
      r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error);
    });
    if (!item || urlArquivo) return null;
    usarArquivo(item.blob);
    return item.nome;
  } catch { return null; }
}
