// Cronômetro de descanso e de corrida. Usa a hora do relógio, então continua certo se a tela apagar.
import { estado, salvar } from './dados.js';

let audio = null;
let trava = null;
let passoAnterior = -1;

export function prepararSom() {
  try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { /* sem som */ }
}

function avisar(vezes = 2) {
  navigator.vibrate?.(Array(vezes).fill([180, 120]).flat());
  if (!audio) return;
  for (let n = 0; n < vezes; n++) {
    const o = audio.createOscillator();
    const g = audio.createGain();
    const t = audio.currentTime + n * 0.28;
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + 0.24);
  }
}

export async function manterTelaLigada(ligar) {
  try {
    if (ligar && document.visibilityState === 'visible' && (!trava || trava.released)) trava = await navigator.wakeLock?.request('screen');
    if (!ligar && trava) { await trava.release(); trava = null; }
  } catch { /* o navegador pode recusar */ }
}

/** etapas: [{ nome, seg, tipo }] */
export function iniciar(tipo, etapas) {
  prepararSom();
  estado.cronometro = { tipo, etapas, inicio: Date.now(), pausa: null };
  passoAnterior = 0;
  salvar();
  manterTelaLigada(true);
}

export function parar() {
  estado.cronometro = null;
  salvar();
  manterTelaLigada(false);
}

export function pausarOuSeguir() {
  const c = estado.cronometro;
  if (!c) return;
  if (c.pausa) { c.inicio += Date.now() - c.pausa; c.pausa = null; prepararSom(); } else c.pausa = Date.now();
  salvar();
  manterTelaLigada(!c.pausa);
}

export function pular() {
  const l = leitura();
  if (!l || l.fim) return;
  estado.cronometro.inicio -= l.resta * 1000;
  salvar();
}

export function somar(seg) {
  const l = leitura();
  if (!l || l.fim) return;
  l.etapa.seg += seg;
  salvar();
}

export function leitura(agora = Date.now()) {
  const c = estado.cronometro;
  if (!c || !Array.isArray(c.etapas) || !c.etapas.length) return null;
  const decorrido = Math.max(0, ((c.pausa ?? agora) - c.inicio) / 1000);
  let soma = 0;
  for (let n = 0; n < c.etapas.length; n++) {
    const e = c.etapas[n];
    if (decorrido < soma + e.seg - 0.001) return { tipo: c.tipo, n, etapa: e, proxima: c.etapas[n + 1] ?? null, resta: soma + e.seg - decorrido, decorrido, pausado: !!c.pausa, fim: false };
    soma += e.seg;
  }
  return { tipo: c.tipo, n: c.etapas.length, etapa: null, proxima: null, resta: 0, decorrido, total: soma, pausado: false, fim: true };
}

/** Chamado a cada fração de segundo: toca o aviso quando a etapa muda. */
export function tique() {
  const l = leitura();
  if (l && passoAnterior >= 0 && l.n > passoAnterior) avisar(l.fim ? 3 : 2);
  passoAnterior = l ? l.n : -1;
  return l;
}

export const relogio = (seg) => { const t = Math.ceil(seg - 0.05); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
