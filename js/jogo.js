// Regras do jogo, sem tela: sorteio das palavras e leitura da inclinação.

/** Sorteia sem repetir. Só volta a usar uma palavra quando a categoria dela acabar. */
export class Sorteador {
  /** usadas: { idCategoria: [palavras já mostradas] }, é atualizado aqui e guardado pelo app. */
  constructor(categorias, usadas = {}, sorte = Math.random) {
    this.categorias = categorias.filter(c => c.palavras.length);
    this.usadas = usadas;
    this.sorte = sorte;
    this.ultima = null;
  }
  proxima() {
    const cat = this.categorias[Math.floor(this.sorte() * this.categorias.length)];
    let livres = this.livres(cat);
    if (!livres.length) {
      this.usadas[cat.id] = [];
      livres = cat.palavras.filter(p => p !== this.ultima);
      if (!livres.length) livres = cat.palavras;
    }
    const palavra = livres[Math.floor(this.sorte() * livres.length)];
    (this.usadas[cat.id] ??= []).push(palavra);
    this.ultima = palavra;
    return { palavra, categoria: cat.nome, emoji: cat.emoji };
  }
  livres(cat) {
    const usadas = new Set(this.usadas[cat.id] ?? []);
    return cat.palavras.filter(p => !usadas.has(p));
  }
}

const rad = g => (g * Math.PI) / 180;
const graus = r => (r * 180) / Math.PI;

/**
 * Converte a orientação do aparelho em:
 *  angulo: 0 = tela na vertical, +90 = tela para o teto, -90 = tela para o chão;
 *  lado:   -1 = borda esquerda do aparelho para cima, +1 = borda direita para cima, perto de 0 = celular em pé.
 * O produto dos cossenos não salta quando gamma passa de 90°, que é justamente a posição da testa.
 */
export function posicaoPorOrientacao(beta, gamma) {
  const b = rad(beta), g = rad(gamma);
  return {
    angulo: graus(Math.asin(Math.cos(b) * Math.cos(g))),
    lado: -Math.cos(b) * Math.sin(g),
  };
}

/** Reserva para aparelhos que só têm acelerômetro. */
export function posicaoPorAceleracao(x, y, z) {
  const n = Math.hypot(x, y, z);
  if (n < 3) return null;
  return { angulo: graus(Math.asin(z / n)), lado: x / n };
}

/** Um gesto só vale de novo depois que o celular volta para a vertical. */
export class DetectorInclinacao {
  constructor({ disparo = 42, neutro = 24 } = {}) {
    this.disparo = disparo;
    this.neutro = neutro;
    this.armado = false;
    this.seguidas = 0;
    this.sentido = 0;
  }
  /** Devolve "acerto" (para baixo), "pulo" (para cima) ou null. */
  ler(angulo) {
    if (Math.abs(angulo) <= this.neutro) {
      this.armado = true;
      this.seguidas = 0;
      return null;
    }
    const sentido = angulo >= this.disparo ? 1 : angulo <= -this.disparo ? -1 : 0;
    if (!this.armado || !sentido) { this.seguidas = 0; return null; }
    this.seguidas = sentido === this.sentido ? this.seguidas + 1 : 1;
    this.sentido = sentido;
    if (this.seguidas < 2) return null; // uma leitura solta pode ser só um tranco
    this.armado = false;
    this.seguidas = 0;
    return sentido > 0 ? "pulo" : "acerto";
  }
}

export const formatarTempo = s =>
  s < 60 ? `${s} segundos` : s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : s === 60 ? "1 minuto" : `${s / 60} minutos`;
